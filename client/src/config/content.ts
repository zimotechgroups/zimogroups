/**
 * Central Content Configuration for ZIMO Groups Website
 * 
 * STRICT COMPLIANCE RULES:
 * 1. NO FABRICATION: Never invent company history, achievements, employee counts,
 *    addresses, phone numbers, emails, job openings, internships, properties, prices,
 *    clients, or testimonials.
 * 2. Keep all corporate statements, addresses, and training policies accurate and verified.
 * 3. ZIMO Estate serves ONLY Viluppuram, Panruti, and Cuddalore in Tamil Nadu, India.
 * 4. Centralized here so the owner can edit copy easily.
 */

export const homeContent = {
  header: {
    portalName: 'ZIMO Groups',
    territoryNotice: 'ZIMO Estate serves all over Tamil Nadu',
    navLinks: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/about' },
      { label: 'Our Companies', href: '/companies' },
      { label: 'Careers', href: '/careers' },
    ],
    ctaButton: 'Enquire Now',
  },

  hero: {
    headline: "Build Your Future. Create What's Next.",
    intro: 'Discover opportunities to learn, contribute, and grow with ZIMO Groups.',
    primaryCta: {
      label: 'Explore Career Opportunities',
      href: '/careers',
    },
    secondaryCta: {
      label: 'Discover ZIMO Groups',
      href: '/about',
    },
    territoryBadge: 'Corporate Headquarters • Serving Tamil Nadu',
    operatingNote: 'A diversified corporate holding enterprise governing specialized operating subsidiaries across Tamil Nadu.',
    corporateMandateTitle: 'Corporate Enterprise Governance',
    corporateMandateDescription:
      'ZIMO Groups serves as the central corporate umbrella governing autonomous operating subsidiaries across Tamil Nadu with disciplined oversight, transparency, and ethical leadership.',
  },

  gallery: {
    sectionBadge: 'Operational Domains',
    sectionTitle: 'Industry Focus & Presence',
    sectionSubtitle:
      'Representative visual overview illustrating our core business sectors and regional operating environments in Tamil Nadu.',
    disclaimer:
      '[NOTE: Representative industry photography illustrating real estate and networking operations. Not portraying private ZIMO staff or facilities.]',
    photos: [
      {
        id: 'gal-1',
        title: 'Commercial & Land Advisory',
        category: 'ZIMO Estate',
        src: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
        alt: 'Natural green open land parcel under clear sky representing verified corporate real estate advisory',
        caption: 'Commercial land and property advisory all over Tamil Nadu.',
      },
      {
        id: 'gal-2',
        title: 'Software, Web & IoT Solutions',
        category: 'ZIMO Networks',
        src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
        alt: 'Natural modern development workspace and technology solutions',
        caption: 'End-to-end software, web & mobile applications, AI/ML, and IoT systems.',
      },
    ],
  },

  companies: {
    sectionBadge: 'Operating Subsidiaries',
    sectionTitle: 'Our Companies',
    sectionSubtitle:
      'ZIMO Groups operates dedicated corporate subsidiaries with distinct domain competencies and rigorous regulatory governance.',
    estate: {
      name: 'ZIMO Estate',
      badge: 'Real Estate Division',
      description:
        'Trusted real estate brokerage, residential plot advisory, and commercial land consultancy serving Viluppuram, Panruti, and Cuddalore across Tamil Nadu.',
      mandatoryJurisdiction: ['Viluppuram', 'Panruti', 'Cuddalore'],
      servicesOverview:
        'Official scope of confirmed ZIMO Estate brokerage, physical boundary inspection, title due diligence, DTCP/Patta advisory, and residential, commercial, agricultural, and industrial land transactions.',
      ctaLabel: 'Explore ZIMO Estate',
      href: '/companies/estate',
    },
    networks: {
      name: 'ZIMO Networks',
      badge: 'Technology Services & Products',
      description:
        'A technology services and product-based company delivering custom software, web & mobile applications, AI/ML, IoT systems, and student internship training.',
      coreOfferings: [
        'Custom software development, web & mobile applications',
        'AI and ML solutions, IoT systems, and smart automation',
        'System integration, testing, deployment & technical support',
        'Student internship opportunities & practical project experience',
      ],
      servicesOverview:
        'Custom software development, web & mobile apps, AI/ML, IoT systems, system integration, testing, deployment, and practical industry internships.',
      ctaLabel: 'Explore ZIMO Networks',
      href: '/companies/networks',
    },
  },

  careersPreview: {
    sectionBadge: 'Careers & Culture',
    sectionTitle: 'Build Your Career with ZIMO Groups',
    invitation:
      'We invite ambitious professionals and emerging graduates to build meaningful careers across our real estate advisory, network engineering, and corporate technology divisions.',
    note:
      'All active positions and internships are posted directly to our official portal with structured merit evaluation. We do not charge application fees.',
    ctaLabel: 'Explore Career Opportunities',
    href: '/careers',
  },

  footer: {
    copyrightYear: '2026',
    copyrightText: 'ZIMO Groups. All rights reserved.',
    disclaimer:
      'ZIMO Estate operates all over Tamil Nadu, India.',
    contact: {
      addressLine1: '6/1 Muthaiya Nagar, Thattanchavadi',
      addressLine2: 'Panruti, Cuddalore District - 607106',
      cityState: 'Tamil Nadu, India',
      phone: '+91 82486 23651',
      email: 'zimogroups@gmail.com',
      businessHours: '9:00 AM - 6:00 PM',
    },
    navLinks: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/about' },
      { label: 'Our Companies', href: '/companies' },
      { label: 'Careers', href: '/careers' },
    ],
  },
};

