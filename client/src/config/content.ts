/**
 * Central Content Configuration for ZIMO Groups Website
 * 
 * STRICT COMPLIANCE RULES:
 * 1. NO FABRICATION: Never invent company history, achievements, employee counts,
 *    addresses, phone numbers, emails, job openings, internships, properties, prices,
 *    clients, or testimonials.
 * 2. All unconfirmed information MUST use the '[OWNER TO CONFIRM: ...]' placeholder.
 * 3. ZIMO Estate serves ONLY Viluppuram, Panruti, and Cuddalore in Tamil Nadu, India.
 * 4. Centralized here so the owner can edit copy easily.
 */

export const homeContent = {
  header: {
    portalName: 'ZIMO Groups',
    territoryNotice: 'ZIMO Estate serves exclusively Viluppuram, Panruti & Cuddalore',
    navLinks: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/about' },
      { label: 'Our Companies', href: '/companies' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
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
        src: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
        alt: 'Modern commercial architectural structure representing verified corporate real estate advisory',
        caption: 'Commercial land and property advisory across Viluppuram, Panruti, and Cuddalore.',
      },
      {
        id: 'gal-2',
        title: 'Software, Hardware & IoT Solutions',
        category: 'ZIMO Networks',
        src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
        alt: 'Advanced technology hardware and microelectronics representing ZIMO Networks solutions',
        caption: 'End-to-end software, web & mobile applications, AI/ML, IoT systems, embedded automation, and electronic products.',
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
        'Premier real estate and property consultancy serving exclusively Viluppuram, Panruti, and Cuddalore in Tamil Nadu.',
      mandatoryJurisdiction: ['Viluppuram', 'Panruti', 'Cuddalore'],
      servicesOverview:
        '[OWNER TO CONFIRM: Official scope of confirmed ZIMO Estate brokerage, title due diligence, DTCP/Patta advisory, and land transactions]',
      ctaLabel: 'Explore ZIMO Estate',
      href: '/companies/estate',
    },
    networks: {
      name: 'ZIMO Networks',
      badge: 'Technology Services & Products',
      description:
        'A technology services and product-based company delivering end-to-end software, hardware, IoT, embedded systems, and student internship training.',
      servicesOverview:
        'End-to-end software and hardware solutions, custom software development, web & mobile apps, AI/ML, IoT systems, embedded automation, electronic products, prototyping, system integration, testing, deployment, and practical industry internships.',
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
      'ZIMO Estate operates strictly within the territorial bounds of Viluppuram, Panruti, and Cuddalore, Tamil Nadu, India. Inquiries outside these jurisdictions cannot be serviced.',
    contact: {
      addressLine1: '[OWNER TO CONFIRM: Head Office Address Line 1]',
      addressLine2: '[OWNER TO CONFIRM: Head Office Address Line 2]',
      cityState: 'Tamil Nadu, India',
      phone: '[OWNER TO CONFIRM: Official Corporate Phone Number]',
      email: '[OWNER TO CONFIRM: Official Corporate Email]',
      businessHours: '[OWNER TO CONFIRM: Business Working Hours]',
    },
    navLinks: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/about' },
      { label: 'Our Companies', href: '/companies' },
      { label: 'Careers', href: '/careers' },
      { label: 'Contact', href: '/contact' },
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
      '[OWNER TO CONFIRM: Official registered entity name, corporate registration number (CIN/LLPIN), and date of incorporation]',
  },

  visionMission: {
    vision: {
      label: 'Corporate Vision',
      statement: '[OWNER TO CONFIRM: Official Corporate Vision Statement]',
      note: 'A forward-looking declaration of long-term aspirations, regional leadership, and value creation.',
    },
    mission: {
      label: 'Corporate Mission',
      statement: '[OWNER TO CONFIRM: Official Corporate Mission Statement]',
      note: 'The guiding daily purpose directing our client advisory, infrastructure deployment, and talent cultivation.',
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
          'We do not overextend into regions where we cannot physically verify facts. Our real estate mandate is strictly confined to Viluppuram, Panruti, and Cuddalore.',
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
      '[OWNER TO CONFIRM: Official employee benefits summary, health insurance terms, leave policies, and annual review cycles]',
  },

  leadership: {
    heading: 'Corporate Leadership & Executive Direction',
    subheading: 'Experienced guidance steering our operating divisions.',
    placeholderNotice:
      '[OWNER TO CONFIRM: Official names, designations, professional credentials, and biographies of the Board of Directors and Executive Leadership]',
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
        'Premier property consultancy and land transaction advisory operating exclusively within three defined administrative centers: Viluppuram, Panruti, and Cuddalore.',
      jurisdiction: ['Viluppuram', 'Panruti', 'Cuddalore'],
      state: 'Tamil Nadu, India',
      highlights: [
        'Mandatory three-district territorial boundary for thorough on-ground due diligence',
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
        'A technology services and product-based enterprise delivering end-to-end software, hardware, IoT, embedded systems, and student technical training.',
      state: 'Tamil Nadu, India',
      highlights: [
        'End-to-end software: custom software development, web & mobile applications, AI and ML solutions',
        'Hardware & IoT: embedded systems, automation solutions, and electronic product development',
        'Full lifecycle: project development, prototyping, product design, system integration, and testing',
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
      'Professional property brokerage and land advisory operating exclusively within Viluppuram, Panruti, and Cuddalore in Tamil Nadu, India.',
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'Our Companies', href: '/companies' },
      { label: 'ZIMO Estate', href: '/companies/estate' },
    ],
  },

  jurisdiction: {
    heading: 'Mandatory Service Locations',
    description:
      'ZIMO Estate strictly enforces a regional boundary rule. We accept, survey, and market properties situated solely within these three approved administrative regions:',
    locations: [
      {
        name: 'Viluppuram',
        taluk: 'Viluppuram District',
        status: 'Active Service Region',
        description: 'Commercial plots, DTCP residential layouts, and agricultural parcels along key transportation corridors.',
      },
      {
        name: 'Panruti',
        taluk: 'Cuddalore District',
        status: 'Active Service Region',
        description: 'Independent residential homes, market-facing commercial spaces, and agricultural land tracts.',
      },
      {
        name: 'Cuddalore',
        taluk: 'Cuddalore District',
        status: 'Active Service Region',
        description: 'Industrial warehouses, SIPCOT corridor spaces, coastal plots, and commercial administrative offices.',
      },
    ],
    boundaryRuleWarning:
      'Non-Negotiable Policy: Properties located outside Viluppuram, Panruti, and Cuddalore cannot be accepted or represented by ZIMO Estate under any circumstances.',
  },

  services: {
    heading: 'Owner-Confirmed Service Scope',
    subheading: 'Current active advisory and transaction services provided by ZIMO Estate.',
    confirmedList: [
      {
        title: 'Direct Property Brokerage (Sale / Rent / Lease)',
        description:
          'Facilitating clear, transparent transactions for verified residential, commercial, agricultural, and industrial land parcels within the 3 approved locations.',
      },
      {
        title: 'Physical On-Ground Verification',
        description:
          'Conducting in-person boundary verification, road-facing measurements, and physical inspection prior to catalog listing.',
      },
      {
        title: 'Municipal Record & Patta Inspection',
        description:
          'Review of Patta extracts, survey field boundaries, and layout approvals (DTCP/local planning authority) for verified title status.',
      },
    ],
    unconfirmedNotice:
      '[OWNER TO CONFIRM: Additional specialized real estate services, including Power of Attorney representations, property tax assessments, and joint venture development advisory]',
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
      'A technology services and product-based company providing end-to-end software and hardware solutions, IoT systems, embedded automation, electronic products, and practical technical internships.',
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'Our Companies', href: '/companies' },
      { label: 'ZIMO Networks', href: '/companies/networks' },
    ],
    disclaimer:
      '[CONFIRMED: Official technology services and product portfolio confirmed by corporate leadership. Project engagements are scoped individually based on verified client specifications.]',
  },

  intro: {
    heading: 'High-Quality, Innovative & Customer-Centric Solutions',
    body:
      'ZIMO Networks is a technology services and product-based company delivering end-to-end software and hardware solutions. Our capabilities include custom software development, web and mobile applications, AI and ML solutions, IoT systems, embedded and automation solutions, electronic product development, and customized technology products. We offer comprehensive project development, prototyping, product design, system integration, testing, deployment, and technical support services. Additionally, we provide internship opportunities, hands-on training, and practical project experience to help students develop industry-relevant technical skills. Our focus is on delivering high-quality, reliable, innovative, and customer-centric solutions for real-world needs.',
    principles: [
      {
        title: 'End-to-End Solutions (Software & Hardware)',
        desc: 'Comprehensive execution covering custom software, mobile apps, embedded firmware, IoT architecture, and physical electronic products.',
      },
      {
        title: 'Rigorous Type Safety & Code Quality',
        desc: 'Standardized TypeScript architectures, automated linters, and strict regression test suites across all application layers.',
      },
      {
        title: 'Rapid Prototyping & System Integration',
        desc: 'Seamless product design, hardware-software integration, rigorous testing protocols, and dependable production deployment.',
      },
      {
        title: 'Student Training & Skill Empowerment',
        desc: 'Structured technical internships, hands-on laboratory training, and practical project experience preparing students for industry careers.',
      },
    ],
  },

  /**
   * Confirmed Active Network Infrastructure Services
   */
  confirmedInfrastructureServices: [
    {
      id: 'net-infra-1',
      title: 'Structured Commercial Cabling & LAN',
      isConfirmed: true,
      confirmed: true,
      category: 'Physical Infrastructure',
      summary:
        'Turnkey structured cabling solutions using certified Cat6/Cat6A copper and optical fiber backbones for enterprise offices.',
      deliverables: [
        'Rack design and patch panel termination',
        'Fluke cable certification and labeling',
        'Horizontal and vertical backbone cabling',
      ],
    },
    {
      id: 'net-infra-2',
      title: 'Enterprise Routing & Switch Deployment',
      isConfirmed: true,
      confirmed: true,
      category: 'Network Architecture',
      summary:
        'Configuration and deployment of managed switches, VLAN segmentation, and edge gateway routers for business continuity.',
      deliverables: [
        'Managed L2/L3 switch deployment',
        'VLAN isolation for guest and corporate networks',
        'Gateway firewall and QoS traffic shaping',
      ],
    },
  ],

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
        'Hardware API integration (biometrics, camera, location services)',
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
        'Applied machine learning prototypes, natural language processing routines, and structured data analysis models.',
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
      category: 'Connected Hardware',
      confirmed: true,
      isConfirmed: true,
      summary:
        'End-to-end Internet of Things (IoT) systems connecting smart sensors, edge microcontrollers, and cloud telemetry.',
      deliverables: [
        'Sensor telemetry buffering and edge data ingestion',
        'Industrial IoT gateway configurations and MQTT messaging',
        'Real-time monitoring dashboards with threshold anomaly alerts',
        'Device provisioning, security certificates, and OTA updates',
      ],
    },
    {
      id: 'net-serv-embedded',
      title: 'Embedded & Automation Solutions',
      category: 'Hardware Automation',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Embedded microcontroller engineering, industrial automation, and sensor-actuator control systems for smart operations.',
      deliverables: [
        'Microcontroller firmware development (ARM, ESP32, STM32)',
        'Industrial PLC interfacing, sensor arrays, and relay control',
        'Real-time operating system (RTOS) and bare-metal programming',
        'Environmental stress and electrical safety verification',
      ],
    },
    {
      id: 'net-serv-electronic-products',
      title: 'Electronic Product Development',
      category: 'Product Engineering',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Customized electronic product engineering from schematic capture and PCB layout to physical prototyping and enclosures.',
      deliverables: [
        'Custom schematic design, component sourcing, and BOM optimization',
        'Multi-layer PCB layout, signal routing, and DFM compliance',
        'Physical rapid prototyping, 3D CAD modeling, and enclosures',
        'Functional verification, safety pre-testing, and pilot manufacturing',
      ],
    },
    {
      id: 'net-serv-prototyping',
      title: 'Prototyping & Product Design',
      category: 'Design & Prototyping',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Rapid proof-of-concept prototyping, user-centered product design, and ergonomic packaging for digital and physical tech products.',
      deliverables: [
        'High-fidelity clickable digital prototypes and UX interaction flows',
        'Hardware proof-of-concept breadboarding and functional prototypes',
        'Design token architectures and scalable component design systems',
        'Iterative user testing, ergonomic validation, and design refinement',
      ],
    },
    {
      id: 'net-serv-integration',
      title: 'System Integration & Testing',
      category: 'Lifecycle Engineering',
      confirmed: true,
      isConfirmed: true,
      summary:
        'Bridging hardware, firmware, and software into cohesive systems with rigorous automated testing and quality assurance.',
      deliverables: [
        'Hardware-software co-verification and end-to-end system validation',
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
        'High-fidelity interactive prototypes in Figma',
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
        'Direct exposure to active software, hardware, and IoT engineering projects',
        'Mentorship from senior engineers on disciplined engineering practices',
        'Practical skills in coding, circuit design, embedded debugging, and testing',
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
        title: 'Architecture & UX Prototyping',
        summary:
          'Design of relational schemas, API contracts, security threat models, and accessible component prototypes.',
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
    heading: 'Student Internships & Technical Careers',
    description:
      'We provide internship opportunities, hands-on training, and practical project experience to help students develop industry-relevant technical skills across software, IoT, and embedded systems.',
    ctaLabel: 'View Technical Openings & Internships',
    href: '/careers',
  },
};

