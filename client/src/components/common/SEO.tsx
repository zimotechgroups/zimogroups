import React, { useEffect } from 'react';

export interface SEOProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  noIndex?: boolean;
}

const DEFAULT_TITLE = 'ZIMO Groups | Official Corporate Portal';
const DEFAULT_DESCRIPTION =
  'ZIMO Groups is a corporate holding enterprise driving specialized operations in real estate brokerage (Viluppuram, Panruti, Cuddalore) and enterprise connectivity across Tamil Nadu.';
const DEFAULT_IMAGE = '/images/zimo-logo.png';

/**
 * Reusable SEO & Metadata Management Component
 * 
 * Enforces:
 * - Dynamic page title with consistent brand postfix
 * - Unique meta descriptions per page
 * - Canonical URLs driven by VITE_SITE_URL or browser origin
 * - Open Graph & Twitter card metadata
 * - Strict 'noindex, nofollow' directives for private/admin/candidate portals
 * - Anti-fabrication compliance: NO false or unverified structured schema
 */
export const SEO: React.FC<SEOProps> = ({
  title,
  description = DEFAULT_DESCRIPTION,
  canonicalPath,
  ogType = 'website',
  ogImage = DEFAULT_IMAGE,
  noIndex = false,
}) => {
  useEffect(() => {
    // 1. Determine Site Base URL
    const envSiteUrl = import.meta.env.VITE_SITE_URL as string | undefined;
    const baseSiteUrl = (envSiteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://zimogroups.com')).replace(/\/+$/, '');

    // 2. Format Title
    const formattedTitle = title
      ? title.includes('ZIMO')
        ? title
        : `${title} | ZIMO Groups`
      : DEFAULT_TITLE;
    document.title = formattedTitle;

    // Helper: update or create <meta> tag
    const setMeta = (nameOrProperty: string, content: string, attributeType: 'name' | 'property' = 'name') => {
      let element = document.querySelector(`meta[${attributeType}="${nameOrProperty}"]`) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attributeType, nameOrProperty);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // Helper: update or create <link> tag
    const setLink = (rel: string, href: string) => {
      let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', rel);
        document.head.appendChild(element);
      }
      element.setAttribute('href', href);
    };

    // 3. Set Primary Description
    setMeta('description', description);

    // 4. Set Robots / Indexation
    if (noIndex) {
      setMeta('robots', 'noindex, nofollow');
    } else {
      setMeta('robots', 'index, follow');
    }

    // 5. Canonical URL
    const pathname = canonicalPath || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
    const canonicalUrl = `${baseSiteUrl}${cleanPath}`;
    setLink('canonical', canonicalUrl);

    // 6. Open Graph Metadata
    const fullImageUrl = ogImage.startsWith('http') ? ogImage : `${baseSiteUrl}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`;
    setMeta('og:title', formattedTitle, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:url', canonicalUrl, 'property');
    setMeta('og:type', ogType, 'property');
    setMeta('og:site_name', 'ZIMO Groups', 'property');
    setMeta('og:image', fullImageUrl, 'property');

    // 7. Twitter Card Metadata
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', formattedTitle);
    setMeta('twitter:description', description);
    setMeta('twitter:image', fullImageUrl);

    // Cleanup: Reset robots to default when navigating away from a noindex page
    return () => {
      if (noIndex) {
        setMeta('robots', 'index, follow');
      }
    };
  }, [title, description, canonicalPath, ogType, ogImage, noIndex]);

  return null;
};

export default SEO;