/**
 * PHASE 3: ABOUT US CONTENT
 */
export const aboutContent = {
  hero: {
    badge: 'Corporate Profile',
    title: 'About ZIMO Groups',
    subtitle:
      'A structured corporate holding enterprise managing specialized operating subsidiaries with rigorous governance, deep local expertise, and technological excellence.',
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/about' },
    ],
  },

  intro: {
    heading: 'Enterprise Governance & Structure',
    body1:
      'ZIMO Groups serves as the central corporate umbrella governing autonomous subsidiaries that address critical commercial infrastructure and property advisory needs across Tamil Nadu. By maintaining strict operational boundaries and domain-focused entities, we deliver transparent and legally verified services to all clients.',
    body2:
      'Our governance model ensures that commercial real estate transactions and enterprise network infrastructures are handled under independent regulatory oversight, guaranteeing clarity, title verification, and operational resilience.',
    legalNote:
      'ZIMO Groups operates ZIMO Estate (verified properties and land advisory across Tamil Nadu) and ZIMO Networks (software engineering, IT systems, and student training programs).',
  },

  visionMission: {
    vision: {
      label: 'Corporate Vision',
      statement:
        'To be Tamil Nadu’s trusted multi-sector enterprise connecting transparent, verified land and property solutions through ZIMO Estate with scalable software, digital systems, and practical technical skill development through ZIMO Networks.',
      note: 'Our long-term commitment to dependable infrastructure, transparent real estate operations, and practical digital advancement across Tamil Nadu.',
    },
    mission: {
      label: 'Corporate Mission',
      statement:
        'To deliver clear-title land advisory and responsive property enquiry services across Viluppuram, Panruti, Cuddalore, and Tamil Nadu via ZIMO Estate, while building reliable web, mobile, cloud, network, and AI/ML software solutions alongside structured student internships and certification courses through ZIMO Networks.',
      note: 'Our daily commitment to honest real estate documentation, modern technology engineering, and hands-on industry training.',
    },
  },

  values: {
    heading: 'Governing Values',
    subheading:
      'The foundational principles that guide our decision-making, transactional due diligence, and corporate relationships.',
    items: [
      {
        id: 'val-1',
        title: 'Absolute Integrity & Transparency',
        description:
          'Every contract, land title extract, and network service agreement is presented with complete clarity and zero hidden contingencies.',
      },
      {
        id: 'val-2',
        title: 'Geographic Focus & Deep Local Competence',
        description:
          'We do not overextend into regions where we cannot physically verify facts. Our real estate mandate covers certified properties all over Tamil Nadu.',
      },
      {
        id: 'val-3',
        title: 'Professional & Engineering Rigor',
        description:
          'Standardized methodologies across real estate documentation, telecommunication deployments, and candidate hiring.',
      },
    ],
  },

  workCulture: {
    heading: 'Workplace Culture & Talent Development',
    subheading:
      'Fostering a merit-driven environment focused on ethical responsibility, continuous learning, and professional respect.',
    body:
      'At ZIMO Groups, we believe that durable corporate success starts with an empowered workforce. We maintain an open, non-hierarchical learning environment where graduates, interns, and seasoned professionals collaborate on real-world projects.',
    principles: [
      {
        title: 'Merit-Based Growth',
        description:
          'Career advancement is governed strictly by performance, reliability, and demonstrated commitment to client success.',
      },
      {
        title: 'Continuous Skill Enhancement',
        description:
          'Structured on-the-job training in property documentation law, municipal land systems, and modern network engineering standards.',
      },
      {
        title: 'Health, Safety & Respect',
        description:
          'A secure and inclusive workplace free from discrimination, providing fair compensation and standard working hours.',
      },
    ],
    benefitsNote:
      'Direct mentorship, clear engineering and documentation standards, and hands-on project exposure across ZIMO Estate and ZIMO Networks.',
  },

  leadership: {
    heading: 'Corporate Leadership & Executive Direction',
    subheading: 'Experienced guidance steering our operating divisions.',
    placeholderNotice:
      'Managed directly from our Panruti, Tamil Nadu office overseeing ZIMO Estate property operations and ZIMO Networks software and training programs.',
  },
};