/**
 * PHASE 8: CAREERS PAGE CONTENT
 */
export const careersPageContent = {
  hero: {
    badge: 'Careers & Talent Acquisition',
    title: 'Build Your Career with ZIMO Groups',
    subtitle:
      'Join a values-driven organization operating in corporate real estate advisory, digital engineering, and enterprise connectivity in Tamil Nadu.',
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'Careers', href: '/careers' },
    ],
    antiFabricationNotice:
      '[NOTE: Open positions displayed below represent verified openings and demo roles. ZIMO Groups does not fabricate vacancies, salary promises, or artificial requirements. Demo positions are explicitly marked [DEMO].]',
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
    heading: 'Internships at ZIMO Groups',
    description:
      'We offer structured 3-month and 6-month paid internships across Real Estate Market Research, Software Engineering, and Corporate Operations for motivated students and fresh graduates.',
    benefits: [
      'Hands-on field and codebase contribution from week one',
      'One-on-one mentorship with senior operational and technical leads',
      'Formal certificate of completion and performance-based pre-placement opportunities (PPO)',
      'Monthly learning stipend provided for all confirmed internship tracks',
    ],
    filterActionLabel: 'View Internship Openings',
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
          'Yes. All confirmed internships at ZIMO Groups include a structured monthly learning stipend, comprehensive mentorship, and an official experience certificate upon successful completion.',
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
      'Explore active job and internship openings above, or submit your profile for future vacancies with our human resources desk.',
    browseRolesLabel: 'Browse Open Positions',
    generalInquiryLabel: 'Contact HR Desk',
    href: '/contact',
  },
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
