import { SITE_CONFIG } from '../config/siteContent';
import { ALLOWED_ESTATE_LOCATIONS } from '../../../shared/types';
import type { PropertyListing, LandPlot, InternshipListing } from '../../../shared/types';

export const CANONICAL_DOMAIN = 'https://www.zimogroups.com';

export function resolveSiteOrigin(): string {
  const envUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    if (host === 'zimogroups.com' || host === 'www.zimogroups.com') {
      return CANONICAL_DOMAIN;
    }
    return window.location.origin.replace(/\/+$/, '');
  }
  return CANONICAL_DOMAIN;
}

export function buildPostalAddressSchema() {
  const addr = SITE_CONFIG.contact.headquartersAddress;
  return {
    '@type': 'PostalAddress',
    streetAddress: `${addr.line1}, ${addr.line2}`,
    addressLocality: addr.city,
    addressRegion: addr.state,
    postalCode: addr.postalCode,
    addressCountry: 'IN',
  };
}

export function buildOrganizationSchema(origin: string = CANONICAL_DOMAIN) {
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
    email: SITE_CONFIG.contact.officialEmail,
    telephone: SITE_CONFIG.contact.officialPhone,
    address: buildPostalAddressSchema(),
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

export function buildWebSiteSchema(origin: string = CANONICAL_DOMAIN) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: 'ZIMO Groups',
    url: `${origin}/`,
    inLanguage: 'en-IN',
    publisher: {
      '@id': `${origin}/#organization`,
    },
  };
}

export function buildWebPageSchema(params: {
  origin?: string;
  path: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'AboutPage' | 'CollectionPage' | 'ContactPage';
}) {
  const origin = params.origin || CANONICAL_DOMAIN;
  const cleanPath = params.path === '/' ? '/' : params.path.replace(/\/+$/, '');
  const url = `${origin}${cleanPath}`;
  return {
    '@context': 'https://schema.org',
    '@type': params.type || 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: params.name,
    description: params.description,
    inLanguage: 'en-IN',
    isPartOf: {
      '@id': `${origin}/#website`,
    },
    about: {
      '@id': `${origin}/#organization`,
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ label: string; href?: string }>,
  origin: string = CANONICAL_DOMAIN,
  currentPath?: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      const targetPath = item.href || currentPath || '/';
      const cleanPath = targetPath === '/' ? '/' : targetPath.replace(/\/+$/, '');
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.label,
        item: `${origin}${cleanPath}`,
      };
    }),
  };
}

export function buildEstateBusinessSchema(origin: string = CANONICAL_DOMAIN) {
  return {
    '@context': 'https://schema.org',
    '@type': ['RealEstateAgent', 'LocalBusiness'],
    '@id': `${origin}/companies/estate#organization`,
    name: 'ZIMO Estate',
    url: `${origin}/companies/estate`,
    image: `${origin}/images/zimo-logo.png`,
    email: SITE_CONFIG.contact.officialEmail,
    telephone: SITE_CONFIG.contact.officialPhone,
    parentOrganization: {
      '@id': `${origin}/#organization`,
    },
    address: buildPostalAddressSchema(),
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
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'ZIMO Estate Real Estate Advisory & Property Services',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Direct Property Brokerage (Sale, Rent & Lease)',
            serviceType: 'Real Estate Brokerage',
            areaServed: [...ALLOWED_ESTATE_LOCATIONS],
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Physical On-Ground Boundary Verification',
            serviceType: 'Property Inspection',
            areaServed: [...ALLOWED_ESTATE_LOCATIONS],
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Title Due Diligence & DTCP/Patta Advisory',
            serviceType: 'Real Estate Documentation Advisory',
            areaServed: [...ALLOWED_ESTATE_LOCATIONS],
          },
        },
      ],
    },
  };
}

export function buildNetworksBusinessSchema(
  services: Array<{ title: string; category: string; summary: string }>,
  origin: string = CANONICAL_DOMAIN
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${origin}/companies/networks#organization`,
    name: 'ZIMO Networks',
    url: `${origin}/companies/networks`,
    image: `${origin}/images/zimo-logo.png`,
    email: SITE_CONFIG.contact.officialEmail,
    telephone: SITE_CONFIG.contact.officialPhone,
    parentOrganization: {
      '@id': `${origin}/#organization`,
    },
    address: buildPostalAddressSchema(),
    areaServed: {
      '@type': 'AdministrativeArea',
      name: 'Tamil Nadu',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'ZIMO Networks Software & IT Services',
      itemListElement: services.map((srv) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: srv.title,
          serviceType: srv.category,
          description: srv.summary,
          provider: {
            '@id': `${origin}/companies/networks#organization`,
          },
        },
      })),
    },
  };
}