/**
 * PHASE 3: OUR COMPANIES OVERVIEW CONTENT
 */
export const companiesOverviewContent = {
  hero: {
    badge: 'Corporate Structure',
    title: 'Our Companies',
    subtitle:
      'ZIMO Groups operates two distinct, specialized corporate subsidiaries serving real estate and digital connectivity needs in Tamil Nadu.',
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'Our Companies', href: '/companies' },
    ],
  },

  intro: {
    heading: 'Specialized Entities, Shared Standards',
    description:
      'By organizing our business activities into specialized autonomous divisions, each operating company maintains dedicated technical expertise, focused leadership, and strict regulatory compliance.',
  },

  companies: [
    {
      id: 'zimo-estate',
      name: 'ZIMO Estate',
      roleBadge: 'Real Estate & Property Division',
      description:
        'Regional property consultancy, verified residential layouts, and commercial land brokerage operating across Viluppuram, Panruti, and Cuddalore, Tamil Nadu.',
      jurisdiction: ['Viluppuram', 'Panruti', 'Cuddalore'],
      state: 'Tamil Nadu, India',
      highlights: [
        'Official scope of confirmed ZIMO Estate brokerage, title due diligence, DTCP/Patta advisory, and land transactions',
        'Physical land survey and municipal document verification prior to listing',
        'Strict separation between property category and transaction type (Sale, Rent, Lease)',
      ],
      href: '/companies/estate',
      ctaText: 'Visit ZIMO Estate Portal',
    },
    {
      id: 'zimo-networks',
      name: 'ZIMO Networks',
      roleBadge: 'Technology Services & Products Division',
      description:
        'A technology services and product-based enterprise delivering custom software, web & mobile applications, AI/ML, IoT systems, and student technical training.',
      state: 'Tamil Nadu, India',
      highlights: [
        'End-to-end software: custom software development, web & mobile applications, AI and ML solutions',
        'IoT & Smart Systems: connected telemetry, edge devices, and intelligent IoT systems',
        'Full lifecycle: project development, product design, system integration, and testing',
        'Talent development: hands-on internship opportunities and practical project experience for students',
      ],
      href: '/companies/networks',
      ctaText: 'Visit ZIMO Networks Portal',
    },
  ],
};

/**
 * PHASE 3: ZIMO ESTATE DIVISION CONTENT
 */
export const estateDivisionContent = {
  hero: {
    badge: 'Real Estate Subsidiary',
    title: 'ZIMO Estate',
    subtitle:
      'Professional property brokerage, title due diligence, and land advisory operating all over Tamil Nadu, India.',
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'Our Companies', href: '/companies' },
      { label: 'ZIMO Estate', href: '/companies/estate' },
    ],
  },

  jurisdiction: {
    heading: 'Verified Service Locations in Tamil Nadu',
    description:
      'ZIMO Estate provides direct real estate brokerage, DTCP/Patta advisory, and verified land listings across our authorized Tamil Nadu hubs:',
    locations: [
      {
        name: 'Viluppuram',
        taluk: 'District Headquarters & Tindivanam Corridor',
        status: 'Active Service Area',
        description:
          'Verified DTCP residential layouts (including Senthoor Garden, Sri Vijayashakthi Nagar, and Om Sakthi Nagar), commercial main-road plots, and agricultural farmland across Viluppuram District.',
      },
      {
        name: 'Panruti',
        taluk: 'Corporate Head Office Corridor',
        status: 'Active Service Area',
        description:
          'Clear-title residential housing plots, corner commercial plots, and mixed-use land properties anchored from our Panruti headquarters in Cuddalore District.',
      },
      {
        name: 'Cuddalore',
        taluk: 'Coastal, Port & SIPCOT Industrial Zone',
        status: 'Active Service Area',
        description:
          'Industrial land parcels, port-corridor logistics grounds, commercial leases, and residential properties verified across Cuddalore, Tamil Nadu.',
      },
    ],
    boundaryRuleWarning:
      'Strict Service Boundary: ZIMO Estate strictly operates verified property brokerage, DTCP/Patta title verification, and physical on-ground inspections within Viluppuram, Panruti, and Cuddalore, Tamil Nadu.',
  },

  services: {
    heading: 'Owner-Confirmed Service Scope',
    subheading: 'Current active advisory and transaction services provided by ZIMO Estate.',
    confirmedList: [
      {
        title: 'Direct Property Brokerage (Sale / Rent / Lease)',
        description:
          'Facilitating clear, transparent transactions for verified residential, commercial, agricultural, and industrial land parcels all over Tamil Nadu.',
      },
      {
        title: 'Physical On-Ground Verification',
        description:
          'Conducting in-person boundary verification, road-facing measurements, and physical inspection prior to catalog listing.',
      },
      {
        title: 'Title Due Diligence & DTCP/Patta Advisory',
        description:
          'Review of Patta extracts, survey field boundaries, and layout approvals (DTCP/local planning authority) for verified title status.',
      },
    ],
    unconfirmedNotice:
      'Official scope of confirmed ZIMO Estate brokerage, title due diligence, DTCP/Patta advisory, and land transactions.',
  },

  ctas: {
    browseProperties: {
      label: 'Browse Verified Properties',
      href: '/estate/properties',
      description: 'Explore active listings categorized separately by property type and transaction mode (Sale, Rent, Lease).',
    },
    enquire: {
      label: 'Submit Property Requirement',
      href: '/contact',
      description: 'Contact our local estate desk with your specific acquisition or lease criteria in Viluppuram, Panruti, or Cuddalore.',
    },
  },
};

