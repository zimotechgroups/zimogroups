import { SERVER_DEMO_PROPERTIES } from '../routes/propertiesRoutes.js';
import { landStore } from '../data/landStore.js';
import { internshipStore } from '../data/internshipStore.js';
import { ALLOWED_ESTATE_LOCATIONS } from '../validators/estateValidators.js';

export const CANONICAL_SITE_URL = 'https://www.zimogroups.com';

export const LEGACY_ROUTE_REDIRECTS: Record<string, string> = {
  '/estate': '/companies/estate',
  '/networks': '/companies/networks',
  '/properties': '/estate/properties',
  '/land-plots': '/estate/land-plots',
  '/internships': '/careers/internships',
  '/hr/overview': '/admin/networks',
};

export interface ServerSeoPayload {
  status: number;
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'article';
  ogImage: string;
  schemas: Array<Record<string, any>>;
}

const CONTACT_INFO = {
  email: 'zimogroups@gmail.com',
  telephone: '+91 82486 23651',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '6/1 Muthaiya Nagar, Thattanchavadi, Panruti',
    addressLocality: 'Cuddalore',
    addressRegion: 'Tamil Nadu',
    postalCode: '607106',
    addressCountry: 'IN',
  },
};

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serializeJsonLd(data: Record<string, any>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function resolveCanonicalOrigin(reqHost?: string, reqProto?: string): string {
  const configured = process.env.CANONICAL_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');

  const host = (reqHost || '').split(',')[0].trim().toLowerCase();
  if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
    const proto = (reqProto || 'http').split(',')[0].trim().toLowerCase();
    return `${proto}://${host}`;
  }

  return CANONICAL_SITE_URL;
}

function baseOrganizationSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'ZIMO Groups',
    legalName: 'Zimo Pvt. Ltd.',
    url: `${origin}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${origin}/images/zimo-logo.png`,
      width: 643,
      height: 568,
    },
    image: `${origin}/images/zimo-logo.png`,
    email: CONTACT_INFO.email,
    telephone: CONTACT_INFO.telephone,
    address: CONTACT_INFO.address,
    areaServed: {
      '@type': 'State',
      name: 'Tamil Nadu',
    },
    subOrganization: [
      {
        '@type': 'RealEstateAgent',
        '@id': `${origin}/companies/estate#organization`,
        name: 'ZIMO Estate',
        url: `${origin}/companies/estate`,
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${origin}/companies/networks#organization`,
        name: 'ZIMO Networks',
        url: `${origin}/companies/networks`,
      },
    ],
  };
}

function estateBusinessSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': ['RealEstateAgent', 'LocalBusiness'],
    '@id': `${origin}/companies/estate#organization`,
    name: 'ZIMO Estate',
    url: `${origin}/companies/estate`,
    image: `${origin}/images/zimo-logo.png`,
    email: CONTACT_INFO.email,
    telephone: CONTACT_INFO.telephone,
    parentOrganization: { '@id': `${origin}/#organization` },
    address: CONTACT_INFO.address,
    areaServed: [
      ...ALLOWED_ESTATE_LOCATIONS.map((city) => ({
        '@type': 'City',
        name: city,
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: 'Tamil Nadu',
        },
      })),
      {
        '@type': 'AdministrativeArea',
        name: 'Tamil Nadu',
      },
    ],
  };
}

function networksBusinessSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${origin}/companies/networks#organization`,
    name: 'ZIMO Networks',
    url: `${origin}/companies/networks`,
    image: `${origin}/images/zimo-logo.png`,
    email: CONTACT_INFO.email,
    telephone: CONTACT_INFO.telephone,
    parentOrganization: { '@id': `${origin}/#organization` },
    address: CONTACT_INFO.address,
    areaServed: {
      '@type': 'AdministrativeArea',
      name: 'Tamil Nadu',
    },
  };
}

function webSiteSchema(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: 'ZIMO Groups',
    url: `${origin}/`,
    inLanguage: 'en-IN',
    publisher: { '@id': `${origin}/#organization` },
  };
}

function breadcrumbSchema(origin: string, items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

function webPageSchema(
  origin: string,
  path: string,
  name: string,
  description: string,
  type: 'WebPage' | 'AboutPage' | 'CollectionPage' | 'ContactPage' = 'WebPage'
) {
  const url = `${origin}${path}`;
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${origin}/#website` },
    about: { '@id': `${origin}/#organization` },
  };
}

