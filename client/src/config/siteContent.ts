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
    officialEmail: '[OWNER TO CONFIRM: Official Corporate Email]',
    officialPhone: '[OWNER TO CONFIRM: Official Corporate Phone Number]',
    headquartersAddress: {
      line1: '[OWNER TO CONFIRM: Head Office Address Line 1]',
      line2: '[OWNER TO CONFIRM: Head Office Address Line 2]',
      city: '[OWNER TO CONFIRM: City / District]',
      state: 'Tamil Nadu',
      country: 'India',
      postalCode: '[OWNER TO CONFIRM: Postal Code]',
    },
    businessHours: '[OWNER TO CONFIRM: Business Working Hours]',
    estateOperatingDistricts: [
      { name: 'Viluppuram', state: 'Tamil Nadu', country: 'India' },
      { name: 'Panruti', state: 'Tamil Nadu', country: 'India' },
      { name: 'Cuddalore', state: 'Tamil Nadu', country: 'India' },
    ],
  },

  navigation: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { 
      label: 'Our Companies', 
      href: '/companies',
      children: [
        { label: 'ZIMO Estate', href: '/estate', note: 'Serving Viluppuram, Panruti & Cuddalore' },
        { label: 'ZIMO Networks', href: '/networks', note: 'Infrastructure & Connectivity Solutions' }
      ]
    },
    { label: 'Properties', href: '/properties' },
    { label: 'Careers', href: '/careers', badge: 'Hiring' },
    { label: 'Contact', href: '/contact' },
  ],

  companies: {
    estate: {
      name: 'ZIMO Estate',
      shortDescription: 'Premier real estate and property consultancy serving exclusively Viluppuram, Panruti, and Cuddalore in Tamil Nadu.',
      exclusiveServiceAreas: ['Viluppuram', 'Panruti', 'Cuddalore'],
      state: 'Tamil Nadu',
      country: 'India',
      overview: '[OWNER TO CONFIRM: Official ZIMO Estate Corporate Overview]',
      coreOfferings: [
        {
          title: 'Direct Property Transactions',
          description: 'Facilitating transparent sale, rent, and lease arrangements across certified residential, commercial, and agricultural properties.'
        },
        {
          title: 'Strict Geographic Specialization',
          description: 'Dedicated regional focus confined exclusively to Viluppuram, Panruti, and Cuddalore for deep localized market integrity.'
        },
        {
          title: 'Title Verification & Documentation Support',
          description: '[OWNER TO CONFIRM: Scope of legal and documentation support services]'
        }
      ]
    },
    networks: {
      name: 'ZIMO Networks',
      shortDescription: 'Enterprise networking, telecommunication infrastructure, and connectivity systems division of ZIMO Groups.',
      overview: '[OWNER TO CONFIRM: Official ZIMO Networks Corporate Overview]',
      coreOfferings: [
        {
          title: 'Enterprise Connectivity',
          description: '[OWNER TO CONFIRM: Enterprise connectivity service specifications]'
        },
        {
          title: 'Network Infrastructure Deployment',
          description: '[OWNER TO CONFIRM: Infrastructure and hardware deployment specifications]'
        },
        {
          title: 'Managed IT & Network Maintenance',
          description: '[OWNER TO CONFIRM: SLA terms and managed network support specifications]'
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
    estateJurisdiction: 'ZIMO Estate operates strictly within the territorial bounds of Viluppuram, Panruti, and Cuddalore, Tamil Nadu, India. Inquiries outside these jurisdictions cannot be serviced.',
    demoDataNotice: 'Items marked with "DEMO" are sample illustrations for layout verification and do not represent active business inventory or hiring positions.',
    copyrightYear: '2026',
    copyrightHolder: 'ZIMO Groups. All rights reserved.',
  }
};