/**
 * PHASE 7: ZIMO NETWORKS DIVISION CONTENT
 */
export const networksDivisionContent = {
  hero: {
    badge: 'Technology Services & Products Subsidiary',
    title: 'ZIMO Networks',
    subtitle:
      'A technology services and product-based company providing custom software, web & mobile applications, AI/ML, IoT systems, and practical technical internships.',
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'Our Companies', href: '/companies' },
      { label: 'ZIMO Networks', href: '/companies/networks' },
    ],
    disclaimer:
      'Official technology services and solutions portfolio. Project engagements are scoped individually based on verified client specifications.',
  },

  intro: {
    heading: 'High-Quality, Innovative & Customer-Centric Solutions',
    body:
      'ZIMO Networks delivers custom software, web & mobile applications, AI/ML, and IoT solutions. We provide high-quality digital development, technical support, and practical student internship training.',
    principles: [
      {
        title: 'End-to-End Software & IoT Solutions',
        desc: 'Comprehensive execution covering custom software, mobile apps, cloud backends, IoT architecture, and tailored digital systems.',
      },
      {
        title: 'Rigorous Type Safety & Code Quality',
        desc: 'Standardized TypeScript architectures, automated linters, and strict regression test suites across all application layers.',
      },
      {
        title: 'System Integration & Testing',
        desc: 'Seamless product architecture, system integration, rigorous testing protocols, and dependable production deployment.',
      },
      {
        title: 'Student Training & Skill Empowerment',
        desc: 'Structured technical internships, hands-on laboratory training, and practical project experience preparing students for industry careers.',
      },
    ],
  },

  /**
   * Confirmed Service & Product Capabilities (Driven from central configuration):
   * Each offering is verified and confirmed by company leadership.
   * NO prices, timelines, or guarantees are promised prior to formal project scoping.
   */
  services: [
    {
      id: 'net-serv-software',
      title: 'Software',
      category: 'Enterprise Systems',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Custom software development and domain-driven backend architectures engineered to solve complex operational challenges.',
      deliverables: [
        'Domain-driven backend architectures with relational databases',
        'Automated business logic, auditing, and ledger workflows',
        'Enterprise access control (RBAC) and audit trail logging',
        'Comprehensive unit, integration, and end-to-end test harnesses',
      ],
    },
    {
      id: 'net-serv-web-dev',
      title: 'Website Development',
      category: 'Web Platforms',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Custom responsive websites built with contemporary frameworks, accessible semantic markup, and optimal performance.',
      deliverables: [
        'Component-driven frontend architecture (React + Vite + TypeScript)',
        'Semantic HTML5 structure & WCAG 2.1 AA accessibility baseline',
        'Search engine optimization (SEO) & Core Web Vitals performance tuning',
        'Centralized configuration-driven content management',
      ],
    },
    {
      id: 'net-serv-web-apps',
      title: 'Web Apps',
      category: 'Cloud Applications',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Interactive, scalable web applications engineered with resilient client-server protocols and robust data management.',
      deliverables: [
        'Single-page application (SPA) state management & caching',
        'Secure RESTful and GraphQL API client integrations',
        'Real-time data visualization, dashboards, and role-based views',
        'Cross-browser automated verification and error boundary fallbacks',
      ],
    },
    {
      id: 'net-serv-mobile-apps',
      title: 'Mobile Apps',
      category: 'Mobile Engineering',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Cross-platform mobile applications engineered for consistent performance across Android and iOS operating environments.',
      deliverables: [
        'Cross-platform mobile codebase architecture',
        'Offline caching, local state persistence, and background sync',
        'Native device API integration (biometrics, camera, location services)',
        'App store compliance and packaging workflows',
      ],
    },
    {
      id: 'net-serv-ai-ml',
      title: 'AI/ML',
      category: 'Data & Intelligence',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Applied machine learning models, natural language processing routines, and structured data analysis systems.',
      deliverables: [
        'Exploratory data analysis and pipeline feasibility studies',
        'Structured natural language processing and document parsing',
        'Large Language Model (LLM) orchestration and prompt safeguards',
        'Model evaluation metrics, bias audits, and guardrail constraints',
      ],
    },
    {
      id: 'net-serv-iot',
      title: 'IoT Systems',
      category: 'IoT & Smart Systems',
      confirmed: true,
      isConfirmed: true,
      summary:
        'End-to-end Internet of Things (IoT) systems connecting smart sensors, edge devices, and cloud telemetry.',
      deliverables: [
        'Sensor telemetry buffering and edge data ingestion',
        'Industrial IoT gateway configurations and MQTT messaging',
        'Real-time monitoring dashboards with threshold anomaly alerts',
        'Device provisioning, security certificates, and OTA updates',
      ],
    },
    {
      id: 'net-serv-integration',
      title: 'System Integration & Testing',
      category: 'Lifecycle Engineering',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Bridging software, APIs, and cloud services into cohesive systems with rigorous automated testing and quality assurance.',
      deliverables: [
        'End-to-end software integration and system validation',
        'API contract testing, protocol conformance, and stress testing',
        'Automated regression test suites and CI/CD quality gates',
        'Performance benchmarking, fault injection, and failover validation',
      ],
    },
    {
      id: 'net-serv-support',
      title: 'Deployment & Technical Support',
      category: 'Operational Services',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Smooth production rollout, cloud deployment, and continuous technical support ensuring high reliability and uptime.',
      deliverables: [
        'Production containerization and cloud infrastructure provisioning',
        'Live deployment coordination with rollback safeguards',
        'Monitoring, diagnostic logging, and incident response procedures',
        'Ongoing maintenance, security patch updates, and technical support',
      ],
    },
    {
      id: 'net-serv-cloud',
      title: 'Cloud',
      category: 'Cloud & Infrastructure',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Cloud infrastructure provisioning, containerized deployment pipelines, and continuous monitoring environments.',
      deliverables: [
        'Docker containerization and multi-stage build optimization',
        'Continuous Integration & Continuous Deployment (CI/CD) workflows',
        'Automated SSL/TLS certificate lifecycle and edge CDN management',
        'Server health diagnostics, uptime logging, and load threshold alerts',
      ],
    },
    {
      id: 'net-serv-ui-ux',
      title: 'UI/UX',
      category: 'Design Systems',
      confirmed: true,
      isConfirmed: true,
      summary:
        'User research, information architecture, structured design token systems, and interactive clickable wireframes.',
      deliverables: [
        'User journey mapping, flow diagrams, and task analysis',
        'Design tokens: color scales, typography hierarchies, and spacing grids',
        'High-fidelity UI designs and interactive components in Figma',
        'Inclusive design testing across low-contrast and assistive viewports',
      ],
    },
    {
      id: 'net-serv-it-consulting',
      title: 'IT Consulting',
      category: 'Technical Advisory',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Independent technology stack evaluations, codebase health assessments, and legacy software modernization roadmaps.',
      deliverables: [
        'Architecture health audits and technical debt assessments',
        'Technology stack selection and trade-off matrices',
        'Software security and dependency vulnerability scanning',
        'Engineering process documentation and team enablement guidelines',
      ],
    },
    {
      id: 'net-serv-internships',
      title: 'Technical Internships & Practical Training',
      category: 'Education & Talent Development',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Hands-on training, structured internships, and practical project experience helping students build industry-relevant technical skills.',
      deliverables: [
        'Direct exposure to active software, web, mobile, and IoT engineering projects',
        'Mentorship from senior engineers on disciplined engineering practices',
        'Practical skills in modern programming, cloud deployment, and system testing',
        'Recognized internship completion certifications and portfolio guidance',
      ],
    },
  ],

  /**
   * Systematic Engineering & Development Methodology
   */
  developmentProcess: {
    heading: 'Structured Engineering Methodology',
    subtitle:
      'Every project follows an established, transparent engineering lifecycle designed to ensure reliability, security, and measurable progress.',
    steps: [
      {
        number: '01',
        title: 'Discovery & Requirements Scoping',
        summary:
          'Comprehensive evaluation of operational requirements, user workflows, technical constraints, and data boundary dependencies.',
      },
      {
        number: '02',
        title: 'System Architecture & Interface Design',
        summary:
          'Design of relational schemas, API contracts, security threat models, and accessible design system components.',
      },
      {
        number: '03',
        title: 'Iterative Engineering & Sprints',
        summary:
          'Modular implementation utilizing typed languages, atomic component hierarchies, and automated continuous integration.',
      },
      {
        number: '04',
        title: 'Quality Assurance & Security Auditing',
        summary:
          'End-to-end regression testing, multi-viewport responsive audits (320px to 1920px), rate-limit testing, and vulnerability reviews.',
      },
      {
        number: '05',
        title: 'Deployment & Operational Support',
        summary:
          'Containerized deployment, environment variable configuration, operational health metrics, and documentation handover.',
      },
    ],
  },

  /**
   * Project Enquiry Form Configuration
   */
  projectEnquiry: {
    heading: 'Initiate Project Scoping',
    subtitle:
      'Submit your technical requirements for preliminary review by our engineering desk. We evaluate specifications against our architectural standards.',
    disclaimer:
      'Preliminary technical scoping only. Submitting an enquiry does not constitute an engagement or guarantee of delivery timelines or pricing.',
  },

  /**
   * Careers & Internships Call to Action
   */
  careersCta: {
    heading: 'Student Internships & Technical Courses',
    description:
      'There are currently no job openings in our companies. We exclusively provide hands-on student internships and technical certification courses across software, AI, mobile apps, and IoT.',
    ctaLabel: 'Explore Internships & Courses',
    href: '/careers/internships',
  },
};

