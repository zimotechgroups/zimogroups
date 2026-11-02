/**
 * ZIMO Groups Consolidated PostgreSQL Schema Migration
 * Phase 12 Database Architecture
 *
 * Tables:
 * 1. roles
 * 2. users
 * 3. properties
 * 4. property_images
 * 5. property_enquiries
 * 6. jobs
 * 7. internships
 * 8. applications
 * 9. application_status_history
 * 10. application_recruitment_notes
 * 11. contact_enquiries
 * 12. project_enquiries
 * 13. audit_logs
 */

/**
 * @param {import('knex').Knex} knex
 */
export async function up(knex) {
  // 1. ROLES TABLE
  await knex.schema.createTable('roles', (table) => {
    table.string('id', 32).primary();
    table.string('name', 50).notNullable().unique();
    table.text('description');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // 2. USERS TABLE
  await knex.schema.createTable('users', (table) => {
    table.string('id', 64).primary();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.string('name', 120).notNullable();
    table.string('role_id', 32).notNullable().references('id').inTable('roles').onDelete('RESTRICT');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted_at', { useTz: true }).nullable();

    table.index(['email'], 'users_email_idx');
    table.index(['role_id'], 'users_role_id_idx');
  });

  // 3. PROPERTIES TABLE (ZIMO Estate with strict 3-district CHECK constraint)
  await knex.schema.createTable('properties', (table) => {
    table.string('id', 64).primary();
    table.string('title', 255).notNullable();
    table.string('category', 64).notNullable();
    table.string('transaction_type', 16).notNullable();
    table.string('location', 32).notNullable();
    table.text('address_summary');
    table.string('state', 32).notNullable().defaultTo('Tamil Nadu');
    table.string('country', 32).notNullable().defaultTo('India');
    table.decimal('land_area', 14, 2).notNullable();
    table.string('area_unit', 16).notNullable();
    table.decimal('area_sq_ft', 14, 2).nullable();
    table.decimal('price', 14, 2).nullable();
    table.string('price_display', 128);
    table.string('rent_lease_terms', 255);
    table.text('short_description').notNullable();
    table.text('description');
    table.jsonb('features').notNullable().defaultTo('[]');
    table.string('status', 32).notNullable().defaultTo('draft');
    table.string('lifecycle_status', 32).notNullable().defaultTo('Available');
    table.boolean('is_complete').notNullable().defaultTo(true);
    table.boolean('is_demo').notNullable().defaultTo(false);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted_at', { useTz: true }).nullable(); // Soft delete

    // Mandatory Geographic Boundary Constraint: Viluppuram, Panruti, Cuddalore only
    table.check(
      "location IN ('Viluppuram', 'Panruti', 'Cuddalore')",
      [],
      'properties_location_check'
    );

    // Business domain constraints
    table.check(
      "category IN ('Residential', 'Commercial', 'Industrial', 'Agricultural', 'Mixed-use', 'Transportation and infrastructure', 'Recreational and open-space land')",
      [],
      'properties_category_check'
    );
    table.check(
      "transaction_type IN ('Sale', 'Rent', 'Lease')",
      [],
      'properties_transaction_type_check'
    );
    table.check(
      "area_unit IN ('sq.ft', 'acres', 'ground', 'cents')",
      [],
      'properties_area_unit_check'
    );
    table.check(
      "status IN ('published', 'draft', 'archived')",
      [],
      'properties_status_check'
    );
    table.check(
      "lifecycle_status IN ('Available', 'Under Negotiation', 'Sold', 'Rented', 'Leased')",
      [],
      'properties_lifecycle_status_check'
    );

    table.index(['location'], 'properties_location_idx');
    table.index(['category'], 'properties_category_idx');
    table.index(['transaction_type'], 'properties_transaction_type_idx');
    table.index(['status'], 'properties_status_idx');
    table.index(['created_at'], 'properties_created_at_idx');
    table.index(['deleted_at'], 'properties_deleted_at_idx');
  });

  // 4. PROPERTY IMAGES TABLE
  await knex.schema.createTable('property_images', (table) => {
    table.string('id', 64).primary();
    table
      .string('property_id', 64)
      .notNullable()
      .references('id')
      .inTable('properties')
      .onDelete('CASCADE');
    table.string('url', 512).notNullable();
    table.string('storage_path', 512).notNullable();
    table.bigInteger('size_bytes').notNullable();
    table.string('mime_type', 64).notNullable();
    table.string('alt_text', 255).notNullable().defaultTo('');
    table.boolean('is_main').notNullable().defaultTo(false);
    table.integer('sort_order').notNullable().defaultTo(0);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['property_id'], 'property_images_property_id_idx');
    table.index(['property_id', 'is_main'], 'property_images_is_main_idx');
  });

  // 5. PROPERTY ENQUIRIES TABLE
  await knex.schema.createTable('property_enquiries', (table) => {
    table.string('id', 64).primary();
    table
      .string('property_id', 64)
      .notNullable()
      .references('id')
      .inTable('properties')
      .onDelete('RESTRICT');
    table.string('property_title', 255).notNullable();
    table.string('location', 32).notNullable();
    table.string('full_name', 120).notNullable();
    table.string('email', 255).notNullable();
    table.string('mobile', 24).notNullable();
    table.text('message');
    table.boolean('consent').notNullable().defaultTo(true);
    table.string('status', 32).notNullable().defaultTo('Pending');
    table.string('ip_address', 45);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.check(
      "location IN ('Viluppuram', 'Panruti', 'Cuddalore')",
      [],
      'property_enquiries_location_check'
    );
    table.check(
      "status IN ('Pending', 'Reviewed', 'Contacted', 'Closed')",
      [],
      'property_enquiries_status_check'
    );

    table.index(['property_id'], 'property_enquiries_property_id_idx');
    table.index(['status'], 'property_enquiries_status_idx');
    table.index(['created_at'], 'property_enquiries_created_at_idx');
  });

  // 6. JOBS TABLE
  await knex.schema.createTable('jobs', (table) => {
    table.string('id', 64).primary();
    table.string('title', 255).notNullable();
    table.string('company', 64).notNullable();
    table.string('department', 120).notNullable();
    table.string('location', 120).notNullable();
    table.string('workplace_type', 32).notNullable();
    table.string('employment_type', 32).notNullable();
    table.jsonb('required_skills').notNullable().defaultTo('[]');
    table.jsonb('qualifications').notNullable().defaultTo('[]');
    table.string('experience', 120).notNullable();
    table.jsonb('responsibilities').notNullable().defaultTo('[]');
    table.date('application_deadline').notNullable();
    table.string('status', 32).notNullable().defaultTo('draft');
    table.text('summary').notNullable();
    table.string('salary', 120);
    table.boolean('is_demo').notNullable().defaultTo(false);
    table.date('posted_at');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted_at', { useTz: true }).nullable(); // Soft delete

    table.check(
      "company IN ('ZIMO Groups', 'ZIMO Estate', 'ZIMO Networks')",
      [],
      'jobs_company_check'
    );
    table.check(
      "workplace_type IN ('On-site', 'Hybrid', 'Remote')",
      [],
      'jobs_workplace_type_check'
    );
    table.check(
      "employment_type IN ('Full-time', 'Part-time', 'Contract', 'Internship')",
      [],
      'jobs_employment_type_check'
    );
    table.check(
      "status IN ('draft', 'published', 'closed', 'archived')",
      [],
      'jobs_status_check'
    );

    table.index(['status'], 'jobs_status_idx');
    table.index(['company'], 'jobs_company_idx');
    table.index(['department'], 'jobs_department_idx');
    table.index(['application_deadline'], 'jobs_deadline_idx');
    table.index(['created_at'], 'jobs_created_at_idx');
  });

  // 7. INTERNSHIPS TABLE
  await knex.schema.createTable('internships', (table) => {
    table.string('id', 64).primary();
    table.string('title', 255).notNullable();
    table.string('division', 64).notNullable();
    table.jsonb('required_skills').notNullable().defaultTo('[]');
    table.jsonb('eligibility').notNullable().defaultTo('[]');
    table.string('duration', 64).notNullable();
    table.string('work_mode', 32).notNullable();
    table.string('location', 120).notNullable();
    table.string('stipend', 120);
    table.jsonb('responsibilities').notNullable().defaultTo('[]');
    table.date('deadline').notNullable();
    table.string('status', 32).notNullable().defaultTo('draft');
    table.text('summary').notNullable();
    table.boolean('is_demo').notNullable().defaultTo(false);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted_at', { useTz: true }).nullable(); // Soft delete

    table.check(
      "division IN ('ZIMO Groups Corporate', 'ZIMO Estate', 'ZIMO Networks')",
      [],
      'internships_division_check'
    );
    table.check(
      "work_mode IN ('On-site', 'Hybrid', 'Remote')",
      [],
      'internships_work_mode_check'
    );
    table.check(
      "status IN ('available', 'closed', 'draft', 'archived')",
      [],
      'internships_status_check'
    );

    table.index(['status'], 'internships_status_idx');
    table.index(['division'], 'internships_division_idx');
    table.index(['deadline'], 'internships_deadline_idx');
    table.index(['created_at'], 'internships_created_at_idx');
  });

  // 8. CANDIDATE APPLICATIONS TABLE (Unified Job & Internship Applications)
  await knex.schema.createTable('applications', (table) => {
    table.string('id', 64).primary();
    table.string('type', 16).notNullable();
    table
      .string('job_id', 64)
      .nullable()
      .references('id')
      .inTable('jobs')
      .onDelete('SET NULL');
    table
      .string('internship_id', 64)
      .nullable()
      .references('id')
      .inTable('internships')
      .onDelete('SET NULL');
    table.string('position_title', 255).notNullable();
    table.string('company', 64).notNullable();
    table.string('full_name', 120).notNullable();
    table.string('email', 255).notNullable();
    table.string('mobile', 24).notNullable();
    table.text('education').notNullable();
    table.decimal('experience_years', 4, 1).nullable();
    table.jsonb('skills').notNullable().defaultTo('[]');
    table.jsonb('extra_fields').nullable();
    table.string('resume_original_name', 255).notNullable();
    table.string('resume_stored_filename', 255).notNullable();
    table.string('resume_stored_path', 512).notNullable();
    table.string('resume_mime_type', 64).notNullable();
    table.bigInteger('resume_size_bytes').notNullable();
    table.boolean('resume_signature_valid').notNullable().defaultTo(true);
    table.boolean('consent').notNullable().defaultTo(true);
    table.string('status', 32).notNullable().defaultTo('Submitted');
    table.string('notification_status', 32).notNullable().defaultTo('pending');
    table.integer('retention_policy_days').notNullable().defaultTo(180);
    table.timestamp('retention_purge_date', { useTz: true }).notNullable();
    table.string('ip_address', 45);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('deleted_at', { useTz: true }).nullable(); // Soft delete for retention purge

    table.check("type IN ('job', 'internship')", [], 'applications_type_check');
    table.check(
      "status IN ('Submitted', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected', 'Withdrawn')",
      [],
      'applications_status_check'
    );
    table.check(
      "notification_status IN ('sent', 'failed', 'disabled', 'pending')",
      [],
      'applications_notification_status_check'
    );

    table.index(['type'], 'applications_type_idx');
    table.index(['status'], 'applications_status_idx');
    table.index(['email'], 'applications_email_idx');
    table.index(['created_at'], 'applications_created_at_idx');
  });

  // 9. APPLICATION STATUS HISTORY TABLE
  await knex.schema.createTable('application_status_history', (table) => {
    table.string('id', 64).primary();
    table
      .string('application_id', 64)
      .notNullable()
      .references('id')
      .inTable('applications')
      .onDelete('CASCADE');
    table.string('status', 32).notNullable();
    table.string('changed_by', 120).notNullable();
    table.text('notes');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['application_id'], 'app_status_history_application_id_idx');
    table.index(['created_at'], 'app_status_history_created_at_idx');
  });

  // 10. APPLICATION RECRUITMENT NOTES TABLE (Strictly Restricted Access)
  await knex.schema.createTable('application_recruitment_notes', (table) => {
    table.string('id', 64).primary();
    table
      .string('application_id', 64)
      .notNullable()
      .references('id')
      .inTable('applications')
      .onDelete('CASCADE');
    table.string('author_email', 255).notNullable();
    table.string('author_role', 32).notNullable();
    table.text('text').notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['application_id'], 'app_recruitment_notes_app_id_idx');
  });

  // 11. GENERAL CONTACT ENQUIRIES TABLE
  await knex.schema.createTable('contact_enquiries', (table) => {
    table.string('id', 64).primary();
    table.string('full_name', 120).notNullable();
    table.string('email', 255).notNullable();
    table.string('phone', 24).notNullable();
    table.string('subject', 255).notNullable();
    table.string('division_interest', 64).notNullable();
    table.text('message').notNullable();
    table.string('status', 32).notNullable().defaultTo('New');
    table.string('ip_address', 45);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.check(
      "status IN ('New', 'Read', 'Replied', 'Archived')",
      [],
      'contact_enquiries_status_check'
    );

    table.index(['status'], 'contact_enquiries_status_idx');
    table.index(['created_at'], 'contact_enquiries_created_at_idx');
  });

  // 12. PROJECT ENQUIRIES TABLE (ZIMO Networks)
  await knex.schema.createTable('project_enquiries', (table) => {
    table.string('id', 64).primary();
    table.string('full_name', 120).notNullable();
    table.string('email', 255).notNullable();
    table.string('organization', 120);
    table.string('service_category', 64).notNullable();
    table.text('project_description').notNullable();
    table.boolean('consent').notNullable().defaultTo(true);
    table.string('status', 32).notNullable().defaultTo('Received');
    table.string('ip_address', 45);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.check(
      "service_category IN ('Website Development', 'Web Apps', 'Mobile Apps', 'Software', 'AI/ML', 'Cloud', 'UI/UX', 'IT Consulting')",
      [],
      'project_enquiries_service_category_check'
    );
    table.check(
      "status IN ('Received', 'Under Evaluation', 'Proposal Sent', 'Archived')",
      [],
      'project_enquiries_status_check'
    );

    table.index(['service_category'], 'project_enquiries_service_category_idx');
    table.index(['status'], 'project_enquiries_status_idx');
    table.index(['created_at'], 'project_enquiries_created_at_idx');
  });

  // 13. AUDIT LOGS TABLE
  await knex.schema.createTable('audit_logs', (table) => {
    table.string('id', 64).primary();
    table.string('action', 64).notNullable();
    table.string('entity_type', 32).notNullable();
    table.string('entity_id', 64).notNullable();
    table.string('actor_email', 255).notNullable();
    table.string('actor_role', 32).notNullable();
    table.text('details').notNullable();
    table.timestamp('timestamp', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.check(
      "entity_type IN ('property', 'enquiry', 'auth', 'project_enquiry', 'job_application', 'internship', 'hr', 'system')",
      [],
      'audit_logs_entity_type_check'
    );

    table.index(['action'], 'audit_logs_action_idx');
    table.index(['entity_type'], 'audit_logs_entity_type_idx');
    table.index(['entity_id'], 'audit_logs_entity_id_idx');
    table.index(['actor_email'], 'audit_logs_actor_email_idx');
    table.index(['timestamp'], 'audit_logs_timestamp_idx');
  });
}

/**
 * @param {import('knex').Knex} knex
 */
export async function down(knex) {
  // Drop tables in reverse dependency order
  await knex.schema.dropTableIfExists('audit_logs');
  await knex.schema.dropTableIfExists('project_enquiries');
  await knex.schema.dropTableIfExists('contact_enquiries');
  await knex.schema.dropTableIfExists('application_recruitment_notes');
  await knex.schema.dropTableIfExists('application_status_history');
  await knex.schema.dropTableIfExists('applications');
  await knex.schema.dropTableIfExists('internships');
  await knex.schema.dropTableIfExists('jobs');
  await knex.schema.dropTableIfExists('property_enquiries');
  await knex.schema.dropTableIfExists('property_images');
  await knex.schema.dropTableIfExists('properties');
  await knex.schema.dropTableIfExists('users');
  await knex.schema.dropTableIfExists('roles');
}

