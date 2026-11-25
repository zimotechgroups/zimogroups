/**
 * Central Content Configuration for ZIMO Groups Website
 * 
 * STRICT COMPLIANCE RULES:
 * 1. NO FABRICATION: Never invent company history, achievements, employee counts,
 *    addresses, phone numbers, emails, job openings, internships, properties, prices,
 *    clients, or testimonials.
 * 2. All unconfirmed information MUST use the '[OWNER TO CONFIRM: ...]' placeholder.
 * 3. All demo data must be explicitly flagged and visually labeled as DEMO.
 * 4. ZIMO Estate operates exclusively in Viluppuram, Panruti, and Cuddalore, Tamil Nadu.
 */

export interface NavItem {
  label: string;
  href: string;
  badge?: string;
}

export const SITE_CONFIG = {
  brand: {
    name: 'ZIMO Groups',
    tagline: '[OWNER TO CONFIRM: Official Corporate Tagline]',
    logoAlt: 'Official ZIMO Silver Metallic Logo',
    logoPath: '/brand/zimo-silver-metallic-logo.png',
  },
  
  contact: {
    officialEmail: 'zimogroups@gmail.com',
    officialPhone: '+91 82486 23651',
    headquartersAddress: {
      line1: '6/1 Muthaiya Nagar, Thattanchavadi',
      line2: 'Panruti',
      city: 'Cuddalore',
      state: 'Tamil Nadu',
      country: 'India',
      postalCode: '607106',
    },
    businessHours: '9:30 AM to 7:00 PM',
    estateOperatingDistricts: [
      { name: 'All Over Tamil Nadu', state: 'Tamil Nadu', country: 'India' },
    ],
  },

  navigation: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { 
      label: 'Our Companies', 
      href: '/companies',
      children: [
        { label: 'ZIMO Estate', href: '/estate', note: 'Serving All Over Tamil Nadu' },
        { label: 'ZIMO Networks', href: '/networks', note: 'Software, Web & IoT Solutions' }
      ]
    },
    { label: 'Properties', href: '/properties' },
    { label: 'Careers', href: '/careers', badge: 'Hiring' },
  ],

  companies: {
    estate: {
      name: 'ZIMO Estate',
      shortDescription: 'Premier real estate and property consultancy serving all over Tamil Nadu.',
      exclusiveServiceAreas: ['All Over Tamil Nadu'],
      state: 'Tamil Nadu',
      country: 'India',
      overview: 'Official scope of confirmed ZIMO Estate brokerage, title due diligence, DTCP/Patta advisory, and land transactions across Tamil Nadu.',
      coreOfferings: [
        {
          title: 'Direct Property Transactions',
          description: 'Facilitating transparent sale, rent, and lease arrangements across certified residential, commercial, and agricultural properties.'
        },
        {
          title: 'All Over Tamil Nadu Service Reach',
          description: 'Dedicated regional presence serving property buyers, sellers, and investors all over Tamil Nadu.'
        },
        {
          title: 'Title Verification & Documentation Support',
          description: 'Official scope of confirmed ZIMO Estate brokerage, title due diligence, DTCP/Patta advisory, and land transactions.'
        }
      ]
    },
    networks: {
      name: 'ZIMO Networks',
      shortDescription: 'A technology services and product-based company delivering custom software, web & mobile applications, AI/ML, IoT systems, and student technical training.',
      overview: 'ZIMO Networks delivers custom software, web & mobile applications, AI/ML, and IoT solutions. We provide high-quality digital development, technical support, and practical student internship training.',
      coreOfferings: [
        {
          title: 'Custom Software & Mobile Applications',
          description: 'End-to-end custom software development, responsive web applications, and iOS/Android mobile apps engineered for reliability and scalability.'
        },
        {
          title: 'AI, ML & Cloud Solutions',
          description: 'Practical artificial intelligence, machine learning pipelines, and cloud platform architecture addressing real-world operational challenges.'
        },
        {
          title: 'IoT & Smart Connected Systems',
          description: 'Connected IoT systems, cloud telemetry, sensor networks, and smart digital automation.'
        },
        {
          title: 'Product Engineering & System Integration',
          description: 'Full lifecycle engineering spanning system architecture, API integration, rigorous testing, and continuous technical support.'
        },
        {
          title: 'Internships & Practical Project Training',
          description: 'Hands-on technical internships and industry-relevant project experience empowering students with practical engineering skills.'
        }
      ]
    }
  },

  about: {
    foundingYear: '[OWNER TO CONFIRM: Year Founded]',
    leadership: [
      {
        name: '[OWNER TO CONFIRM: Executive Name]',
        role: '[OWNER TO CONFIRM: Executive Title/Role]',
        bio: '[OWNER TO CONFIRM: Executive Biography]'
      }
    ],
    mission: '[OWNER TO CONFIRM: Official Company Mission Statement]',
    vision: '[OWNER TO CONFIRM: Official Company Vision Statement]',
    values: [
      {
        title: 'Integrity & Transparency',
        description: 'Executing all corporate and client dealings with verifiable ethical standards and absolute clarity.'
      },
      {
        title: 'Regional Commitment',
        description: 'Committed to serving our designated service areas with unmatched precision and genuine local knowledge.'
      },
      {
        title: 'Professional Excellence',
        description: 'Delivering structured corporate standards across property transactions and technology infrastructure.'
      }
    ],
    historyMilestones: [
      {
        year: '[OWNER TO CONFIRM: Year]',
        title: '[OWNER TO CONFIRM: Milestone Title]',
        detail: '[OWNER TO CONFIRM: Milestone Details]'
      }
    ]
  },

  careers: {
    headline: 'Build Your Career with ZIMO Groups',
    subheadline: 'Explore professional opportunities and internships across our corporate divisions.',
    cultureNote: '[OWNER TO CONFIRM: Corporate workplace culture statement and benefits]',
    retentionPolicy: {
      retentionDays: 180,
      description:
        'Candidate applications, personal data, and uploaded resume credentials are held strictly for 180 days for recruitment review and compliance, after which records are eligible for scheduled purge.',
    },
    extraFieldsConfig: {
      enableCurrentLocation: true,
      enableNoticePeriod: true,
      enablePortfolioUrl: true,
    },
  },

  disclaimers: {
    estateJurisdiction: 'ZIMO Estate operates all over Tamil Nadu, India.',
    demoDataNotice: 'Items marked with "DEMO" are sample illustrations for layout verification and do not represent active business inventory or hiring positions.',
    copyrightYear: '2026',
    copyrightHolder: 'ZIMO Groups. All rights reserved.',
  }
};