/**
 * PHASE 8: CAREERS PAGE CONTENT
 */
export const careersPageContent = {
  hero: {
    badge: 'Internships & Certification Courses',
    title: 'Build Your Career with ZIMO Groups',
    subtitle:
      'There are currently no job openings in our companies. We exclusively provide structured student internships (Paid ₹1,299 / Free Unpaid) and technical certification courses (₹899).',
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'Careers', href: '/careers' },
    ],
    antiFabricationNotice:
      'Official Policy: ZIMO Groups does not currently offer lateral job openings. We strictly provide verified student internship programs and technical courses. ZIMO Groups does not fabricate vacancies, salary promises, or artificial requirements.',
  },

  workCulture: {
    heading: 'Our Work Culture',
    subtitle:
      'We cultivate an environment of technical rigor, ethical responsibility, and structured mentorship.',
    body:
      'At ZIMO Groups, culture is defined by how we execute our responsibilities each day. Whether surveying land tracts in Viluppuram or architecting resilient cloud services in Cuddalore, our teams operate with personal accountability, open feedback, and a steadfast dedication to high ethical standards.',
    pillars: [
      {
        title: 'Ethical Transparency',
        desc: 'Zero tolerance for fabricated claims, misleading metrics, or shortcuts in legal, title, or technical due diligence.',
      },
      {
        title: 'Structured Mentorship',
        desc: 'Experienced leadership providing daily guidance, code and survey reviews, and active skill enablement.',
      },
      {
        title: 'Accountability & Ownership',
        desc: 'Empowering engineers and operations associates with clear problem boundaries and genuine decision-making ownership.',
      },
      {
        title: 'Disciplined Growth',
        desc: 'Continuous technical and professional upskilling through practical, real-world regional challenges.',
      },
    ],
  },

  whyJoinZimo: {
    heading: 'Why Build Your Future at ZIMO Groups',
    subtitle:
      'We invest in people who take pride in disciplined craftsmanship and regional community impact.',
    reasons: [
      {
        title: 'Meaningful Regional Impact',
        desc: 'Directly shaping real estate transparency and enterprise telecommunications infrastructure across Viluppuram, Panruti, and Cuddalore.',
      },
      {
        title: 'Cross-Disciplinary Exposure',
        desc: 'Unique opportunities to collaborate across property advisory, legal documentation, software engineering, and cloud systems.',
      },
      {
        title: 'Merit-Based Progression',
        desc: 'Clear, transparent performance milestones with advancement determined solely by capability, integrity, and output.',
      },
      {
        title: 'Work-Life Balance & Local Roots',
        desc: 'Building high-tier modern enterprise capabilities within our home state of Tamil Nadu without requiring long metropolitan commutes.',
      },
    ],
  },

  internshipsPreview: {
    badge: 'Student & Graduate Programs',
    heading: 'Internships at ZIMO Groups & Certification Courses',
    description:
      'We offer specialized student internships across Fullstack Development, Prompt Engineering, App Development, and Digital Marketing (Paid ₹1,299 / Unpaid), along with ₹899 Technical Certification Courses.',
    benefits: [
      'Hands-on codebase and project contribution from week one',
      'One-on-one mentorship with senior operational and technical leads',
      'Formal certificate of completion and performance-based pre-placement opportunities (PPO)',
      'Transparent pricing: Paid Internship (₹1,299), Unpaid Internship (Free), and Courses (₹899)',
    ],
    filterActionLabel: 'View Internship & Course Openings',
  },

  recruitmentProcess: {
    heading: 'Recruitment & Selection Process',
    subtitle:
      'A structured, transparent four-stage evaluation designed to respect candidate time and ensure mutual alignment.',
    steps: [
      {
        number: '01',
        title: 'Application & Portfolio Review',
        desc: 'Our hiring desk evaluates qualifications, skills alignment, and relevant project samples against open role requirements.',
      },
      {
        number: '02',
        title: 'Technical / Domain Discussion',
        desc: 'In-depth conversation exploring problem-solving methodology, past experiences, and foundational technical concepts.',
      },
      {
        number: '03',
        title: 'Practical Assessment',
        desc: 'A realistic, practical evaluation (e.g. system design, land document analysis, or coding exercise) reflecting actual daily work.',
      },
      {
        number: '04',
        title: 'Leadership Conversation & Offer',
        desc: 'Mutual alignment discussion with executive leadership, terms finalization, and formal offer letter issuance.',
      },
    ],
  },

  faq: {
    heading: 'Frequently Asked Questions',
    subtitle: 'Common inquiries regarding hiring, internship eligibility, and interview logistics.',
    items: [
      {
        question: 'Where are ZIMO Groups work locations situated?',
        answer:
          'Our corporate offices and primary operations desks are based in Viluppuram, Panruti, and Cuddalore, Tamil Nadu. Specific engineering and digital roles offer flexible hybrid arrangements.',
      },
      {
        question: 'Are internships at ZIMO Groups paid?',
        answer:
          'We offer both Paid Mentored Internships (₹1,299 with comprehensive project guidance, verified credentials, and code reviews) and Unpaid Internships (Free merit-based practical milestones). We do not provide stipends. Additionally, all student certification courses are available for ₹899.',
      },
      {
        question: 'Can fresh graduates apply for full-time positions?',
        answer:
          'Yes. While senior roles require demonstrated prior experience, select operational and junior engineering roles welcome recent graduates with strong foundational skills.',
      },
      {
        question: 'How long does the recruitment process typically take?',
        answer:
          'Our talent acquisition desk typically completes initial application reviews within 7 to 10 business days following the application deadline. Candidates advancing to interview stages receive prompt status notifications.',
      },
      {
        question: 'How do you handle confidential candidate information?',
        answer:
          'Candidate resumes, contact details, and application materials are handled under strict confidentiality, stored securely, and reviewed solely by authorized hiring managers.',
      },
    ],
  },

  applicationCta: {
    heading: 'Ready to Create What’s Next?',
    description:
      'Explore active student internship and course programs above, or register your profile with our human resources desk.',
    browseRolesLabel: 'Browse Student Programs',
    generalInquiryLabel: 'Contact HR Desk',
    href: '/contact',
  },
};

