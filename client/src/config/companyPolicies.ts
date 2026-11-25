export interface CompanyPolicy {
  id: number;
  title: string;
  category: 'Communication' | 'Governance & Conduct' | 'HR & People' | 'IT & Security' | 'Operations & Quality';
  purpose: string;
  procedures: string[];
  dos: string[];
  donts: string[];
}

export const COMPANY_POLICY_METADATA = {
  companyName: 'Zimo Pvt. Ltd.',
  documentTitle: 'Company Policy Document',
  version: '1.0',
  effectiveDate: '27 OCT 2026',
  policyOwner: 'Founder, CO-Founder',
  approvedBy: 'Founder and CO-Founder',
};

export const COMPANY_POLICIES: CompanyPolicy[] = [
  {
    id: 1,
    title: 'Official Communication Policy',
    category: 'Communication',
    purpose: 'Ensure all company communications are authorized, professional, traceable, and documented.',
    procedures: [
      'All official communication must occur through approved platforms.',
      'Director approval is required for company-wide announcements.',
      'Formal communications must be documented and archived.',
    ],
    dos: [
      'Use professional language.',
      'Maintain communication records.',
      'Follow approval workflows.',
    ],
    donts: [
      'Spread rumors.',
      'Use unauthorized channels.',
      'Share confidential information.',
    ],
  },
  {
    id: 2,
    title: 'Verbal Communication Policy',
    category: 'Communication',
    purpose: 'Promote respectful, clear, and professional spoken interaction across the organization.',
    procedures: [
      'Verbal instructions that affect work or commitments must be confirmed in writing.',
      'Discussions with clients or external parties must reflect approved company positions.',
      'Conflicts or misunderstandings must be escalated to the line manager.',
    ],
    dos: [
      'Speak courteously and listen actively.',
      'Confirm key verbal agreements in writing.',
      'Maintain a professional tone in all settings.',
    ],
    donts: [
      'Use offensive, abusive, or discriminatory language.',
      'Make verbal commitments without authority.',
      'Discuss confidential matters in public areas.',
    ],
  },
  {
    id: 3,
    title: 'Voting & Decision-Making Policy',
    category: 'Governance & Conduct',
    purpose: 'Ensure company decisions are fair, transparent, and made through proper authority.',
    procedures: [
      'Decisions must follow the approved authority matrix.',
      'Votes require a defined quorum and a recorded outcome.',
      'Decisions and their rationale must be documented and shared with affected parties.',
    ],
    dos: [
      'Present facts and balanced options before a decision.',
      'Respect the outcome of a valid vote.',
      'Declare any conflict of interest before voting.',
    ],
    donts: [
      'Pressure or influence others improperly.',
      'Bypass the approval process.',
      'Reverse decisions without proper authorization.',
    ],
  },
  {
    id: 4,
    title: 'Presentation & Proposal Policy',
    category: 'Communication',
    purpose: 'Maintain consistent, accurate, and professional presentations and proposals.',
    procedures: [
      'Use approved company templates and branding.',
      'Proposals must be reviewed by the department head before submission.',
      'Final versions must be archived with the approval record.',
    ],
    dos: [
      'Verify all data, figures, and sources.',
      'State objectives, scope, costs, and timelines clearly.',
      'Rehearse and prepare for questions.',
    ],
    donts: [
      'Submit unreviewed or incomplete material.',
      'Include inaccurate or misleading claims.',
      'Reuse client-specific content without permission.',
    ],
  },
  {
    id: 5,
    title: 'Attendance & Participation Policy',
    category: 'HR & People',
    purpose: 'Ensure active, punctual involvement in meetings, training, and company activities.',
    procedures: [
      'Attendance is mandatory for scheduled meetings unless excused in advance.',
      'Absences must be reported to the organizer or manager before the event.',
      'Attendance records are maintained for all formal sessions.',
    ],
    dos: [
      'Arrive on time and prepared.',
      'Contribute constructively to discussions.',
      'Follow up on assigned action items.',
    ],
    donts: [
      'Skip sessions without notice.',
      'Engage in unrelated activities during sessions.',
      'Interrupt or dominate discussions.',
    ],
  },
  {
    id: 6,
    title: 'HR Evolution Test Policy',
    category: 'HR & People',
    purpose: 'Evaluate employee skills, competencies, and growth through fair and structured assessments.',
    procedures: [
      'HR schedules and communicates all assessments in advance.',
      'Tests follow standardized criteria applied equally to all participants.',
      'Results are confidential and used for development and planning.',
    ],
    dos: [
      'Complete assessments honestly and on time.',
      'Use results to build development plans.',
      'Raise concerns about the process with HR.',
    ],
    donts: [
      'Cheat, share answers, or impersonate others.',
      'Disclose test content or results to unauthorized persons.',
      'Use results to discriminate unfairly.',
    ],
  },
  {
    id: 7,
    title: 'Official Communication Platform Policy',
    category: 'Communication',
    purpose: 'Define the approved tools used for business communication and protect company information.',
    procedures: [
      'IT maintains the list of approved platforms and access rights.',
      'Accounts must be secured with company credentials and multi-factor authentication.',
      'Business records created on these platforms remain company property.',
    ],
    dos: [
      'Use only approved platforms for work matters.',
      'Keep accounts and channels organized and current.',
      'Report platform issues or suspicious activity to IT.',
    ],
    donts: [
      'Conduct business on personal messaging apps.',
      'Share account credentials.',
      'Install unapproved communication tools.',
    ],
  },
  {
    id: 8,
    title: 'Workplace Discipline Policy',
    category: 'Governance & Conduct',
    purpose: 'Uphold standards of conduct and apply corrective action fairly and consistently.',
    procedures: [
      'Violations are investigated before any action is taken.',
      'Disciplinary steps are progressive: verbal warning, written warning, suspension, termination.',
      'Employees have the right to respond and appeal.',
    ],
    dos: [
      'Follow company rules and instructions.',
      'Report misconduct in good faith.',
      'Cooperate fully with investigations.',
    ],
    donts: [
      'Harass, bully, or discriminate.',
      'Retaliate against those who report violations.',
      'Falsify records or information.',
    ],
  },
  {
    id: 9,
    title: 'Time & Attendance Policy',
    category: 'HR & People',
    purpose: 'Ensure accurate tracking of working hours, punctuality, and leave.',
    procedures: [
      'Employees record attendance using the approved system.',
      'Leave and late arrivals require prior approval or prompt notification.',
      'Managers review attendance records regularly.',
    ],
    dos: [
      'Arrive and depart at scheduled times.',
      'Submit leave requests in advance.',
      'Record time accurately.',
    ],
    donts: [
      'Clock in or out for another employee.',
      'Leave work without informing a supervisor.',
      'Misuse leave entitlements.',
    ],
  },
  {
    id: 10,
    title: 'Dress Code & Appearance Policy',
    category: 'HR & People',
    purpose: 'Maintain a professional, safe, and respectful workplace image.',
    procedures: [
      'Attire must match the role, workplace, and client-facing requirements.',
      'Specific rules apply to safety-sensitive and client-visit areas.',
      'Managers address concerns privately and respectfully.',
    ],
    dos: [
      'Dress neatly and appropriately.',
      'Maintain personal hygiene.',
      'Wear required safety or identification items.',
    ],
    donts: [
      'Wear offensive, revealing, or inappropriate clothing.',
      'Display unauthorized logos or slogans.',
      'Ignore role-specific uniform requirements.',
    ],
  },
  {
    id: 11,
    title: 'Human Resources Policy',
    category: 'HR & People',
    purpose: 'Provide consistent, lawful, and fair management of employment and employee relations.',
    procedures: [
      'HR maintains employee records, contracts, and policy documentation.',
      'Grievances are submitted to HR and resolved within defined timelines.',
      'Policy changes are communicated and acknowledged by employees.',
    ],
    dos: [
      'Keep personal and contact details up to date.',
      'Raise concerns through proper HR channels.',
      'Treat all colleagues with fairness and respect.',
    ],
    donts: [
      'Misrepresent information to HR.',
      'Disclose other employees\' personal data.',
      'Take action in HR matters outside of authority.',
    ],
  },
  {
    id: 12,
    title: 'Cybersecurity Policy',
    category: 'IT & Security',
    purpose: 'Protect company systems, networks, and data from unauthorized access and cyber threats.',
    procedures: [
      'Use strong passwords and multi-factor authentication.',
      'Report suspected incidents to IT Security immediately.',
      'Complete mandatory security awareness training.',
    ],
    dos: [
      'Keep devices and software updated.',
      'Lock screens when away from workstations.',
      'Verify suspicious emails and links before acting.',
    ],
    donts: [
      'Share passwords or access tokens.',
      'Connect unapproved devices to company networks.',
      'Disable security controls.',
    ],
  },
  {
    id: 13,
    title: 'Data Protection & Confidentiality Policy',
    category: 'IT & Security',
    purpose: 'Safeguard personal, client, and company information in line with legal and contractual obligations.',
    procedures: [
      'Classify data and restrict access on a need-to-know basis.',
      'Report data breaches or losses immediately.',
      'Confidentiality obligations continue after employment ends.',
    ],
    dos: [
      'Handle data only for authorized purposes.',
      'Store and transmit information securely.',
      'Dispose of data using approved methods.',
    ],
    donts: [
      'Share confidential information externally without approval.',
      'Copy data to personal devices or accounts.',
      'Discuss sensitive matters in public places.',
    ],
  },
  {
    id: 14,
    title: 'Information Technology Usage Policy',
    category: 'IT & Security',
    purpose: 'Ensure company IT resources are used responsibly, securely, and for business purposes.',
    procedures: [
      'IT assigns and manages all computing equipment, software, and accounts.',
      'Usage may be monitored in accordance with law and company policy.',
      'Software installation requires IT approval.',
    ],
    dos: [
      'Use IT resources for legitimate business work.',
      'Report faults and losses promptly.',
      'Return equipment on request or at exit.',
    ],
    donts: [
      'Install pirated or unlicensed software.',
      'Access inappropriate or illegal content.',
      'Use company resources for personal profit.',
    ],
  },
  {
    id: 15,
    title: 'Meeting Management Policy',
    category: 'Operations & Quality',
    purpose: 'Make meetings purposeful, efficient, and well documented.',
    procedures: [
      'Organizers circulate an agenda and invitation in advance.',
      'Minutes with decisions and action items are shared within an agreed timeframe.',
      'Meetings start and end on schedule.',
    ],
    dos: [
      'Invite only relevant participants.',
      'Stay on topic and within time.',
      'Assign owners and deadlines to actions.',
    ],
    donts: [
      'Hold meetings without a clear purpose.',
      'Use devices for unrelated tasks during meetings.',
      'Record meetings without consent.',
    ],
  },
  {
    id: 16,
    title: 'Social Media Policy',
    category: 'Communication',
    purpose: 'Protect the company\'s reputation and ensure responsible use of social media.',
    procedures: [
      'Only authorized personnel may post on behalf of the company.',
      'Personal accounts must make clear that views are the individual\'s own.',
      'Policy breaches on social media are reported to HR and Communications.',
    ],
    dos: [
      'Be respectful and truthful online.',
      'Protect confidential and client information.',
      'Report harmful or misleading content about the company.',
    ],
    donts: [
      'Speak on behalf of the company without authorization.',
      'Post defamatory, discriminatory, or confidential content.',
      'Use company branding without approval.',
    ],
  },
  {
    id: 17,
    title: 'Company Property Policy',
    category: 'Operations & Quality',
    purpose: 'Ensure company assets are used appropriately, protected, and accounted for.',
    procedures: [
      'Assets are recorded and assigned to specific employees.',
      'Loss, theft, or damage must be reported immediately.',
      'All property must be returned upon request or termination.',
    ],
    dos: [
      'Use property for business purposes.',
      'Take reasonable care of assigned items.',
      'Keep equipment secure.',
    ],
    donts: [
      'Remove property from premises without approval.',
      'Lend or sell company assets.',
      'Use property for personal gain.',
    ],
  },
  {
    id: 18,
    title: 'Performance Management Policy',
    category: 'HR & People',
    purpose: 'Align individual performance with company goals through clear expectations, feedback, and recognition.',
    procedures: [
      'Objectives are set and documented at the start of each review cycle.',
      'Managers conduct regular check-ins and formal reviews.',
      'Improvement plans are issued where performance falls short.',
    ],
    dos: [
      'Set clear, measurable goals.',
      'Give and receive feedback constructively.',
      'Document achievements and development needs.',
    ],
    donts: [
      'Base evaluations on bias or personal preference.',
      'Withhold feedback until the formal review.',
      'Ignore performance concerns.',
    ],
  },
  {
    id: 19,
    title: 'Training & Development Policy',
    category: 'HR & People',
    purpose: 'Build employee skills and capabilities to support individual growth and business needs.',
    procedures: [
      'Training needs are identified through reviews and business planning.',
      'Training requests require manager and HR approval.',
      'Completion records are maintained for all programs.',
    ],
    dos: [
      'Participate actively in assigned training.',
      'Apply new skills at work.',
      'Share relevant knowledge with the team.',
    ],
    donts: [
      'Miss mandatory training without approval.',
      'Misuse training budgets or time.',
      'Disclose proprietary training material externally.',
    ],
  },
  {
    id: 20,
    title: 'Workplace Health & Safety Policy',
    category: 'HR & People',
    purpose: 'Provide a safe and healthy working environment and prevent accidents and occupational illness.',
    procedures: [
      'Hazards, incidents, and near-misses must be reported immediately.',
      'Regular safety inspections and emergency drills are conducted.',
      'First-aid and emergency contacts are clearly displayed.',
    ],
    dos: [
      'Follow safety instructions and signage.',
      'Use required protective equipment.',
      'Know evacuation routes and procedures.',
    ],
    donts: [
      'Ignore or conceal hazards.',
      'Tamper with safety equipment.',
      'Work under the influence of alcohol or drugs.',
    ],
  },
  {
    id: 21,
    title: 'Visitor Access & Security Policy',
    category: 'Operations & Quality',
    purpose: 'Control premises access and protect people, assets, and information from unauthorized entry.',
    procedures: [
      'All visitors must register at reception and wear a visitor badge.',
      'Hosts are responsible for escorting visitors at all times.',
      'Visitor logs are retained for security review.',
    ],
    dos: [
      'Pre-register expected visitors.',
      'Challenge unidentified persons politely.',
      'Return badges at departure.',
    ],
    donts: [
      'Leave visitors unattended.',
      'Allow tailgating through secured doors.',
      'Show visitors confidential material or restricted areas.',
    ],
  },
  {
    id: 22,
    title: 'Leadership & Management Conduct Policy',
    category: 'Governance & Conduct',
    purpose: 'Set expectations for ethical, fair, and accountable leadership.',
    procedures: [
      'Leaders must model company values and follow all policies.',
      'Decisions affecting staff must be fair, documented, and consistent.',
      'Concerns about leadership conduct can be escalated to HR or Compliance.',
    ],
    dos: [
      'Lead by example with integrity.',
      'Recognize and develop team members.',
      'Maintain open and respectful communication.',
    ],
    donts: [
      'Abuse authority or show favoritism.',
      'Retaliate against employees who raise concerns.',
      'Discuss staff matters with unauthorized persons.',
    ],
  },
  {
    id: 23,
    title: 'Employee Code of Ethics',
    category: 'Governance & Conduct',
    purpose: 'Establish the ethical principles guiding employee behavior and business decisions.',
    procedures: [
      'All employees acknowledge the Code in writing upon joining and annually.',
      'Ethical concerns may be reported through approved channels, including anonymously.',
      'Violations are investigated and addressed under the Discipline Policy.',
    ],
    dos: [
      'Act with honesty, integrity, and fairness.',
      'Comply with laws and company policies.',
      'Report suspected unethical behavior.',
    ],
    donts: [
      'Misrepresent facts or falsify records.',
      'Accept improper gifts or favors.',
      'Use company position for personal benefit.',
    ],
  },
  {
    id: 24,
    title: 'Remote Work Policy',
    category: 'Operations & Quality',
    purpose: 'Enable productive, secure, and accountable work outside the office.',
    procedures: [
      'Remote work requires manager approval and a defined schedule.',
      'Employees must be reachable during agreed working hours.',
      'Company data must be accessed only through secure, approved connections.',
    ],
    dos: [
      'Maintain a safe, private workspace.',
      'Join meetings and respond to messages promptly.',
      'Report security incidents or equipment issues immediately.',
    ],
    donts: [
      'Use public Wi-Fi for sensitive work without a VPN.',
      'Allow others to access company devices or data.',
      'Neglect deliverables or availability.',
    ],
  },
  {
    id: 25,
    title: 'Artificial Intelligence Usage Policy',
    category: 'IT & Security',
    purpose: 'Promote responsible, ethical, and secure use of AI tools in company work.',
    procedures: [
      'Only company-approved AI tools may be used for business tasks.',
      'AI-generated output must be reviewed by a qualified person before use.',
      'Use of AI in client deliverables must follow contractual and legal requirements.',
    ],
    dos: [
      'Verify AI output for accuracy, bias, and copyright issues.',
      'Disclose AI use where required.',
      'Protect privacy when using AI tools.',
    ],
    donts: [
      'Enter confidential, client, or personal data into unapproved AI tools.',
      'Rely on AI output without human review.',
      'Use AI to deceive, impersonate, or discriminate.',
    ],
  },
  {
    id: 26,
    title: 'Client Relationship Management Policy',
    category: 'Operations & Quality',
    purpose: 'Build lasting client trust through professional, responsive, and transparent service.',
    procedures: [
      'Each client has a designated relationship owner.',
      'Client interactions and commitments are logged in the approved system.',
      'Complaints are acknowledged and resolved within defined timelines.',
    ],
    dos: [
      'Respond promptly and set realistic expectations.',
      'Protect client confidentiality.',
      'Seek client feedback regularly.',
    ],
    donts: [
      'Make unapproved promises or pricing commitments.',
      'Disparage clients or competitors.',
      'Share client information across unrelated accounts.',
    ],
  },
  {
    id: 27,
    title: 'Software Development Policy',
    category: 'IT & Security',
    purpose: 'Ensure software is built securely, consistently, and to high quality standards.',
    procedures: [
      'All code is managed in approved version control with peer review before merge.',
      'Development follows documented coding, testing, and security standards.',
      'Releases require testing sign-off and a rollback plan.',
    ],
    dos: [
      'Write clean, documented, and testable code.',
      'Scan dependencies and fix vulnerabilities promptly.',
      'Track changes and decisions in project records.',
    ],
    donts: [
      'Commit credentials or secrets to repositories.',
      'Deploy untested code to production.',
      'Use unlicensed or unvetted third-party components.',
    ],
  },
  {
    id: 28,
    title: 'Research & Innovation Policy',
    category: 'Operations & Quality',
    purpose: 'Encourage structured, ethical innovation that creates value for the company and its clients.',
    procedures: [
      'Research proposals are submitted with objectives, scope, and resources.',
      'Approved projects are tracked, and results are documented and shared.',
      'Ideas and outputs are assessed for intellectual property protection.',
    ],
    dos: [
      'Share ideas and learnings openly within the company.',
      'Follow ethical and legal research standards.',
      'Document methods and findings.',
    ],
    donts: [
      'Use confidential third-party material without permission.',
      'Pursue unapproved projects with company resources.',
      'Publish results without clearance.',
    ],
  },
  {
    id: 29,
    title: 'Recruitment & Hiring Policy',
    category: 'HR & People',
    purpose: 'Attract and select qualified candidates through fair, lawful, and transparent processes.',
    procedures: [
      'Positions are approved and defined with clear job descriptions.',
      'Candidates are assessed against consistent, job-related criteria.',
      'Background and reference checks are completed before offers are finalized.',
    ],
    dos: [
      'Provide equal opportunity to all applicants.',
      'Keep candidate information confidential.',
      'Document interview feedback and decisions.',
    ],
    donts: [
      'Discriminate on any protected characteristic.',
      'Hire or promise roles without authorization.',
      'Show favoritism toward relatives or acquaintances.',
    ],
  },
  {
    id: 30,
    title: 'Internship Management Policy',
    category: 'HR & People',
    purpose: 'Provide interns with meaningful learning experiences while protecting company interests.',
    procedures: [
      'Each intern has an assigned mentor and a defined learning plan.',
      'Interns sign confidentiality and conduct agreements before starting.',
      'Performance feedback is provided at the midpoint and at completion.',
    ],
    dos: [
      'Offer guidance, feedback, and relevant tasks.',
      'Treat interns with respect and professionalism.',
      'Issue completion certificates or references where earned.',
    ],
    donts: [
      'Assign interns to unsafe or unrelated work.',
      'Give interns access to restricted data without approval.',
      'Use interns to replace regular staff.',
    ],
  },
  {
    id: 31,
    title: 'Project Management Policy',
    category: 'Operations & Quality',
    purpose: 'Deliver projects on time, within budget, and to agreed quality through structured planning and control.',
    procedures: [
      'Every project has a charter, defined scope, owner, timeline, and budget.',
      'Progress, risks, and issues are reported at regular intervals.',
      'Scope changes require formal approval, and closure includes a lessons-learned review.',
    ],
    dos: [
      'Plan resources and milestones realistically.',
      'Escalate risks and delays early.',
      'Keep project documentation current.',
    ],
    donts: [
      'Begin work without approved scope.',
      'Make undocumented scope or budget changes.',
      'Conceal problems from stakeholders.',
    ],
  },
  {
    id: 32,
    title: 'Quality Assurance Policy',
    category: 'Operations & Quality',
    purpose: 'Ensure products and services consistently meet defined standards and client expectations.',
    procedures: [
      'Quality standards and checkpoints are defined for each deliverable.',
      'Defects are logged, analyzed for root cause, and corrected.',
      'Periodic audits verify compliance and drive improvement.',
    ],
    dos: [
      'Test and review work before delivery.',
      'Record and share quality findings.',
      'Contribute to continuous improvement.',
    ],
    donts: [
      'Bypass quality checks to meet deadlines.',
      'Hide or downplay defects.',
      'Release deliverables without sign-off.',
    ],
  },
  {
    id: 33,
    title: 'Customer Support Policy',
    category: 'Operations & Quality',
    purpose: 'Deliver timely, courteous, and effective support to customers.',
    procedures: [
      'Requests are logged, categorized, and prioritized in the support system.',
      'Response and resolution targets are defined and monitored.',
      'Unresolved or critical issues are escalated through a defined path.',
    ],
    dos: [
      'Respond with empathy and clarity.',
      'Follow up until the issue is resolved.',
      'Record solutions to build the knowledge base.',
    ],
    donts: [
      'Ignore or delay customer requests.',
      'Share customer data improperly.',
      'Blame customers or argue with them.',
    ],
  },
  {
    id: 34,
    title: 'Asset Protection Policy',
    category: 'Operations & Quality',
    purpose: 'Protect physical, financial, and digital assets from loss, theft, misuse, and damage.',
    procedures: [
      'Assets are inventoried, labeled, and reviewed periodically.',
      'Access to valuable assets is controlled and logged.',
      'Suspected theft or loss is reported and investigated immediately.',
    ],
    dos: [
      'Secure assets when not in use.',
      'Report vulnerabilities and incidents promptly.',
      'Cooperate with audits and inspections.',
    ],
    donts: [
      'Leave valuables unattended or unsecured.',
      'Disable or bypass protective measures.',
      'Misuse assets for personal benefit.',
    ],
  },
  {
    id: 35,
    title: 'Anti-Bribery & Anti-Corruption Policy',
    category: 'Governance & Conduct',
    purpose: 'Prohibit bribery and corruption and ensure integrity in all business dealings.',
    procedures: [
      'Gifts, hospitality, and donations above the defined limit require approval and recording.',
      'Third parties and agents are vetted before engagement.',
      'Suspected violations are reported to Compliance for investigation.',
    ],
    dos: [
      'Conduct business transparently and lawfully.',
      'Keep accurate financial records.',
      'Report any bribery offer or request.',
    ],
    donts: [
      'Offer, give, or accept bribes or kickbacks.',
      'Make facilitation payments.',
      'Use intermediaries to conceal improper payments.',
    ],
  },
  {
    id: 36,
    title: 'Environmental Responsibility Policy',
    category: 'Governance & Conduct',
    purpose: 'Minimize the company\'s environmental impact and promote sustainable practices.',
    procedures: [
      'Resource use, waste, and energy consumption are monitored and reduced.',
      'Recycling and responsible disposal programs are maintained.',
      'Sustainability goals are reviewed annually.',
    ],
    dos: [
      'Conserve energy, water, and paper.',
      'Recycle and dispose of waste correctly.',
      'Suggest greener practices.',
    ],
    donts: [
      'Waste resources or leave equipment running unnecessarily.',
      'Dispose of hazardous or electronic waste improperly.',
      'Ignore environmental regulations.',
    ],
  },
  {
    id: 37,
    title: 'Company Events Policy',
    category: 'Operations & Quality',
    purpose: 'Ensure company events are well planned, inclusive, safe, and aligned with company values.',
    procedures: [
      'Events require approved budgets, objectives, and organizers.',
      'Safety, accessibility, and risk arrangements are confirmed in advance.',
      'Post-event feedback and expenses are reviewed and documented.',
    ],
    dos: [
      'Behave professionally and respectfully at all events.',
      'Respect cultural and dietary needs.',
      'Follow venue and safety rules.',
    ],
    donts: [
      'Consume alcohol irresponsibly or use illegal substances.',
      'Exclude or pressure participants.',
      'Post event content that harms the company\'s image.',
    ],
  },
  {
    id: 38,
    title: 'Conflict of Interest Policy',
    category: 'Governance & Conduct',
    purpose: 'Ensure personal interests never improperly influence business judgment or decisions.',
    procedures: [
      'Employees disclose actual or potential conflicts in writing.',
      'Compliance reviews disclosures and determines mitigation measures.',
      'Conflicted individuals recuse themselves from related decisions.',
    ],
    dos: [
      'Disclose conflicts promptly.',
      'Seek guidance when uncertain.',
      'Update disclosures when circumstances change.',
    ],
    donts: [
      'Use company position for personal or family gain.',
      'Hold undisclosed interests in competitors, clients, or suppliers.',
      'Participate in decisions where a conflict exists.',
    ],
  },
  {
    id: 39,
    title: 'Promotion & Career Advancement Policy',
    category: 'HR & People',
    purpose: 'Recognize merit and provide transparent, fair career growth opportunities.',
    procedures: [
      'Promotions are based on performance, competencies, and business need.',
      'Eligibility criteria and review cycles are communicated to employees.',
      'Promotion decisions are reviewed and approved by HR and leadership.',
    ],
    dos: [
      'Discuss career goals with your manager.',
      'Pursue relevant training and development.',
      'Evaluate candidates objectively.',
    ],
    donts: [
      'Allow bias or favoritism to influence decisions.',
      'Promise promotions without authorization.',
      'Withhold opportunities without valid reason.',
    ],
  },
  {
    id: 40,
    title: 'Corporate Ethics & Compliance Policy',
    category: 'Governance & Conduct',
    purpose: 'Ensure the company operates lawfully, ethically, and in line with regulatory and contractual obligations.',
    procedures: [
      'Compliance monitors regulatory requirements and conducts periodic audits.',
      'Employees complete mandatory compliance training.',
      'Reports of violations are handled confidentially, with protection from retaliation.',
    ],
    dos: [
      'Know and follow applicable laws and policies.',
      'Raise concerns early through approved channels.',
      'Cooperate with audits and investigations.',
    ],
    donts: [
      'Ignore or conceal violations.',
      'Retaliate against whistleblowers.',
      'Pressure others to compromise compliance.',
    ],
  },
  {
    id: 41,
    title: 'Employee Exit Policy',
    category: 'HR & People',
    purpose: 'Manage resignations and terminations in an orderly, respectful, and secure manner.',
    procedures: [
      'Employees submit written notice as required by their contract.',
      'Handover, asset return, and access revocation are completed before the last working day.',
      'Exit interviews and final settlement are processed by HR.',
    ],
    dos: [
      'Complete knowledge transfer and handover.',
      'Return all company property and data.',
      'Provide constructive exit feedback.',
    ],
    donts: [
      'Retain or copy company data.',
      'Disparage the company or colleagues.',
      'Breach confidentiality or non-compete obligations.',
    ],
  },
  {
    id: 42,
    title: 'Team Collaboration Policy',
    category: 'HR & People',
    purpose: 'Foster cooperation, trust, and shared accountability across teams.',
    procedures: [
      'Teams define roles, goals, and communication routines.',
      'Cross-team dependencies are identified and tracked.',
      'Conflicts are resolved at the lowest appropriate level before escalation.',
    ],
    dos: [
      'Share information and knowledge openly.',
      'Support colleagues and acknowledge contributions.',
      'Give and receive feedback respectfully.',
    ],
    donts: [
      'Withhold information that others need.',
      'Take credit for others\' work.',
      'Engage in gossip or exclusion.',
    ],
  },
  {
    id: 43,
    title: 'Workplace Cleanliness Policy',
    category: 'Operations & Quality',
    purpose: 'Maintain a clean, hygienic, and organized workplace for everyone.',
    procedures: [
      'Employees keep their workstations tidy and clear at day\'s end.',
      'Shared areas are cleaned on a regular schedule.',
      'Hygiene or maintenance problems are reported to Facilities.',
    ],
    dos: [
      'Clean up after using shared spaces.',
      'Dispose of waste in the correct bins.',
      'Report spills, hazards, and damage.',
    ],
    donts: [
      'Leave food, trash, or personal items in common areas.',
      'Block exits or walkways.',
      'Ignore cleanliness standards.',
    ],
  },
  {
    id: 44,
    title: 'Intellectual Property Protection Policy',
    category: 'IT & Security',
    purpose: 'Protect the company\'s inventions, code, brands, and creative works, and respect the rights of others.',
    procedures: [
      'Work created in the course of employment is owned by the company.',
      'IP assets are identified, registered where appropriate, and access-controlled.',
      'Suspected infringement is reported to Legal immediately.',
    ],
    dos: [
      'Respect licenses, copyrights, and trademarks.',
      'Label and store IP securely.',
      'Obtain permission before using third-party material.',
    ],
    donts: [
      'Disclose trade secrets or proprietary methods.',
      'Copy or use unlicensed material.',
      'Claim ownership of company work.',
    ],
  },
  {
    id: 45,
    title: 'Documentation & Records Management Policy',
    category: 'Governance & Conduct',
    purpose: 'Ensure company records are accurate, secure, retrievable, and retained or destroyed in line with legal requirements.',
    procedures: [
      'Records follow a defined classification and retention schedule.',
      'Documents are version-controlled and stored in approved repositories.',
      'Expired records are destroyed securely, with legal holds respected.',
    ],
    dos: [
      'Keep complete, accurate, and timely records.',
      'Use standard templates and naming conventions.',
      'Back up and protect important documents.',
    ],
    donts: [
      'Alter, backdate, or falsify records.',
      'Destroy records before the retention period ends.',
      'Store records in unapproved locations.',
    ],
  },
];

