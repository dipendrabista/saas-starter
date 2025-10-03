/**
 * Enhanced SEO Component
 *
 * Provides comprehensive SEO optimization with dynamic meta tags,
 * structured data, and performance optimizations
 */

'use client';

import Head from 'next/head';
import { useRouter } from 'next/router';
import { useTenant } from '@/hooks/useTenant';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'profile';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
  noindex?: boolean;
  nofollow?: boolean;
  canonical?: string;
  alternate?: { href: string; hreflang: string }[];
  structuredData?: Record<string, any>;
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  twitterSite?: string;
  twitterCreator?: string;
  facebookAppId?: string;
  locale?: string;
  siteName?: string;
}

export function EnhancedSEO({
  title,
  description,
  keywords = [],
  image,
  url,
  type = 'website',
  author,
  publishedTime,
  modifiedTime,
  section,
  tags = [],
  noindex = false,
  nofollow = false,
  canonical,
  alternate = [],
  structuredData,
  twitterCard = 'summary_large_image',
  twitterSite,
  twitterCreator,
  facebookAppId,
  locale = 'en_US',
  siteName = 'SaaS Starter',
}: SEOProps) {
  const router = useRouter();
  const { tenant } = useTenant();

  // Generate dynamic values
  const fullTitle = title ? `${title} | ${siteName}` : siteName;
  const fullDescription =
    description ||
    'A modern, production-ready SaaS application built with Next.js, TypeScript, and Tailwind CSS.';
  const fullUrl =
    url ||
    `${process.env.NEXT_PUBLIC_APP_URL || 'https://saas-starter.com'}${router.asPath}`;
  const fullImage =
    image ||
    `${process.env.NEXT_PUBLIC_APP_URL || 'https://saas-starter.com'}/og-image.png`;
  const fullCanonical = canonical || fullUrl;

  // Generate structured data
  const defaultStructuredData = {
    '@context': 'https://schema.org',
    '@type': type === 'article' ? 'Article' : 'WebPage',
    name: fullTitle,
    description: fullDescription,
    url: fullUrl,
    image: fullImage,
    publisher: {
      '@type': 'Organization',
      name: siteName,
      url: process.env.NEXT_PUBLIC_APP_URL || 'https://saas-starter.com',
    },
    ...(type === 'article' && {
      headline: title,
      author: {
        '@type': 'Person',
        name: author || 'SaaS Starter Team',
      },
      datePublished: publishedTime,
      dateModified: modifiedTime || publishedTime,
      articleSection: section,
      keywords: tags.join(', '),
    }),
    ...(tenant && {
      provider: {
        '@type': 'Organization',
        name: tenant.name,
        url: fullUrl,
      },
    }),
  };

  const finalStructuredData = structuredData || defaultStructuredData;

  return (
    <Head>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={fullDescription} />
      <meta name="keywords" content={keywords.join(', ')} />
      <meta name="author" content={author || 'SaaS Starter Team'} />
      <meta
        name="robots"
        content={`${noindex ? 'noindex' : 'index'}, ${nofollow ? 'nofollow' : 'follow'}`}
      />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="theme-color" content="#000000" />
      <meta name="color-scheme" content="light dark" />

      {/* Canonical URL */}
      <link rel="canonical" href={fullCanonical} />

      {/* Alternate Languages */}
      {alternate.map((alt) => (
        <link
          key={alt.hreflang}
          rel="alternate"
          hrefLang={alt.hreflang}
          href={alt.href}
        />
      ))}

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={fullDescription} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title || siteName} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content={locale} />
      {facebookAppId && <meta property="fb:app_id" content={facebookAppId} />}

      {/* Article specific Open Graph */}
      {type === 'article' && (
        <>
          {author && <meta property="article:author" content={author} />}
          {publishedTime && (
            <meta property="article:published_time" content={publishedTime} />
          )}
          {modifiedTime && (
            <meta property="article:modified_time" content={modifiedTime} />
          )}
          {section && <meta property="article:section" content={section} />}
          {tags.map((tag) => (
            <meta key={tag} property="article:tag" content={tag} />
          ))}
        </>
      )}

      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={fullDescription} />
      <meta name="twitter:image" content={fullImage} />
      {twitterSite && <meta name="twitter:site" content={twitterSite} />}
      {twitterCreator && (
        <meta name="twitter:creator" content={twitterCreator} />
      )}

      {/* Additional Meta Tags */}
      <meta name="format-detection" content="telephone=no" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content={siteName} />

      {/* Performance Hints */}
      <link rel="dns-prefetch" href="//fonts.googleapis.com" />
      <link rel="dns-prefetch" href="//fonts.gstatic.com" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />

      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(finalStructuredData),
        }}
      />

      {/* Tenant-specific meta tags */}
      {tenant && (
        <>
          <meta name="tenant-id" content={tenant.id} />
          <meta name="tenant-name" content={tenant.name} />
          <meta property="og:site_name" content={tenant.name} />
        </>
      )}
    </Head>
  );
}

// SEO Hook for dynamic updates
export function useSEO() {
  const router = useRouter();
  const { tenant } = useTenant();

  const updateSEO = (seoProps: SEOProps) => {
    // Update document title
    if (seoProps.title) {
      document.title = `${seoProps.title} | ${tenant?.name || 'SaaS Starter'}`;
    }

    // Update meta description
    if (seoProps.description) {
      const metaDescription = document.querySelector(
        'meta[name="description"]'
      );
      if (metaDescription) {
        metaDescription.setAttribute('content', seoProps.description);
      }
    }

    // Update Open Graph tags
    if (seoProps.title) {
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', seoProps.title);
      }
    }

    if (seoProps.description) {
      const ogDescription = document.querySelector(
        'meta[property="og:description"]'
      );
      if (ogDescription) {
        ogDescription.setAttribute('content', seoProps.description);
      }
    }

    if (seoProps.image) {
      const ogImage = document.querySelector('meta[property="og:image"]');
      if (ogImage) {
        ogImage.setAttribute('content', seoProps.image);
      }
    }
  };

  return { updateSEO };
}

// SEO utilities
export const SEOUtils = {
  generateBreadcrumbStructuredData: (
    breadcrumbs: { name: string; url: string }[]
  ) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((breadcrumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: breadcrumb.name,
      item: breadcrumb.url,
    })),
  }),

  generateOrganizationStructuredData: (organization: {
    name: string;
    url: string;
    logo?: string;
    description?: string;
    contactPoint?: {
      telephone: string;
      contactType: string;
    };
  }) => ({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: organization.name,
    url: organization.url,
    logo: organization.logo,
    description: organization.description,
    contactPoint: organization.contactPoint,
  }),

  generateProductStructuredData: (product: {
    name: string;
    description: string;
    image: string;
    price: number;
    currency: string;
    availability: string;
    brand: string;
  }) => ({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: product.currency,
      availability: product.availability,
    },
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
  }),
};