export function resolveRouteSeoPayload(requestPath: string, origin: string = CANONICAL_SITE_URL): ServerSeoPayload {
  const cleanPath = requestPath === '/' ? '/' : requestPath.replace(/\/+$/, '');
  const defaultImage = `${origin}/images/zimo-logo.png`;

  // Private Admin / HR / Application Form routes -> strictly noindex
  if (
    cleanPath === '/admin' ||
    cleanPath.startsWith('/admin/') ||
    cleanPath === '/hr' ||
    cleanPath.startsWith('/hr/') ||
    /^\/careers\/(?:jobs|internships)\/[^/]+\/apply$/i.test(cleanPath)
  ) {
    return {
      status: 200,
      title: 'Restricted Portal | ZIMO Groups',
      description: 'Authorized ZIMO Groups portal section.',
      canonicalUrl: `${origin}${cleanPath}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: defaultImage,
      schemas: [],
    };
  }

  switch (cleanPath) {
    case '/': {
      const title = 'ZIMO Groups | Real Estate in Viluppuram, Panruti & Cuddalore & Software Solutions';
      const description =
        'ZIMO Groups operates ZIMO Estate (verified plots and properties in Viluppuram, Panruti, and Cuddalore, Tamil Nadu) and ZIMO Networks (custom software, web, mobile, AI/ML, IoT, and internships).';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          baseOrganizationSchema(origin),
          webSiteSchema(origin),
          webPageSchema(origin, '/', title, description),
        ],
      };
    }

    case '/about': {
      const title = 'About ZIMO Groups | Panruti Corporate Headquarters, Vision & Mission';
      const description =
        'Learn about ZIMO Groups (Panruti, Cuddalore District, Tamil Nadu), governing ZIMO Estate real estate advisory across Viluppuram, Panruti, Cuddalore and ZIMO Networks technology solutions.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/about`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/about', title, description, 'AboutPage'),
          baseOrganizationSchema(origin),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'About Us', path: '/about' },
          ]),
        ],
      };
    }

    case '/companies': {
      const title = 'Our Companies | ZIMO Estate & ZIMO Networks Tamil Nadu';
      const description =
        'Explore ZIMO Groups subsidiaries: ZIMO Estate for verified land and properties in Viluppuram, Panruti, and Cuddalore, and ZIMO Networks for software, web apps, AI/ML, and IoT systems.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/companies`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/companies', title, description, 'CollectionPage'),
          baseOrganizationSchema(origin),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'Our Companies', path: '/companies' },
          ]),
        ],
      };
    }

    case '/companies/estate': {
      const title = 'ZIMO Estate | Verified Land & Properties in Viluppuram, Panruti & Cuddalore';
      const description =
        'ZIMO Estate provides verified residential plots, commercial land, DTCP layouts, agricultural farmland, and title due diligence across Viluppuram, Panruti, and Cuddalore, Tamil Nadu.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/companies/estate`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/companies/estate', title, description),
          estateBusinessSchema(origin),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'Our Companies', path: '/companies' },
            { name: 'ZIMO Estate', path: '/companies/estate' },
          ]),
        ],
      };
    }

    case '/companies/networks': {
      const title = 'ZIMO Networks | Custom Software, Web Development, Mobile Apps, AI/ML & IoT';
      const description =
        'ZIMO Networks builds custom software, responsive websites, web & mobile apps, AI/ML solutions, IoT systems, cloud infrastructure, IT consulting, and hands-on student internships in Tamil Nadu.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/companies/networks`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/companies/networks', title, description),
          networksBusinessSchema(origin),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'Our Companies', path: '/companies' },
            { name: 'ZIMO Networks', path: '/companies/networks' },
          ]),
        ],
      };
    }

    case '/estate/properties': {
      const title = 'Verified Properties for Sale, Rent & Lease in Viluppuram, Panruti & Cuddalore | ZIMO Estate';
      const description =
        'Search legally surveyed residential plots, commercial land, agricultural farms, and industrial parcels in Viluppuram, Panruti, and Cuddalore, Tamil Nadu with ZIMO Estate.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/estate/properties`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/estate/properties', title, description, 'CollectionPage'),
          estateBusinessSchema(origin),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'ZIMO Estate', path: '/companies/estate' },
            { name: 'Property Listings', path: '/estate/properties' },
          ]),
        ],
      };
    }

    case '/estate/land-plots': {
      const title = 'Available Residential Land Plots in Tindivanam & Viluppuram | ZIMO Estate';
      const description =
        'Explore verified unsold residential land plots in Senthoor Garden, Sri Vijayashakthi Nagar, and Om Sakthi Nagar across Tindivanam and Viluppuram district, Tamil Nadu.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/estate/land-plots`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/estate/land-plots', title, description, 'CollectionPage'),
          estateBusinessSchema(origin),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'ZIMO Estate', path: '/companies/estate' },
            { name: 'Available Land Plots', path: '/estate/land-plots' },
          ]),
        ],
      };
    }

    case '/careers': {
      const title = 'Careers, Student Internships & Courses | ZIMO Groups Tamil Nadu';
      const description =
        'Explore student internships (Paid ₹1,299 / Unpaid Free) and technical certification courses (₹899) in Fullstack, Prompt Engineering, App Dev, and Digital Marketing at ZIMO Groups.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/careers`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/careers', title, description),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'Careers', path: '/careers' },
          ]),
        ],
      };
    }

    case '/careers/internships': {
      const title = 'Student Internships (Paid ₹1,299 / Free) & IT Courses (₹899) | ZIMO Networks';
      const description =
        'Enroll in practical ZIMO Networks student internships and ₹899 technical certification courses in Python, Web Development, Prompt Engineering, Machine Learning, Data Science, Networking, and DevOps.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/careers/internships`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/careers/internships', title, description, 'CollectionPage'),
          networksBusinessSchema(origin),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'Careers', path: '/careers' },
            { name: 'Internships & Courses', path: '/careers/internships' },
          ]),
        ],
      };
    }

    case '/contact': {
      const title = 'Contact ZIMO Groups | Panruti Office, Viluppuram & Cuddalore Desk';
      const description =
        'Contact ZIMO Groups at 6/1 Muthaiya Nagar, Thattanchavadi, Panruti, Cuddalore, Tamil Nadu (9:00 AM - 6:00 PM) for ZIMO Estate property enquiries and ZIMO Networks software projects.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/contact`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/contact', title, description, 'ContactPage'),
          baseOrganizationSchema(origin),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ]),
        ],
      };
    }

    case '/privacy': {
      const title = 'Company Policy Document & Privacy Notice | Zimo Pvt. Ltd. (ZIMO Groups)';
      const description =
        'Official Zimo Pvt. Ltd. corporate policies, data protection standards, and visitor privacy notice governing ZIMO Estate and ZIMO Networks services.';
      return {
        status: 200,
        title,
        description,
        canonicalUrl: `${origin}/privacy`,
        robots: 'index, follow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [
          webPageSchema(origin, '/privacy', title, description),
          breadcrumbSchema(origin, [
            { name: 'Home', path: '/' },
            { name: 'Privacy & Policies', path: '/privacy' },
          ]),
        ],
      };
    }

    default:
      break;
  }

  // Dynamic Route 1: /estate/properties/:id
  const propMatch = cleanPath.match(/^\/estate\/properties\/([^/]+)$/i);
  if (propMatch) {
    const propId = decodeURIComponent(propMatch[1]);
    const prop = SERVER_DEMO_PROPERTIES.find(
      (p) => p.id.toLowerCase() === propId.toLowerCase() && p.status === 'published' && p.isComplete
    );
    if (!prop) {
      return {
        status: 404,
        title: 'Property Listing Unavailable | ZIMO Estate',
        description: 'The requested property listing was not found or is currently unpublished.',
        canonicalUrl: `${origin}${cleanPath}`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [],
      };
    }

    const title = `${prop.title} in ${prop.location}, TN | ZIMO Estate`;
    const description = `${prop.category} property for ${prop.transactionType} in ${prop.location}, Tamil Nadu (${prop.landArea} ${prop.areaUnit}). ${prop.shortDescription}`.slice(0, 160);
    const listingUrl = `${origin}/estate/properties/${prop.id}`;
    const listingSchema: Record<string, any> = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      '@id': `${listingUrl}#listing`,
      name: prop.title,
      description: prop.description || prop.shortDescription,
      url: listingUrl,
      image: prop.mainImage,
      datePosted: prop.createdAt,
      address: {
        '@type': 'PostalAddress',
        streetAddress: prop.addressSummary,
        addressLocality: prop.location,
        addressRegion: 'Tamil Nadu',
        addressCountry: 'IN',
      },
      ...(prop.areaSqFt
        ? {
            floorSize: {
              '@type': 'QuantitativeValue',
              value: prop.areaSqFt,
              unitText: 'SQFT',
            },
          }
        : {}),
      ...(prop.price !== undefined && prop.price > 0
        ? {
            offers: {
              '@type': 'Offer',
              price: prop.price,
              priceCurrency: 'INR',
              availability: 'https://schema.org/InStock',
              url: listingUrl,
            },
          }
        : {}),
    };

    return {
      status: 200,
      title,
      description,
      canonicalUrl: listingUrl,
      robots: 'index, follow',
      ogType: 'article',
      ogImage: prop.mainImage || defaultImage,
      schemas: [
        listingSchema,
        breadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'ZIMO Estate', path: '/companies/estate' },
          { name: 'Property Listings', path: '/estate/properties' },
          { name: prop.title, path: `/estate/properties/${prop.id}` },
        ]),
      ],
    };
  }

  // Dynamic Route 2: /estate/land-plots/:id
  const plotMatch = cleanPath.match(/^\/estate\/land-plots\/([^/]+)$/i);
  if (plotMatch) {
    const plotId = decodeURIComponent(plotMatch[1]);
    const plot = landStore.getPublicPlotById(plotId);
    if (!plot) {
      return {
        status: 404,
        title: 'Plot Unavailable or Sold | ZIMO Estate',
        description: 'The requested residential plot is sold or unavailable.',
        canonicalUrl: `${origin}${cleanPath}`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [],
      };
    }

    const title = `${plot.layoutName} Plot #${plot.plotNumber} in ${plot.district} | ZIMO Estate`;
    const description = `Available residential Plot #${plot.plotNumber} (${plot.totalAreaSqFt} sq.ft) in ${plot.layoutName}, ${plot.village || plot.taluk}, ${plot.district}, Tamil Nadu.`;
    const rawImg = plot.propertyImages?.[0] || plot.layoutMap || defaultImage;
    const ogImg = rawImg.startsWith('http') ? rawImg : `${origin}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;
    const plotUrl = `${origin}/estate/land-plots/${plot.id}`;

    return {
      status: 200,
      title,
      description,
      canonicalUrl: plotUrl,
      robots: 'index, follow',
      ogType: 'article',
      ogImage: ogImg,
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'RealEstateListing',
          '@id': `${plotUrl}#listing`,
          name: `${plot.layoutName} - Plot #${plot.plotNumber}`,
          description,
          url: plotUrl,
          image: ogImg,
          address: {
            '@type': 'PostalAddress',
            streetAddress: plot.fullAddress,
            addressLocality: plot.district || 'Viluppuram',
            addressRegion: 'Tamil Nadu',
            addressCountry: 'IN',
          },
          floorSize: {
            '@type': 'QuantitativeValue',
            value: plot.totalAreaSqFt,
            unitText: 'SQFT',
          },
        },
        breadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'ZIMO Estate', path: '/companies/estate' },
          { name: 'Available Land Plots', path: '/estate/land-plots' },
          { name: `${plot.layoutName} Plot #${plot.plotNumber}`, path: `/estate/land-plots/${plot.id}` },
        ]),
      ],
    };
  }

  // Dynamic Route 3: /careers/internships/:id
  const internMatch = cleanPath.match(/^\/careers\/internships\/([^/]+)$/i);
  if (internMatch) {
    const internId = decodeURIComponent(internMatch[1]);
    const program = internshipStore.getInternshipById(internId);
    const today = new Date().toISOString().split('T')[0];

    if (!program || program.status !== 'available' || program.deadline < today) {
      return {
        status: 404,
        title: 'Internship Opening Unavailable | ZIMO Groups',
        description: 'This internship or course is closed or no longer accepting applications.',
        canonicalUrl: `${origin}${cleanPath}`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: defaultImage,
        schemas: [],
      };
    }

    const title = `${program.title} | ${program.division}`;
    const description = `${program.title} (${program.duration}, ${program.workMode}) at ${program.division}. ${program.summary}`.slice(0, 160);
    const progUrl = `${origin}/careers/internships/${program.id}`;
    const isCourse = program.categoryType === 'course';
    const fee = isCourse ? program.paidFee || 899 : program.paidFee || 1299;

    return {
      status: 200,
      title,
      description,
      canonicalUrl: progUrl,
      robots: program.isDemo ? 'noindex, nofollow' : 'index, follow',
      ogType: 'website',
      ogImage: defaultImage,
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': isCourse ? 'Course' : 'EducationalOccupationalProgram',
          '@id': `${progUrl}#program`,
          name: program.title,
          description: program.summary,
          url: progUrl,
          provider: {
            '@type': 'Organization',
            name: program.division,
            url: `${origin}/companies/networks`,
          },
          timeToComplete: program.duration,
          educationalProgramMode: program.workMode,
          offers: [
            {
              '@type': 'Offer',
              price: fee,
              priceCurrency: 'INR',
              url: progUrl,
            },
          ],
        },
        breadcrumbSchema(origin, [
          { name: 'Home', path: '/' },
          { name: 'Careers', path: '/careers' },
          { name: 'Internships & Courses', path: '/careers/internships' },
          { name: program.title, path: `/careers/internships/${program.id}` },
        ]),
      ],
    };
  }

  // Legacy job detail route (/careers/jobs/:id) -> noindex (company currently provides internships & courses only)
  if (/^\/careers\/jobs\/[^/]+$/i.test(cleanPath)) {
    return {
      status: 200,
      title: 'Position Notice | ZIMO Groups Careers',
      description: 'ZIMO Groups currently provides verified student internships and technical certification courses.',
      canonicalUrl: `${origin}${cleanPath}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: defaultImage,
      schemas: [],
    };
  }

  // Unknown path -> true HTTP 404 to eliminate soft-404 indexation
  return {
    status: 404,
    title: '404 - Page Not Found | ZIMO Groups',
    description: 'The requested page could not be found on the ZIMO Groups corporate portal.',
    canonicalUrl: `${origin}${cleanPath}`,
    robots: 'noindex, nofollow',
    ogType: 'website',
    ogImage: defaultImage,
    schemas: [],
  };
}

export function injectSeoIntoHtml(html: string, payload: ServerSeoPayload): string {
  const safeTitle = escapeHtmlText(payload.title);
  const safeDesc = escapeHtmlAttr(payload.description);
  const safeCanonical = escapeHtmlAttr(payload.canonicalUrl);
  const safeRobots = escapeHtmlAttr(payload.robots);
  const safeImage = escapeHtmlAttr(payload.ogImage);

  let nextHtml = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name=["']description["'][^>]*>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(/<meta\s+name=["']robots["'][^>]*>\s*/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '');

  const headTags = [
    `<meta name="robots" content="${safeRobots}" />`,
    `<link rel="canonical" href="${safeCanonical}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:site_name" content="ZIMO Groups" />`,
    `<meta property="og:type" content="${payload.ogType}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(payload.title)}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:url" content="${safeCanonical}" />`,
    `<meta property="og:image" content="${safeImage}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(payload.title)}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<meta name="twitter:image" content="${safeImage}" />`,
    ...payload.schemas.map(
      (schema) => `<script type="application/ld+json" data-zimo-seo="true">${serializeJsonLd(schema)}</script>`
    ),
  ].join('\n    ');

  return nextHtml.replace(/<\/head>/i, `    ${headTags}\n  </head>`);
}

