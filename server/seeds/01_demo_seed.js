import bcrypt from 'bcryptjs';

/**
 * ZIMO Groups Local Development Database Seeder
 * STRICT PRODUCTION GUARD: Never run in production.
 * All records strictly tagged is_demo = true with [DEMO] markings.
 *
 * @param {import('knex').Knex} knex
 */
export async function seed(knex) {
  // CRITICAL PRODUCTION GUARD
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SECURITY VIOLATION: Database seeder is strictly disabled in production environments.');
  }

  console.log('[ZIMO SEED]: Initiating development seed sequence...');

  // 1. Roles
  const roles = [
    { id: 'ROLE_SUPER_ADMIN', name: 'super_admin', description: 'Full access to Estate and HR administration' },
    { id: 'ROLE_SUPERADMIN', name: 'superadmin', description: 'Legacy superadmin alias' },
    { id: 'ROLE_ESTATE_MANAGER', name: 'estate_manager', description: 'Real estate portfolio management (Viluppuram, Panruti, Cuddalore)' },
    { id: 'ROLE_ESTATE_ADMIN', name: 'estate_admin', description: 'Legacy estate admin alias' },
    { id: 'ROLE_HR_MANAGER', name: 'hr_manager', description: 'Talent acquisition, candidate evaluation, and position management' },
    { id: 'ROLE_HR_ADMIN', name: 'hr_admin', description: 'Legacy HR admin alias' },
    { id: 'ROLE_HR_VIEWER', name: 'hr_viewer', description: 'Read-only recruitment auditor' },
  ];

  for (const role of roles) {
    await knex('roles')
      .insert({
        ...role,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .onConflict('name')
      .merge();
  }

  // 2. Demo Administrators (hashed password)
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Admin2026!DemoSecure', salt);

  const demoUsers = [
    {
      id: 'USR-DEMO-SUPERADMIN',
      email: 'admin.demo@zimogroups.com',
      password_hash: passwordHash,
      name: '[DEMO] Lead Super Administrator',
      role_id: 'ROLE_SUPER_ADMIN',
    },
    {
      id: 'USR-DEMO-ESTATEMGR',
      email: 'estate.demo@zimogroups.com',
      password_hash: passwordHash,
      name: '[DEMO] Estate Portfolio Manager',
      role_id: 'ROLE_ESTATE_MANAGER',
    },
    {
      id: 'USR-DEMO-HRMGR',
      email: 'hr.demo@zimogroups.com',
      password_hash: passwordHash,
      name: '[DEMO] HR Talent Acquisition Lead',
      role_id: 'ROLE_HR_MANAGER',
    },
    {
      id: 'USR-DEMO-HRVIEWER',
      email: 'auditor.demo@zimogroups.com',
      password_hash: passwordHash,
      name: '[DEMO] Compliance Auditor',
      role_id: 'ROLE_HR_VIEWER',
    },
  ];

  for (const u of demoUsers) {
    await knex('users')
      .insert({
        ...u,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .onConflict('email')
      .merge();
  }

  // 3. Demo Properties (strictly Viluppuram, Panruti, Cuddalore)
  const demoProperties = [
    {
      id: 'DEMO-PROP-001',
      title: '[DEMO] Prime Commercial Land on Trichy Main Road',
      category: 'Commercial',
      transaction_type: 'Sale',
      location: 'Viluppuram',
      address_summary: 'Trichy Main Road, Near Collectorate',
      state: 'Tamil Nadu',
      country: 'India',
      land_area: 2400.0,
      area_unit: 'sq.ft',
      area_sq_ft: 2400.0,
      price: 4500000.0,
      price_display: '₹45,00,000 [DEMO]',
      short_description: '[DEMO] DTCP-approved commercial plot with 40-foot road frontage in Viluppuram city hub.',
      description: '[DEMO] Strategically located near district administrative complexes with excellent logistics connectivity.',
      features: JSON.stringify(['DTCP Approved', '40ft Road Frontage', 'EB Connection Available', 'Clear Title']),
      status: 'published',
      lifecycle_status: 'Available',
      is_complete: true,
      is_demo: true,
    },
    {
      id: 'DEMO-PROP-002',
      title: '[DEMO] Highway Industrial Warehouse Logistics Site',
      category: 'Industrial',
      transaction_type: 'Lease',
      location: 'Panruti',
      address_summary: 'Cuddalore-Chittoor Highway (SH-9)',
      state: 'Tamil Nadu',
      country: 'India',
      land_area: 1.5,
      area_unit: 'acres',
      area_sq_ft: 65340.0,
      price: 85000.0,
      price_display: '₹85,000 / month [DEMO]',
      rent_lease_terms: '₹85,000 / month (3-year lease minimum)',
      short_description: '[DEMO] High-clearance industrial land suitable for agro-commodity cold storage in Panruti.',
      description: '[DEMO] Equipped with high-tension power sanction and direct arterial highway access.',
      features: JSON.stringify(['HT Power Line', 'Heavy Vehicle Turning Radius', 'Borewell Water', 'Boundary Fencing']),
      status: 'published',
      lifecycle_status: 'Available',
      is_complete: true,
      is_demo: true,
    },
    {
      id: 'DEMO-PROP-003',
      title: '[DEMO] Coastal Aquaculture & Agro Development Parcel',
      category: 'Agricultural',
      transaction_type: 'Sale',
      location: 'Cuddalore',
      address_summary: 'Silver Beach Peripheral Road',
      state: 'Tamil Nadu',
      country: 'India',
      land_area: 3.2,
      area_unit: 'acres',
      area_sq_ft: 139392.0,
      price: 6400000.0,
      price_display: '₹64,00,000 [DEMO]',
      short_description: '[DEMO] Freehold fertile coastal agricultural land with verified ground water in Cuddalore district.',
      description: '[DEMO] Verified single-owner patta documentation with direct road access.',
      features: JSON.stringify(['Single Owner Patta', 'Sweet Water Table', 'Fenced Perimeter']),
      status: 'published',
      lifecycle_status: 'Available',
      is_complete: true,
      is_demo: true,
    },
  ];

  for (const p of demoProperties) {
    await knex('properties')
      .insert({
        ...p,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .onConflict('id')
      .merge();
  }

  // 4. Demo Jobs
  const demoJobs = [
    {
      id: 'DEMO-JOB-001',
      title: '[DEMO] Senior Full-Stack Engineer',
      company: 'ZIMO Networks',
      department: 'Software Engineering',
      location: 'Viluppuram, Tamil Nadu',
      workplace_type: 'Hybrid',
      employment_type: 'Full-time',
      required_skills: JSON.stringify(['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Tailwind CSS']),
      qualifications: JSON.stringify(['B.E. / B.Tech / MCA in Computer Science or equivalent']),
      experience: '3-5 years professional web engineering experience',
      responsibilities: JSON.stringify(['Architect scalable REST and GraphQL APIs', 'Maintain high test coverage', 'Collaborate on design system']),
      application_deadline: '2026-12-31',
      status: 'published',
      summary: '[DEMO] Core engineering role developing next-generation enterprise web portals.',
      salary: 'Competitive & Commensurate with Experience [DEMO]',
      is_demo: true,
      posted_at: '2026-01-15',
    },
    {
      id: 'DEMO-JOB-002',
      title: '[DEMO] Land Survey & Regulatory Compliance Specialist',
      company: 'ZIMO Estate',
      department: 'Property Acquisition',
      location: 'Panruti, Tamil Nadu',
      workplace_type: 'On-site',
      employment_type: 'Full-time',
      required_skills: JSON.stringify(['DTCP Regulations', 'Patta Extraction', 'Total Station Survey', 'Revenue Documentation']),
      qualifications: JSON.stringify(['Diploma or Degree in Civil Engineering / Land Surveying']),
      experience: '2+ years field experience in Tamil Nadu land revenue processes',
      responsibilities: JSON.stringify(['Conduct field boundary validation in Panruti & Cuddalore', 'Liaise with local municipal authorities']),
      application_deadline: '2026-12-31',
      status: 'published',
      summary: '[DEMO] Field operations role securing verified titles and DTCP documentation.',
      salary: 'Disclosed to shortlisted candidates [DEMO]',
      is_demo: true,
      posted_at: '2026-02-01',
    },
  ];

  for (const j of demoJobs) {
    await knex('jobs')
      .insert({
        ...j,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .onConflict('id')
      .merge();
  }

  // 5. Demo Internships
  const demoInternships = [
    {
      id: 'DEMO-INT-001',
      title: '[DEMO] Real Estate Land Survey & Research Intern',
      division: 'ZIMO Estate',
      required_skills: JSON.stringify(['DTCP Guidelines', 'Patta Verification', 'Field Survey', 'Tamil Fluency']),
      eligibility: JSON.stringify(['Civil Engineering or BBA/B.Com students']),
      duration: '3 Months',
      work_mode: 'On-site',
      location: 'Panruti, Tamil Nadu',
      stipend: '₹8,000 / month [DEMO]',
      responsibilities: JSON.stringify(['Measure physical boundaries', 'Digitize revenue registers']),
      deadline: '2026-12-31',
      status: 'available',
      summary: '[DEMO] Practical 3-month field survey track.',
      is_demo: true,
    },
    {
      id: 'DEMO-INT-002',
      title: '[DEMO] Full-Stack Web Systems & Cloud Intern',
      division: 'ZIMO Networks',
      required_skills: JSON.stringify(['TypeScript', 'React', 'Node.js', 'REST APIs']),
      eligibility: JSON.stringify(['Students in B.E. / B.Tech / MCA']),
      duration: '6 Months',
      work_mode: 'Hybrid',
      location: 'Viluppuram, Tamil Nadu',
      stipend: '₹12,000 / month [DEMO]',
      responsibilities: JSON.stringify(['Build accessible UI components', 'Assist with Express API development']),
      deadline: '2026-12-31',
      status: 'available',
      summary: '[DEMO] 6-month software engineering internship.',
      is_demo: true,
    },
  ];

  for (const i of demoInternships) {
    await knex('internships')
      .insert({
        ...i,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .onConflict('id')
      .merge();
  }

  console.log('[ZIMO SEED]: Local development seed sequence completed successfully.');
}

