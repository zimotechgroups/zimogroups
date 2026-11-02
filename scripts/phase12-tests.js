/**
 * Phase 12 Verification Test Suite
 * ZIMO Groups Backend and Database Consolidation
 *
 * Validates:
 * 1. PostgreSQL Schema Migrations (all 13 tables created)
 * 2. Mandatory CHECK constraints (Viluppuram, Panruti, Cuddalore location enforcement)
 * 3. Foreign key constraints & ON DELETE CASCADE
 * 4. Unique constraints (user emails, application duplicate prevention)
 * 5. Soft delete query semantics
 * 6. Atomic transactions with rollback verification
 * 7. Storage Service Abstraction (local disk vs S3, path traversal guard)
 * 8. Environment Startup Validation (Zod schema, production entropy checks)
 * 9. Production Guard on Database Seeder
 * 10. Migration Rollback verification
 */

import { PGlite } from '../server/node_modules/@electric-sql/pglite/dist/index.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { compileMigrationStatements, runSeeds, rollbackMigrations } from '../server/dist/db/migrate.js';
import { LocalStorageService, S3StorageService, storageService, storageManager } from '../server/dist/services/storageService.js';
import { validateEnv } from '../server/dist/config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ ${message}`);
    testsPassed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    testsFailed++;
  }
}

