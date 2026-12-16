/**
 * Central Content Configuration for ZIMO Groups Website
 * 
 * STRICT COMPLIANCE RULES:
 * 1. NO FABRICATION: Never invent company history, achievements, employee counts,
 *    addresses, phone numbers, emails, job openings, internships, properties, prices,
 *    clients, or testimonials.
 * 2. Keep all corporate statements, addresses, and division details accurate and verified.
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
    tagline: 'Verified Real Estate & Modern Software Infrastructure Across Tamil Nadu',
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
    businessHours: '9:00 AM - 6:00 PM',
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
        { label: 'ZIMO Estate', href: '/companies/estate', note: 'Viluppuram, Panruti & Cuddalore' },
        { label: 'ZIMO Networks', href: '/companies/networks', note: 'Software, Web & IoT Solutions' }
      ]
    },
    { label: 'Properties', href: '/estate/properties' },
    { label: 'Careers', href: '/careers', badge: 'Internships' },
  ],

  companies: {
    estate: {
      name: 'ZIMO Estate',
      shortDescription: 'Verified real estate brokerage and land advisory serving Viluppuram, Panruti, and Cuddalore in Tamil Nadu.',
      exclusiveServiceAreas: ['Viluppuram', 'Panruti', 'Cuddalore'],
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
    foundingYear: 'Tamil Nadu Operations',
    leadership: [
      {
        name: 'ZIMO Groups Management',
        role: 'Estate & Networks Operations',
        bio: 'Leads ZIMO Estate land and property verification across Tamil Nadu alongside ZIMO Networks software engineering, IT solutions, and student internship and course programs.'
      }
    ],
    mission:
      'To deliver clear-title land advisory and responsive property enquiry services across Viluppuram, Panruti, Cuddalore, and Tamil Nadu via ZIMO Estate, while building reliable web, mobile, cloud, network, and AI/ML software solutions alongside structured student internships and certification courses through ZIMO Networks.',
    vision:
      'To be Tamil Nadu’s trusted multi-sector enterprise connecting transparent, verified land and property solutions through ZIMO Estate with scalable software, digital systems, and practical technical skill development through ZIMO Networks.',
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
        year: 'Active',
        title: 'Dual-Division Regional Presence',
        detail: 'Operating ZIMO Estate property advisory across Viluppuram, Panruti, Cuddalore, and Tamil Nadu alongside ZIMO Networks software systems, IT consulting, and student training.'
      }
    ]
  },

  careers: {
    headline: 'Build Your Career with ZIMO Groups',
    subheadline: 'Explore professional opportunities and internships across our corporate divisions.',
    cultureNote:
      'Structured engineering workflows, transparent real estate documentation, and guided student internship and course tracks across ZIMO Estate and ZIMO Networks.',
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