export function buildPropertySchema(
  property: PropertyListing,
  origin: string = CANONICAL_DOMAIN
) {
  const url = `${origin}/estate/properties/${property.id}`;
  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${url}#listing`,
    name: property.title,
    description: property.description || property.shortDescription,
    url,
    image: property.mainImage || property.images?.[0]?.url,
    datePosted: property.createdAt,
    address: {
      '@type': 'PostalAddress',
      streetAddress: property.addressSummary || undefined,
      addressLocality: property.location,
      addressRegion: property.state || 'Tamil Nadu',
      addressCountry: 'IN',
    },
  };

  if (property.areaSqFt && property.areaSqFt > 0) {
    schema.floorSize = {
      '@type': 'QuantitativeValue',
      value: property.areaSqFt,
      unitText: 'SQFT',
    };
  }

  if (property.price !== undefined && property.price > 0) {
    schema.offers = {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url,
      seller: {
        '@id': `${origin}/companies/estate#organization`,
      },
    };
  }

  return schema;
}

export function buildLandPlotSchema(
  plot: LandPlot,
  origin: string = CANONICAL_DOMAIN
) {
  const url = `${origin}/estate/land-plots/${plot.id}`;
  const rawImg = plot.propertyImages?.[0] || plot.layoutMap;
  const fullImage = rawImg
    ? rawImg.startsWith('http')
      ? rawImg
      : `${origin}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`
    : undefined;

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${url}#listing`,
    name: `${plot.layoutName} – Plot #${plot.plotNumber}`,
    description: `Residential Plot #${plot.plotNumber} in ${plot.layoutName}, ${plot.village || plot.taluk}, ${plot.district}, Tamil Nadu (${plot.totalAreaSqFt} sq.ft).`,
    url,
    image: fullImage,
    datePosted: plot.createdDate,
    address: {
      '@type': 'PostalAddress',
      streetAddress: plot.fullAddress,
      addressLocality: plot.district || plot.town || 'Viluppuram',
      addressRegion: plot.state || 'Tamil Nadu',
      postalCode: plot.pinCode && plot.pinCode !== 'Not Provided' ? plot.pinCode : undefined,
      addressCountry: 'IN',
    },
    floorSize: {
      '@type': 'QuantitativeValue',
      value: plot.totalAreaSqFt,
      unitText: 'SQFT',
    },
  };

  if (plot.priceVisible && plot.price && plot.price > 0) {
    schema.offers = {
      '@type': 'Offer',
      price: plot.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url,
    };
  }

  return schema;
}

export function buildInternshipOrCourseSchema(
  program: InternshipListing,
  origin: string = CANONICAL_DOMAIN
) {
  const url = `${origin}/careers/internships/${program.id}`;
  const isCourse = program.categoryType === 'course';
  const fee = isCourse ? program.paidFee || 899 : program.paidFee || 1299;

  return {
    '@context': 'https://schema.org',
    '@type': isCourse ? 'Course' : 'EducationalOccupationalProgram',
    '@id': `${url}#program`,
    name: program.title,
    description: program.summary,
    url,
    provider: {
      '@type': 'Organization',
      name: program.division,
      url:
        program.division === 'ZIMO Estate'
          ? `${origin}/companies/estate`
          : `${origin}/companies/networks`,
    },
    timeToComplete: program.duration,
    educationalProgramMode: program.workMode,
    offers: [
      {
        '@type': 'Offer',
        price: fee,
        priceCurrency: 'INR',
        category: isCourse ? 'Course Fee' : 'Paid Mentored Track',
        url,
      },
      ...(!isCourse && program.unpaidAvailable
        ? [
            {
              '@type': 'Offer',
              price: 0,
              priceCurrency: 'INR',
              category: 'Unpaid Internship Track',
              url,
            },
          ]
        : []),
    ],
  };
}
