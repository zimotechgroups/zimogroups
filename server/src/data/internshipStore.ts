import type {
  InternshipListing,
  InternshipApplicationRecord,
  InternshipApplicationStatus,
  InternshipAvailabilityStatus,
  HRRecruitmentNote,
} from '../types.js';

export const SERVER_DEMO_INTERNSHIPS: InternshipListing[] = [
  // --- USER CONFIRMED INTERNSHIP ROLES ---
  {
    id: 'INT-FSD-001',
    title: 'Fullstack Development Internship',
    division: 'ZIMO Networks',
    categoryType: 'internship',
    paidFee: 1299,
    unpaidAvailable: true,
    requiredSkills: ['React', 'Node.js', 'TypeScript', 'REST APIs', 'SQL / MongoDB', 'Tailwind CSS'],
    eligibility: ['College students and recent graduates in CS, IT, BCA, MCA, or related branches'],
    duration: '1–3 Months',
    workMode: 'Hybrid',
    location: 'Tamil Nadu / Remote',
    stipend: 'Paid (₹1,299) & Unpaid (Free) tracks available',
    responsibilities: [
      'Build responsive, high-performance web components using React and TypeScript',
      'Engineer robust backend microservices, authentication systems, and database workflows',
      'Collaborate on active production features with senior engineering code reviews',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Practical hands-on internship in fullstack web architecture. Choose between Paid Mentored Track (₹1,299) or Free Unpaid Internship.',
    isDemo: false,
    createdAt: '2026-02-01T09:00:00Z',
    updatedAt: '2026-02-01T09:00:00Z',
  },
  {
    id: 'INT-PE-002',
    title: 'Prompt Engineering Internship',
    division: 'ZIMO Networks',
    categoryType: 'internship',
    paidFee: 1299,
    unpaidAvailable: true,
    requiredSkills: ['Generative AI', 'LLM Prompting', 'Few-Shot Reasoning', 'RAG Architecture', 'AI Workflows'],
    eligibility: ['Undergraduate or postgraduate students passionate about modern Generative AI systems'],
    duration: '1–3 Months',
    workMode: 'Remote',
    location: 'Tamil Nadu / Remote',
    stipend: 'Paid (₹1,299) & Unpaid (Free) tracks available',
    responsibilities: [
      'Design, test, and optimize system prompts for production AI applications and chatbots',
      'Build RAG pipelines, manage vector contexts, and benchmark response accuracies',
      'Develop guardrails, evaluate hallucination mitigations, and automate prompt chains',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Cutting-edge Prompt Engineering internship covering LLM orchestration and agentic workflows. Paid (₹1,299) and Free Unpaid options.',
    isDemo: false,
    createdAt: '2026-02-02T09:00:00Z',
    updatedAt: '2026-02-02T09:00:00Z',
  },
  {
    id: 'INT-APP-003',
    title: 'App Development Internship',
    division: 'ZIMO Networks',
    categoryType: 'internship',
    paidFee: 1299,
    unpaidAvailable: true,
    requiredSkills: ['React Native / Flutter', 'Mobile UI', 'State Management', 'Android / iOS APIs', 'REST APIs'],
    eligibility: ['Students or freshers interested in cross-platform mobile software development'],
    duration: '1–3 Months',
    workMode: 'Hybrid',
    location: 'Tamil Nadu / Remote',
    stipend: 'Paid (₹1,299) & Unpaid (Free) tracks available',
    responsibilities: [
      'Develop cross-platform mobile applications for Android and iOS operating systems',
      'Integrate native device APIs (camera, geolocation, biometric auth, storage)',
      'Optimize mobile UI rendering, state synchronization, and background offline caching',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Practical cross-platform mobile application development internship. Available in Paid Mentored (₹1,299) and Unpaid (Free) tracks.',
    isDemo: false,
    createdAt: '2026-02-03T09:00:00Z',
    updatedAt: '2026-02-03T09:00:00Z',
  },
  {
    id: 'INT-DM-004',
    title: 'Digital Marketing Internship',
    division: 'ZIMO Groups Corporate',
    categoryType: 'internship',
    paidFee: 1299,
    unpaidAvailable: true,
    requiredSkills: ['Search Engine Optimization (SEO)', 'Social Media Strategy', 'Content Creation', 'Google Analytics', 'Lead Generation'],
    eligibility: ['Students of Marketing, Business Administration, Media, or Engineering with digital marketing passion'],
    duration: '1–3 Months',
    workMode: 'Remote',
    location: 'Tamil Nadu / Remote',
    stipend: 'Paid (₹1,299) & Unpaid (Free) tracks available',
    responsibilities: [
      'Execute on-page and technical SEO keyword research to boost regional search rankings',
      'Create and schedule high-impact social media campaigns across major networks',
      'Analyze traffic metrics, audience acquisition funnels, and conversion performance',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Hands-on performance marketing and brand growth internship. Choose between Paid Mentored (₹1,299) or Unpaid (Free) track.',
    isDemo: false,
    createdAt: '2026-02-04T09:00:00Z',
    updatedAt: '2026-02-04T09:00:00Z',
  },

  // --- USER CONFIRMED COURSE CERTIFICATION TRACKS (ALL COURSES ₹899) ---
  {
    id: 'CRS-PY-101',
    title: 'Python Certification Course',
    division: 'ZIMO Networks',
    categoryType: 'course',
    paidFee: 899,
    unpaidAvailable: false,
    requiredSkills: ['Python Basics', 'Control Flow', 'Data Structures', 'OOP', 'File Operations', 'Libraries'],
    eligibility: ['Open for all students and beginners — No prior coding experience required'],
    duration: '4 Weeks (Self-Paced + Live Q&A)',
    workMode: 'Remote',
    location: 'Online Course',
    stipend: 'Course Fee: ₹899 (Includes verified certificate & project evaluation)',
    responsibilities: [
      'Master Python syntax, built-in collections, functions, and modular programming',
      'Understand object-oriented programming concepts and error handling techniques',
      'Build automated scripting tools and practical terminal applications',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Beginner to advanced Python programming course with practical assignments and verified completion certificate for only ₹899.',
    isDemo: false,
    createdAt: '2026-02-05T09:00:00Z',
    updatedAt: '2026-02-05T09:00:00Z',
  },
  {
    id: 'CRS-WD-102',
    title: 'Web Development (Python, Java, Javascript)',
    division: 'ZIMO Networks',
    categoryType: 'course',
    paidFee: 899,
    unpaidAvailable: false,
    requiredSkills: ['HTML5 & CSS3', 'Modern JavaScript (ES6+)', 'Python Web (Django/Flask)', 'Java Fundamentals', 'REST APIs'],
    eligibility: ['Open to all students and aspiring web developers wanting multi-stack exposure'],
    duration: '6 Weeks (Self-Paced + Mentorship)',
    workMode: 'Remote',
    location: 'Online Course',
    stipend: 'Course Fee: ₹899 (Includes verified certificate & project evaluation)',
    responsibilities: [
      'Design clean, accessible web interfaces using semantic HTML5, CSS3, and JavaScript',
      'Explore server-side backend programming with Python and Java architectures',
      'Build dynamic, data-driven web applications with database connectivity',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Comprehensive full-stack web development course spanning Python, Java, and JavaScript environments for only ₹899.',
    isDemo: false,
    createdAt: '2026-02-06T09:00:00Z',
    updatedAt: '2026-02-06T09:00:00Z',
  },
  {
    id: 'CRS-PE-103',
    title: 'Prompt Engineering Certification Course',
    division: 'ZIMO Networks',
    categoryType: 'course',
    paidFee: 899,
    unpaidAvailable: false,
    requiredSkills: ['LLM Basics', 'Zero/Few-Shot Prompting', 'Chain-of-Thought', 'Structured Output', 'AI Productivity Tools'],
    eligibility: ['Open to all students, professionals, and tech enthusiasts'],
    duration: '4 Weeks (Self-Paced)',
    workMode: 'Remote',
    location: 'Online Course',
    stipend: 'Course Fee: ₹899 (Includes verified certificate & project evaluation)',
    responsibilities: [
      'Learn production prompt engineering frameworks to reliably guide LLMs',
      'Master prompt evaluation, few-shot prompting, and hallucination reduction',
      'Integrate AI productivity workflows into daily development and business operations',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Master the high-demand skill of Prompt Engineering and Generative AI interaction with hands-on practice for only ₹899.',
    isDemo: false,
    createdAt: '2026-02-07T09:00:00Z',
    updatedAt: '2026-02-07T09:00:00Z',
  },
  {
    id: 'CRS-ML-104',
    title: 'Machine Learning Certification Course',
    division: 'ZIMO Networks',
    categoryType: 'course',
    paidFee: 899,
    unpaidAvailable: false,
    requiredSkills: ['Python for ML', 'Supervised Learning', 'Unsupervised Learning', 'Scikit-Learn', 'Model Evaluation'],
    eligibility: ['College students with basic Python knowledge interested in Machine Learning'],
    duration: '6 Weeks (Self-Paced)',
    workMode: 'Remote',
    location: 'Online Course',
    stipend: 'Course Fee: ₹899 (Includes verified certificate & project evaluation)',
    responsibilities: [
      'Implement linear regression, decision trees, random forests, and k-means algorithms',
      'Perform data feature scaling, categorical encoding, and training/test splits',
      'Evaluate model precision, recall, confusion matrix, and accuracy metrics',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Applied Machine Learning course with practical coding exercises and completion certificate for only ₹899.',
    isDemo: false,
    createdAt: '2026-02-08T09:00:00Z',
    updatedAt: '2026-02-08T09:00:00Z',
  },
  {
    id: 'CRS-DS-105',
    title: 'Data Science Certification Course',
    division: 'ZIMO Networks',
    categoryType: 'course',
    paidFee: 899,
    unpaidAvailable: false,
    requiredSkills: ['Pandas', 'NumPy', 'Data Cleaning', 'Matplotlib / Seaborn', 'Exploratory Data Analysis (EDA)'],
    eligibility: ['Open to students interested in data analysis, visualization, and business intelligence'],
    duration: '6 Weeks (Self-Paced)',
    workMode: 'Remote',
    location: 'Online Course',
    stipend: 'Course Fee: ₹899 (Includes verified certificate & project evaluation)',
    responsibilities: [
      'Load, filter, transform, and aggregate complex datasets using Pandas and NumPy',
      'Create high-clarity data visualizations, heatmaps, and statistical distribution plots',
      'Synthesize raw business data into actionable analytics reports',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Complete Data Science and analytics course covering data manipulation and visualization for only ₹899.',
    isDemo: false,
    createdAt: '2026-02-09T09:00:00Z',
    updatedAt: '2026-02-09T09:00:00Z',
  },
  {
    id: 'CRS-NW-106',
    title: 'Networking Certification Course',
    division: 'ZIMO Networks',
    categoryType: 'course',
    paidFee: 899,
    unpaidAvailable: false,
    requiredSkills: ['OSI Model', 'TCP/IP Protocol', 'IP Addressing & Subnetting', 'Routing & Switching', 'Network Security'],
    eligibility: ['Students of Computer Science, IT, ECE, EEE, BCA, or networking enthusiasts'],
    duration: '4 Weeks (Self-Paced)',
    workMode: 'Remote',
    location: 'Online Course',
    stipend: 'Course Fee: ₹899 (Includes verified certificate & project evaluation)',
    responsibilities: [
      'Analyze network communication layers across physical, transport, and application stages',
      'Master IPv4/IPv6 addressing schemes, CIDR subnetting, and gateway routing concepts',
      'Understand firewall policies, DNS, DHCP, and enterprise network defense basics',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Foundational to intermediate Computer Networking course covering infrastructure and protocols for only ₹899.',
    isDemo: false,
    createdAt: '2026-02-10T09:00:00Z',
    updatedAt: '2026-02-10T09:00:00Z',
  },
  {
    id: 'CRS-DO-107',
    title: 'DevOps Certification Course',
    division: 'ZIMO Networks',
    categoryType: 'course',
    paidFee: 899,
    unpaidAvailable: false,
    requiredSkills: ['Git & GitHub', 'Docker Containerization', 'CI/CD Pipelines', 'Linux Basics', 'Cloud Deployment'],
    eligibility: ['Students and developers looking to master modern DevOps automation'],
    duration: '5 Weeks (Self-Paced)',
    workMode: 'Remote',
    location: 'Online Course',
    stipend: 'Course Fee: ₹899 (Includes verified certificate & project evaluation)',
    responsibilities: [
      'Master Git version control, branching models, and continuous integration workflows',
      'Containerize full-stack applications using multi-stage Dockerfiles',
      'Build automated GitHub Actions CI/CD pipelines and configure deployment environments',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Practical DevOps and Cloud Deployment course covering Git, Docker, and CI/CD automation for only ₹899.',
    isDemo: false,
    createdAt: '2026-02-11T09:00:00Z',
    updatedAt: '2026-02-11T09:00:00Z',
  },

  // --- PRESERVED FOR HISTORICAL TESTS ---
  {
    id: 'DEMO-INT-001',
    title: 'Real Estate Land Survey & Research Intern',
    division: 'ZIMO Estate',
    categoryType: 'internship',
    paidFee: 1299,
    unpaidAvailable: true,
    requiredSkills: ['DTCP Guidelines', 'Patta Verification', 'Field Survey', 'Tamil & English Fluency'],
    eligibility: [
      'Enrolled in or recent graduate of Civil Engineering, B.Com, BBA, or related fields',
      'Valid two-wheeler driving license for field visits in Panruti and Cuddalore',
    ],
    duration: '3 Months',
    workMode: 'On-site',
    location: 'Panruti, Tamil Nadu',
    stipend: 'Paid (₹1,299) & Unpaid (Free) tracks available [Owner to Confirm]',
    responsibilities: [
      'Assist senior surveyors in measuring physical boundaries and road frontage in Panruti',
      'Digitize local revenue extracts, Patta registers, and municipal layout approvals',
      'Compile historical guideline valuation datasets for corporate pricing benchmarks',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      '3-month field research internship focused on verified land documentation and boundary validation in Panruti and Cuddalore.',
    isDemo: true,
    createdAt: '2026-02-15T09:00:00Z',
    updatedAt: '2026-02-15T09:00:00Z',
  },
  {
    id: 'DEMO-INT-002',
    title: 'Full-Stack Web Systems & Cloud Intern',
    division: 'ZIMO Networks',
    categoryType: 'internship',
    paidFee: 1299,
    unpaidAvailable: true,
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'REST APIs', 'Tailwind CSS'],
    eligibility: [
      'Students in B.E. / B.Tech / MCA in Computer Science, IT, or related fields',
      'Portfolio or GitHub repositories demonstrating clean web application projects',
    ],
    duration: '6 Months',
    workMode: 'Hybrid',
    location: 'Viluppuram, Tamil Nadu',
    stipend: 'Paid (₹1,299) & Unpaid (Free) tracks available [Owner to Confirm]',
    responsibilities: [
      'Build responsive, accessible corporate UI components using React, Vite, and Tailwind',
      'Assist with Express API development, rate limiting, and Zod data validation',
      'Perform automated cross-browser testing across mobile and desktop viewports',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      '6-month software engineering internship building resilient web portals and API microservices for ZIMO Networks.',
    isDemo: true,
    createdAt: '2026-02-18T10:00:00Z',
    updatedAt: '2026-02-18T10:00:00Z',
  },
  {
    id: 'DEMO-INT-003',
    title: 'Network Systems & Structured Cabling Intern',
    division: 'ZIMO Networks',
    categoryType: 'internship',
    paidFee: 1299,
    unpaidAvailable: true,
    requiredSkills: ['Structured Cabling', 'LAN Infrastructure', 'Routing Protocols', 'Network Diagnostics'],
    eligibility: [
      'Diploma or Degree in ECE, EEE, CS, IT, or Telecommunications Engineering',
      'Keen interest in enterprise networking infrastructure and system setups',
    ],
    duration: '3 Months',
    workMode: 'On-site',
    location: 'Cuddalore, Tamil Nadu',
    stipend: 'Paid (₹1,299) & Unpaid (Free) tracks available [Owner to Confirm]',
    responsibilities: [
      'Assist network engineers with structured cabling rack dressing and patch termination',
      'Run diagnostic test sequences for bandwidth verification and latency monitoring',
      'Maintain asset registers and installation logs for client sites in Cuddalore',
    ],
    deadline: '2026-12-31',
    status: 'available',
    summary:
      'Practical 3-month networking internship supporting enterprise physical cabling and LAN deployments in Cuddalore.',
    isDemo: true,
    createdAt: '2026-02-20T11:00:00Z',
    updatedAt: '2026-02-20T11:00:00Z',
  },
  // Test Case: EXPIRED DEADLINE - Must be rejected from public listing & applications
  {
    id: 'TEST-INT-EXPIRED-004',
    title: 'Expired Research Intern Role',
    division: 'ZIMO Groups Corporate',
    requiredSkills: ['Data Collation'],
    eligibility: ['Undergraduate students'],
    duration: '2 Months',
    workMode: 'On-site',
    location: 'Viluppuram, Tamil Nadu',
    stipend: '[Stipend to Confirm]',
    responsibilities: ['Legacy research archive'],
    deadline: '2025-01-01', // EXPIRED!
    status: 'available',
    summary: 'Expired internship to verify automatic expiration filtering.',
    isDemo: false,
    createdAt: '2024-11-01T08:00:00Z',
    updatedAt: '2024-11-01T08:00:00Z',
  },
  // Test Case: CLOSED STATUS - Must be rejected from public listing & applications
  {
    id: 'TEST-INT-CLOSED-005',
    title: 'Closed Operations Intern Role',
    division: 'ZIMO Estate',
    requiredSkills: ['Administrative Operations'],
    eligibility: ['Diploma holders'],
    duration: '3 Months',
    workMode: 'On-site',
    location: 'Viluppuram, Tamil Nadu',
    stipend: '[Stipend to Confirm]',
    responsibilities: ['Closed administrative support'],
    deadline: '2026-12-31',
    status: 'closed', // CLOSED!
    summary: 'Closed internship to verify status filtering and application rejection.',
    isDemo: false,
    createdAt: '2026-01-15T09:00:00Z',
    updatedAt: '2026-01-15T09:00:00Z',
  },
];

class InternshipStore {
  private internships: InternshipListing[] = [...SERVER_DEMO_INTERNSHIPS];
  private applications: InternshipApplicationRecord[] = [];

  public reset(): void {
    this.internships = [...SERVER_DEMO_INTERNSHIPS];
    this.applications = [];
  }

  public getInternships(params: {
    search?: string;
    division?: string;
    workMode?: string;
    location?: string;
    categoryType?: string;
    includeDemo?: boolean;
  } = {}): InternshipListing[] {
    const today = new Date().toISOString().split('T')[0];
    let filtered = this.internships.filter(
      (item) => item.status === 'available' && item.deadline >= today
    );

    const includeDemo = params.includeDemo !== false && process.env.ENABLE_DEMO_DATA !== 'false';
    if (!includeDemo) {
      filtered = filtered.filter((item) => !item.isDemo);
    }

    if (params.categoryType && params.categoryType !== 'All') {
      const cat = params.categoryType.toLowerCase();
      filtered = filtered.filter((item) => (item.categoryType || 'internship').toLowerCase() === cat);
    }

    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.requiredSkills.some((s) => s.toLowerCase().includes(q)) ||
          item.id.toLowerCase().includes(q)
      );
    }

    if (params.division && params.division !== 'All') {
      const div = params.division.toLowerCase();
      filtered = filtered.filter((item) => item.division.toLowerCase() === div);
    }

    if (params.workMode && params.workMode !== 'All') {
      const mode = params.workMode.toLowerCase();
      filtered = filtered.filter((item) => item.workMode.toLowerCase() === mode);
    }

    if (params.location && params.location !== 'All') {
      const loc = params.location.toLowerCase();
      filtered = filtered.filter((item) => item.location.toLowerCase().includes(loc));
    }

    return filtered;
  }

  public getInternshipById(id: string): InternshipListing | undefined {
    return this.internships.find((item) => item.id.toLowerCase() === id.toLowerCase());
  }

  public isDuplicate(email: string, internshipId: string): boolean {
    const cleanEmail = email.trim().toLowerCase();
    const cleanId = internshipId.trim().toLowerCase();
    return this.applications.some(
      (app) => app.email.toLowerCase() === cleanEmail && app.internshipId.toLowerCase() === cleanId
    );
  }

  public saveApplication(record: InternshipApplicationRecord): InternshipApplicationRecord {
    this.applications.push(record);
    return record;
  }

  public getApplicationById(id: string): InternshipApplicationRecord | undefined {
    return this.applications.find((app) => app.id.toLowerCase() === id.toLowerCase());
  }

  public updateApplicationStatus(
    id: string,
    newStatus: InternshipApplicationStatus,
    changedBy = 'HR Talent Acquisition',
    note?: string
  ): InternshipApplicationRecord | undefined {
    const app = this.getApplicationById(id);
    if (!app) return undefined;

    app.status = newStatus;
    app.statusHistory.push({
      status: newStatus,
      changedAt: new Date().toISOString(),
      changedBy,
      note: note || `Status updated to ${newStatus}`,
    });

    return app;
  }

  public getAllApplications(): InternshipApplicationRecord[] {
    return [...this.applications];
  }

  public getAllInternshipsForAdmin(): InternshipListing[] {
    return [...this.internships];
  }

  public createInternship(
    data: Omit<InternshipListing, 'id' | 'createdAt' | 'updatedAt'>
  ): InternshipListing {
    const id = `INT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
    const now = new Date().toISOString();
    const newInternship: InternshipListing = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.internships.unshift(newInternship);
    return newInternship;
  }

  public updateInternship(
    id: string,
    updates: Partial<InternshipListing>
  ): InternshipListing | undefined {
    const index = this.internships.findIndex((i) => i.id.toLowerCase() === id.toLowerCase());
    if (index === -1) return undefined;
    const existing = this.internships[index];
    const updated: InternshipListing = {
      ...existing,
      ...updates,
      id: existing.id, // Preserve immutable ID
      updatedAt: new Date().toISOString(),
    };
    this.internships[index] = updated;
    return updated;
  }

  public updateInternshipStatus(
    id: string,
    status: InternshipAvailabilityStatus
  ): InternshipListing | undefined {
    return this.updateInternship(id, { status });
  }

  public addNote(applicationId: string, note: HRRecruitmentNote): boolean {
    const app = this.getApplicationById(applicationId);
    if (!app) return false;
    app.notes = app.notes || [];
    app.notes.push(note);
    return true;
  }

  public clearApplications(): void {
    this.applications = [];
  }
}

export const internshipStore = new InternshipStore();

