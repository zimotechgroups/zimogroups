import React, { useEffect } from 'react';
import { resolveSiteOrigin } from '../../utils/seoSchemas';

export interface SEOProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  noIndex?: boolean;
  schema?: Record<string, any> | Array<Record<string, any>>;
}

const DEFAULT_TITLE = 'ZIMO Groups | Real Estate & Software Solutions in Tamil Nadu';
const DEFAULT_DESCRIPTION =
  'ZIMO Groups operates ZIMO Estate (verified plots and properties in Viluppuram, Panruti, and Cuddalore, Tamil Nadu) and ZIMO Networks (custom software, web & mobile apps, AI/ML, IoT, and student internships).';
const DEFAULT_IMAGE = '/images/zimo-logo.png';

/**
 * Reusable SEO, Metadata & Verified JSON-LD Schema Management Component
 */
export const SEO: React.FC<SEOProps> = ({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  ogType = 'website',
  ogImage = DEFAULT_IMAGE,
  ogImageAlt = 'ZIMO Groups Official Emblem',
  noIndex = false,
  schema,
}) => {
  const schemaKey = schema ? JSON.stringify(schema) : '';

  useEffect(() => {
    const baseSiteUrl = resolveSiteOrigin();

    // Format Title cleanly without double-suffixing
    const formattedTitle = title
      ? title.includes('ZIMO')
        ? title
        : `${title} | ZIMO Groups`
      : DEFAULT_TITLE;
    document.title = formattedTitle;

    const setMeta = (
      nameOrProperty: string,
      content: string,
      attributeType: 'name' | 'property' = 'name'
    ) => {
      let element = document.querySelector(
        `meta[${attributeType}="${nameOrProperty}"]`
      ) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attributeType, nameOrProperty);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    const setLink = (rel: string, href: string) => {
      let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', rel);
        document.head.appendChild(element);
      }
      element.setAttribute('href', href);
    };

    // Description & Robots
    setMeta('description', description);
    setMeta('robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    // Canonical URL (strip trailing slashes except root)
    const rawPathname =
      canonicalPath || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const normalizedPath =
      rawPathname === '/'
        ? '/'
        : `/${rawPathname.replace(/^\/+/, '').replace(/\/+$/, '')}`;
    const canonicalUrl = `${baseSiteUrl}${normalizedPath}`;
    setLink('canonical', canonicalUrl);

    // Open Graph & Twitter Metadata
    const fullImageUrl = ogImage.startsWith('http')
      ? ogImage
      : `${baseSiteUrl}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`;
    setMeta('og:locale', 'en_IN', 'property');
    setMeta('og:site_name', 'ZIMO Groups', 'property');
    setMeta('og:type', ogType, 'property');
    setMeta('og:title', formattedTitle, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:url', canonicalUrl, 'property');
    setMeta('og:image', fullImageUrl, 'property');
    setMeta('og:image:alt', ogImageAlt, 'property');

    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', formattedTitle);
    setMeta('twitter:description', description);
    setMeta('twitter:image', fullImageUrl);
    setMeta('twitter:image:alt', ogImageAlt);

    // Verified JSON-LD structured data injection (replaced cleanly on navigation)
    document
      .querySelectorAll('script[type="application/ld+json"][data-zimo-seo="true"]')
      .forEach((node) => node.remove());

    if (!noIndex && schemaKey) {
      const schemaList = Array.isArray(schema) ? schema : [schema];
      schemaList.filter(Boolean).forEach((entry) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-zimo-seo', 'true');
        script.textContent = JSON.stringify(entry);
        document.head.appendChild(script);
      });
    }

    return () => {
      if (noIndex) {
        setMeta('robots', 'index, follow');
      }
      document
        .querySelectorAll('script[type="application/ld+json"][data-zimo-seo="true"]')
        .forEach((node) => node.remove());
    };
  }, [title, description, canonicalPath, ogType, ogImage, ogImageAlt, noIndex, schemaKey]);

  return null;
};

export default SEO;