export function buildDynamicSitemapXml(origin: string = CANONICAL_SITE_URL): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const staticPages: Array<{ path: string; lastmod: string; changefreq: string; priority: string }> = [
    { path: '/', lastmod: '2026-12-16', changefreq: 'daily', priority: '1.0' },
    { path: '/about', lastmod: '2026-12-16', changefreq: 'monthly', priority: '0.8' },
    { path: '/companies', lastmod: '2026-12-16', changefreq: 'monthly', priority: '0.8' },
    { path: '/companies/estate', lastmod: '2026-12-16', changefreq: 'weekly', priority: '0.9' },
    { path: '/companies/networks', lastmod: '2026-12-16', changefreq: 'weekly', priority: '0.9' },
    { path: '/estate/land-plots', lastmod: '2026-12-16', changefreq: 'daily', priority: '0.9' },
    { path: '/estate/properties', lastmod: '2026-12-16', changefreq: 'daily', priority: '0.9' },
    { path: '/careers', lastmod: '2026-12-16', changefreq: 'weekly', priority: '0.8' },
    { path: '/careers/internships', lastmod: '2026-12-16', changefreq: 'weekly', priority: '0.9' },
    { path: '/contact', lastmod: '2026-12-16', changefreq: 'monthly', priority: '0.8' },
    { path: '/privacy', lastmod: '2026-12-16', changefreq: 'monthly', priority: '0.5' },
  ];

  const propertyEntries = SERVER_DEMO_PROPERTIES.filter(
    (p) => p.status === 'published' && p.isComplete && !p.isDemo
  ).map((p) => ({
    path: `/estate/properties/${p.id}`,
    lastmod: (p.updatedAt || p.createdAt || '2026-12-16').split('T')[0],
    changefreq: 'weekly',
    priority: '0.7',
  }));

  const programEntries = internshipStore
    .getInternships({ includeDemo: false })
    .filter((item) => !item.isDemo)
    .map((item) => ({
      path: `/careers/internships/${item.id}`,
      lastmod: (item.updatedAt || item.createdAt || '2026-12-16').split('T')[0],
      changefreq: 'weekly',
      priority: '0.7',
    }));

  const allEntries = [...staticPages, ...propertyEntries, ...programEntries];

  const urlsXml = allEntries
    .map(
      (u) => `  <url>
    <loc>${escapeHtmlText(`${cleanOrigin}${u.path}`)}</loc>
    <lastmod>${escapeHtmlText(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;
}