/**
 * PHASE 8: ZIMO INTERNSHIPS & TECHNICAL CERTIFICATION COURSES CONTENT
 */
export const internshipsAndCoursesContent = {
  hero: {
    badge: 'Student Internships & Technical Courses',
    title: 'Student Internships & Certification Courses',
    subtitle:
      'Industry-grade skill development across modern software architectures, generative AI, and digital growth. Explore verified internship tracks and skill courses designed for student success.',
    antiFabricationNotice:
      'Official Policy: No-stipend programs. We offer Paid Internships (₹1,299) and Unpaid Internships (Free), plus comprehensive Technical Certification Courses for ₹899.',
  },
  googleForm: {
    title: 'Apply via Google Form',
    badge: 'Alternative Quick Submission',
    description:
      'Prefer applying through Google Forms? You can submit your student information and resume directly via our official Google Form application portal.',
    // Official ZIMO Internships & Courses Google Form URL:
    url: 'https://forms.gle/wS6J3ibd2yYVdaJB7',
    buttonLabel: 'Apply via Google Form',
  },
  pricing: {
    internshipPaidFee: 1299,
    internshipPaidLabel: 'Paid Internship (₹1,299)',
    internshipUnpaidLabel: 'Unpaid Internship (Free)',
    courseFee: 899,
    courseFeeLabel: 'Course Certification (₹899)',
  },
  internshipTracks: [
    {
      id: 'INT-FSD-001',
      title: 'Fullstack Development',
      badge: 'Software Engineering',
      duration: '1–3 Months',
      workMode: 'Hybrid / Remote',
      skills: ['React', 'Node.js', 'TypeScript', 'REST APIs', 'SQL / MongoDB', 'Tailwind CSS'],
      summary:
        'End-to-end fullstack development building modern React interfaces, Node.js microservices, and database systems with senior engineering code reviews.',
      paidFee: 1299,
      unpaidAvailable: true,
    },
    {
      id: 'INT-PE-002',
      title: 'Prompt Engineering',
      badge: 'Generative AI',
      duration: '1–3 Months',
      workMode: 'Remote',
      skills: ['Generative AI', 'LLM Prompting', 'Few-Shot Reasoning', 'RAG Pipelines', 'AI Workflows'],
      summary:
        'Master the design, testing, and optimization of production prompts, RAG architecture, agentic workflows, and LLM guardrails.',
      paidFee: 1299,
      unpaidAvailable: true,
    },
    {
      id: 'INT-APP-003',
      title: 'App Development',
      badge: 'Mobile Engineering',
      duration: '1–3 Months',
      workMode: 'Hybrid / Remote',
      skills: ['React Native / Flutter', 'Mobile UI', 'State Management', 'Android / iOS APIs', 'REST APIs'],
      summary:
        'Build cross-platform mobile apps for Android and iOS with native device integrations, state persistence, and responsive layouts.',
      paidFee: 1299,
      unpaidAvailable: true,
    },
    {
      id: 'INT-DM-004',
      title: 'Digital Marketing',
      badge: 'Growth & Strategy',
      duration: '1–3 Months',
      workMode: 'Remote',
      skills: ['Search Engine Optimization (SEO)', 'Social Media Strategy', 'Content Creation', 'Google Analytics', 'Lead Generation'],
      summary:
        'Execute search engine optimization (SEO), social media growth strategies, traffic analytics, and performance conversion marketing.',
      paidFee: 1299,
      unpaidAvailable: true,
    },
  ],
  courseTracks: [
    {
      id: 'CRS-PY-101',
      title: 'Python',
      badge: 'Core Programming',
      duration: '4 Weeks',
      fee: 899,
      skills: ['Python Basics', 'Control Flow', 'Data Structures', 'OOP', 'File Operations', 'Automation'],
      summary:
        'Comprehensive Python from scratch: syntax, data structures, object-oriented design, scripting, and practical project development for ₹899.',
    },
    {
      id: 'CRS-WD-102',
      title: 'Web Development (Python, Java, Javascript)',
      badge: 'Multi-Stack Web',
      duration: '6 Weeks',
      fee: 899,
      skills: ['HTML5 & CSS3', 'Modern JavaScript (ES6+)', 'Python Web', 'Java Backend', 'REST APIs'],
      summary:
        'Versatile multi-stack web development course spanning Python (Django/Flask), Java, and Modern JavaScript web frameworks for ₹899.',
    },
    {
      id: 'CRS-PE-103',
      title: 'Prompt Engineering',
      badge: 'AI & LLMs',
      duration: '4 Weeks',
      fee: 899,
      skills: ['LLM Basics', 'Zero/Few-Shot Prompting', 'Chain-of-Thought', 'Structured Output', 'AI Productivity Tools'],
      summary:
        'Learn to write robust, production-grade prompts, harness agentic tool patterns, and reduce AI hallucinations for ₹899.',
    },
    {
      id: 'CRS-ML-104',
      title: 'Machine Learning',
      badge: 'Data Intelligence',
      duration: '6 Weeks',
      fee: 899,
      skills: ['Python for ML', 'Supervised Learning', 'Unsupervised Learning', 'Scikit-Learn', 'Model Evaluation'],
      summary:
        'Hands-on Machine Learning with Python: linear regression, decision trees, clustering algorithms, and model evaluation for ₹899.',
    },
    {
      id: 'CRS-DS-105',
      title: 'Data Science',
      badge: 'Analytics & Insights',
      duration: '6 Weeks',
      fee: 899,
      skills: ['Pandas', 'NumPy', 'Data Cleaning', 'Matplotlib / Seaborn', 'Exploratory Data Analysis (EDA)'],
      summary:
        'Data analysis and visualization using Pandas, NumPy, and statistical charting to extract business insights from raw data for ₹899.',
    },
    {
      id: 'CRS-NW-106',
      title: 'Networking',
      badge: 'Infrastructure & Protocols',
      duration: '4 Weeks',
      fee: 899,
      skills: ['OSI Model', 'TCP/IP Protocol', 'IP Addressing & Subnetting', 'Routing & Switching', 'Network Security'],
      summary:
        'Foundational to intermediate computer networking: OSI layers, IP subnetting, routing, VLANs, and cyber security fundamentals for ₹899.',
    },
    {
      id: 'CRS-DO-107',
      title: 'DevOps',
      badge: 'Cloud & CI/CD',
      duration: '5 Weeks',
      fee: 899,
      skills: ['Git & GitHub', 'Docker Containerization', 'CI/CD Pipelines', 'Linux Basics', 'Cloud Deployment'],
      summary:
        'Master the modern deployment stack: Git collaboration, Docker containerization, and automated GitHub Actions CI/CD pipelines for ₹899.',
    },
  ],
};

const content = {
  home: homeContent,
  about: aboutContent,
  companiesOverview: companiesOverviewContent,
  estate: estateDivisionContent,
  networks: networksDivisionContent,
  careers: careersPageContent,
};

export default content;