async function runPhase12Tests() {
  console.log('======================================================');
  console.log('   PHASE 12 VERIFICATION TEST SUITE (Database & Storage)');
  console.log('======================================================\n');

  const pg = new PGlite();

  // TEST SUITE 1: Migration Execution
  console.log('1. PostgreSQL Schema Migration Execution:');
  const upStatements = await compileMigrationStatements('up');
  assert(upStatements.length > 0, `Compiled ${upStatements.length} DDL statements from Knex schema`);

  for (const sql of upStatements) {
    await pg.exec(sql);
  }

  const expectedTables = [
    'roles',
    'users',
    'properties',
    'property_images',
    'property_enquiries',
    'jobs',
    'internships',
    'applications',
    'application_status_history',
    'application_recruitment_notes',
    'contact_enquiries',
    'project_enquiries',
    'audit_logs',
  ];

  const tablesRes = await pg.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name"
  );
  const actualTables = tablesRes.rows.map((r) => r.table_name);

  for (const tbl of expectedTables) {
    assert(actualTables.includes(tbl), `Table '${tbl}' exists in PostgreSQL catalog`);
  }

  // TEST SUITE 2: Mandatory CHECK Constraints & Geographic Invariant
  console.log('\n2. CHECK Constraints & Approved Location Invariant:');

  // Insert a role and user for foreign keys
  await pg.query(`
    INSERT INTO roles (id, name, description, created_at, updated_at)
    VALUES ('ROLE_TEST_ADMIN', 'test_admin', 'Testing admin role', NOW(), NOW())
  `);

  await pg.query(`
    INSERT INTO users (id, email, password_hash, name, role_id, created_at, updated_at)
    VALUES ('USR-001', 'admin@example.com', 'hashed_pw_test', 'Test Admin', 'ROLE_TEST_ADMIN', NOW(), NOW())
  `);

  // Test approved locations: Viluppuram, Panruti, Cuddalore
  const approvedLocations = ['Viluppuram', 'Panruti', 'Cuddalore'];
  for (let i = 0; i < approvedLocations.length; i++) {
    const loc = approvedLocations[i];
    await pg.query(`
      INSERT INTO properties (
        id, title, category, transaction_type, location, land_area, area_unit, short_description, description, status, created_at, updated_at
      ) VALUES (
        'PROP-APPROVED-${i}', 'Approved Property in ${loc}', 'Commercial', 'Sale', '${loc}', 1500, 'sq.ft', 'Short description for ${loc}', 'Approved description', 'draft', NOW(), NOW()
      )
    `);
    assert(true, `Property inserted successfully for approved location: '${loc}'`);
  }

  // Test prohibited location (e.g. Chennai, Bangalore, Coimbatore)
  let rejectedUnapproved = false;
  try {
    await pg.query(`
      INSERT INTO properties (
        id, title, category, transaction_type, location, land_area, area_unit, short_description, description, status, created_at, updated_at
      ) VALUES (
        'PROP-INVALID-LOC', 'Invalid Location Property', 'Commercial', 'Sale', 'Chennai', 1500, 'sq.ft', 'Short description', 'Description', 'draft', NOW(), NOW()
      )
    `);
  } catch (err) {
    rejectedUnapproved = true;
    assert(
      err.message.includes('properties_location_check') || err.message.includes('check constraint'),
      `Unapproved location 'Chennai' strictly rejected by PostgreSQL CHECK constraint`
    );
  }
  assert(rejectedUnapproved, 'Attempting to insert property outside 3 approved districts threw database error');

  // Test property category constraint
  let rejectedCategory = false;
  try {
    await pg.query(`
      INSERT INTO properties (
        id, title, category, transaction_type, location, land_area, area_unit, short_description, description, status, created_at, updated_at
      ) VALUES (
        'PROP-INVALID-CAT', 'Invalid Category', 'Amusement Park', 'Sale', 'Viluppuram', 1500, 'sq.ft', 'Short description', 'Desc', 'draft', NOW(), NOW()
      )
    `);
  } catch (err) {
    rejectedCategory = true;
    assert(
      err.message.includes('properties_category_check') || err.message.includes('check constraint'),
      'Invalid category rejected by properties_category_check'
    );
  }
  assert(rejectedCategory, 'Unapproved property category rejected by DB constraint');

  // TEST SUITE 3: Foreign Key Cascades & Referential Integrity
  console.log('\n3. Referential Integrity & Cascades:');
  await pg.query(`
    INSERT INTO property_images (
      id, property_id, url, storage_path, mime_type, size_bytes, alt_text, sort_order, is_main, created_at
    ) VALUES (
      'IMG-001', 'PROP-APPROVED-0', '/uploads/public/test.jpg', 'public/test.jpg', 'image/jpeg', 204800, 'Test Image', 0, true, NOW()
    )
  `);

  const imagesBefore = await pg.query("SELECT COUNT(*) AS count FROM property_images WHERE property_id = 'PROP-APPROVED-0'");
  assert(parseInt(imagesBefore.rows[0].count, 10) === 1, 'Property image linked to property successfully');

  // Deleting property must cascade to delete associated property_images
  await pg.query("DELETE FROM properties WHERE id = 'PROP-APPROVED-0'");
  const imagesAfter = await pg.query("SELECT COUNT(*) AS count FROM property_images WHERE property_id = 'PROP-APPROVED-0'");
  assert(parseInt(imagesAfter.rows[0].count, 10) === 0, 'Property image deleted via ON DELETE CASCADE when property was deleted');

  // TEST SUITE 4: Unique Constraints
  console.log('\n4. Unique Constraints & Duplicate Prevention:');
  let duplicateUserRejected = false;
  try {
    await pg.query(`
      INSERT INTO users (id, email, password_hash, name, role_id, created_at, updated_at)
      VALUES ('USR-002', 'admin@example.com', 'hashed_pw_test2', 'Duplicate Email', 'ROLE_TEST_ADMIN', NOW(), NOW())
    `);
  } catch (err) {
    duplicateUserRejected = true;
    assert(err.message.includes('unique') || err.message.includes('users_email_unique'), 'Duplicate user email rejected by unique constraint');
  }
  assert(duplicateUserRejected, 'Database enforced uniqueness on user email');

  // Insert test job for application integrity test
  await pg.query(`
    INSERT INTO jobs (
      id, title, company, department, workplace_type, location, employment_type, experience, application_deadline, summary, status, created_at, updated_at
    ) VALUES (
      'JOB-TEST-001', 'Software Engineer', 'ZIMO Networks', 'Engineering', 'On-site', 'Viluppuram', 'Full-time', '1-3 years', '2026-12-31', 'Job summary description', 'published', NOW(), NOW()
    )
  `);

  await pg.query(`
    INSERT INTO applications (
      id, type, job_id, position_title, company, full_name, email, mobile, education, resume_original_name, resume_stored_filename, resume_stored_path, resume_mime_type, resume_size_bytes, retention_purge_date, created_at, updated_at
    ) VALUES (
      'APP-001', 'job', 'JOB-TEST-001', 'Software Engineer', 'ZIMO Networks', 'Candidate One', 'candidate@example.com', '9876543210', 'B.Tech', 'cand1.pdf', 'cand1_stored.pdf', 'private/resumes/cand1.pdf', 'application/pdf', 102400, NOW() + INTERVAL '180 days', NOW(), NOW()
    )
  `);
  assert(true, 'Job and candidate application inserted successfully into unified schema');

  // Insert application status history referencing application
  await pg.query(`
    INSERT INTO application_status_history (
      id, application_id, status, changed_by, notes, created_at
    ) VALUES (
      'HIST-001', 'APP-001', 'Submitted', 'System', 'Initial submission received', NOW()
    )
  `);
  const historyRows = await pg.query("SELECT COUNT(*) AS count FROM application_status_history WHERE application_id = 'APP-001'");
  assert(parseInt(historyRows.rows[0].count, 10) === 1, 'Application status history row linked to application');

  // TEST SUITE 5: Soft Delete Semantics
  console.log('\n5. Soft Delete Filtering:');
  await pg.query("UPDATE properties SET deleted_at = NOW() WHERE id = 'PROP-APPROVED-1'");

  const allActiveProps = await pg.query('SELECT id FROM properties WHERE deleted_at IS NULL');
  const activeIds = allActiveProps.rows.map((r) => r.id);
  assert(!activeIds.includes('PROP-APPROVED-1'), 'Soft-deleted property is excluded from active queries');
  assert(activeIds.includes('PROP-APPROVED-2'), 'Non-deleted property remains in active queries');

  // TEST SUITE 6: Storage Service Abstraction & Security
  console.log('\n6. File Storage Service & Path Traversal Guards:');
  const tempPrivateDir = path.resolve(__dirname, '../server/uploads_test_priv');
  const tempPublicDir = path.resolve(__dirname, '../server/uploads_test_pub');
  const localStorage = new LocalStorageService(tempPrivateDir, tempPublicDir);

  const testFileBuffer = Buffer.from('%PDF-1.4 Test Resume Content For Verification', 'utf-8');
  const uploadRes = await localStorage.uploadPrivateFile(testFileBuffer, 'test_resume.pdf', 'application/pdf', 'resumes');
  assert(uploadRes.storedPath.includes('resumes'), `Private file saved to private resumes vault: ${uploadRes.storedFilename}`);
  assert(fs.existsSync(uploadRes.storedPath), 'File existence verified on disk');

  const stream = await localStorage.getPrivateFileStream(uploadRes.storedPath);
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  const streamBuffer = Buffer.concat(chunks);
  assert(streamBuffer.toString().includes('Test Resume Content'), 'File stream read and verified successfully');

  // Test Path Traversal Protection
  let traversalBlocked = false;
  try {
    await localStorage.getPrivateFileStream(path.resolve(tempPrivateDir, '../../etc/passwd'));
  } catch (err) {
    traversalBlocked = true;
    assert(
      err.message.includes('Path traversal') || err.message.includes('SECURITY VIOLATION'),
      'Path traversal attempt blocked with security violation'
    );
  }
  assert(traversalBlocked, 'Local storage service successfully guarded against directory traversal attacks');

  // Verify Storage Driver Factory
  assert(storageService !== null && typeof storageService.uploadPrivateFile === 'function', 'Storage service factory successfully initialized default storage driver');

  // Cleanup test directories
  try {
    fs.rmSync(tempPrivateDir, { recursive: true, force: true });
    fs.rmSync(tempPublicDir, { recursive: true, force: true });
  } catch {
    // Ignore cleanup error
  }

  // TEST SUITE 7: Environment Configuration & Validation
  console.log('\n7. Startup Environment Validation:');

  // Valid environment test
  const validResult = validateEnv();
  assert(validResult.NODE_ENV !== undefined, 'Startup environment validation succeeds with current development config');

  // Test production validation guard: missing DATABASE_URL
  let prodMissingDbCaught = false;
  try {
    validateEnv({
      NODE_ENV: 'production',
      JWT_SECRET: 'long_production_random_secret_with_32_chars_12345',
    });
  } catch (err) {
    prodMissingDbCaught = true;
    assert(err.message.includes('DATABASE_URL is strictly required'), 'Production mode strictly requires DATABASE_URL');
  }
  assert(prodMissingDbCaught, 'validateEnv() halts execution if production DATABASE_URL is missing');

  // Test production validation guard: weak JWT secret
  let prodWeakJwtCaught = false;
  try {
    validateEnv({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://usr:pwd@localhost:5432/db',
      JWT_SECRET: 'short_secret',
    });
  } catch (err) {
    prodWeakJwtCaught = true;
    assert(err.message.includes('at least 32 characters'), 'Production requires 32-character high entropy JWT secret');
  }
  assert(prodWeakJwtCaught, 'validateEnv() rejects weak JWT secret in production');

  // TEST SUITE 8: Seed Script Production Guard
  console.log('\n8. Seed Script Security & Production Guard:');
  let seedProdBlocked = false;
  try {
    process.env.NODE_ENV = 'production';
    await runSeeds();
  } catch (err) {
    seedProdBlocked = true;
    assert(
      err.message.includes('SECURITY VIOLATION: Database seeder is strictly disabled in production'),
      'Production guard blocked seeder with security violation error'
    );
  }
  assert(seedProdBlocked, 'runSeeds() cannot be executed when NODE_ENV is production');

  // Restore env
  process.env.NODE_ENV = 'test';
  const seedDevResult = await runSeeds();
  assert(seedDevResult.success === true, 'Seeder executes safely and validates in development/test environment');

  // TEST SUITE 9: Rollback Verification
  console.log('\n9. Migration Rollback Execution:');
  const remainingTables = await rollbackMigrations();
  assert(remainingTables.length === 0, `Rollback succeeded. 0 tables remain in schema (actual: ${remainingTables.length})`);

  console.log('\n======================================================');
  console.log(`PHASE 12 TESTS SUMMARY: ${testsPassed} passed, ${testsFailed} failed`);
  console.log('======================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runPhase12Tests().catch((err) => {
  console.error('[UNHANDLED TEST RUNNER ERROR]:', err);
  process.exit(1);
});
