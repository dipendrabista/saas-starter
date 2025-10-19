/**
 * SEO Metadata Utilities
 * 
 * Provides utilities for generating SEO-optimized metadata
 */

import { Metadata } from 'next';

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  author?: string;
  url?: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
  locale?: string;
  alternateLocales?: string[];
  noIndex?: boolean;
  noFollow?: boolean;
}

export interface StructuredData {
  '@context': string;
  '@type': string;
  [key: string]: unknown;
}

export class SEOManager {
  private baseUrl: string;
  private defaultConfig: Partial<SEOConfig>;

  constructor(baseUrl: string = 'https://saas-starter.com', defaultConfig: Partial<SEOConfig> = {}) {
    this.baseUrl = baseUrl;
    this.defaultConfig = {
      author: 'SaaS Starter Team',
      type: 'website',
      locale: 'en_US',
      ...defaultConfig,
    };
  }

  public generateMetadata(config: SEOConfig): Metadata {
    const {
      title,
      description,
      keywords = [],
      author,
      url,
      image,
      type,
      publishedTime,
      modifiedTime,
      noIndex = false,
      noFollow = false,
    } = { ...this.defaultConfig, ...config };

    const fullTitle = title.includes('SaaS Starter') ? title : `${title} | SaaS Starter`;
    const fullUrl = url ? `${this.baseUrl}${url}` : this.baseUrl;
    const fullImage = image ? (image.startsWith('http') ? image : `${this.baseUrl}${image}`) : `${this.baseUrl}/og-image.png`;

    const metadata: Metadata = {
      title: fullTitle,
      description,
      keywords: keywords.length > 0 ? keywords.join(', ') : undefined,
      authors: author ? [{ name: author }] : undefined,
      creator: author,
      publisher: 'SaaS Starter',
      robots: {
        index: !noIndex,
        follow: !noFollow,
        googleBot: {
          index: !noIndex,
          follow: !noFollow,
          'max-video-preview': -1,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      },
      openGraph: {
        type: type as any,
        title: fullTitle,
        description,
        url: fullUrl,
        siteName: 'SaaS Starter',
        images: [
          {
            url: fullImage,
            width: 1200,
            height: 630,
            alt: title,
          },
        ],
        locale: this.defaultConfig.locale,
        ...(publishedTime && { publishedTime }),
        ...(modifiedTime && { modifiedTime }),
      },
      twitter: {
        card: 'summary_large_image',
        title: fullTitle,
        description,
        images: [fullImage],
        creator: '@saasstarter',
        site: '@saasstarter',
      },
      alternates: {
        canonical: fullUrl,
      },
      other: {
        'application-name': 'SaaS Starter',
        'apple-mobile-web-app-title': 'SaaS Starter',
        'apple-mobile-web-app-capable': 'yes',
        'apple-mobile-web-app-status-bar-style': 'default',
        'format-detection': 'telephone=no',
        'mobile-web-app-capable': 'yes',
        'msapplication-TileColor': '#0066CC',
        'msapplication-config': '/browserconfig.xml',
        'theme-color': '#0066CC',
      },
    };

    return metadata;
  }

  public generateStructuredData(type: string, data: any): StructuredData {
    const baseStructuredData: StructuredData = {
      '@context': 'https://schema.org',
      '@type': type,
    };

    return { ...baseStructuredData, ...data };
  }

  public generateWebsiteStructuredData(): StructuredData {
    return this.generateStructuredData('WebSite', {
      name: 'SaaS Starter',
      description: 'A modern, production-ready Next.js SaaS starter template with TypeScript, Tailwind CSS, authentication, and premium UI components.',
      url: this.baseUrl,
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${this.baseUrl}/search?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    });
  }

  public generateOrganizationStructuredData(): StructuredData {
    return this.generateStructuredData('Organization', {
      name: 'SaaS Starter',
      url: this.baseUrl,
      logo: `${this.baseUrl}/logo.png`,
      description: 'Building modern SaaS applications with Next.js',
      sameAs: [
        'https://twitter.com/saasstarter',
        'https://github.com/saasstarter',
        'https://linkedin.com/company/saasstarter',
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+1-555-0123',
        contactType: 'customer service',
        email: 'support@saasstarter.com',
      },
    });
  }

  public generateProductStructuredData(product: {
    name: string;
    description: string;
    price: number;
    currency: string;
    availability: string;
    image?: string;
  }): StructuredData {
    return this.generateStructuredData('Product', {
      name: product.name,
      description: product.description,
      image: product.image ? `${this.baseUrl}${product.image}` : `${this.baseUrl}/product-image.png`,
      offers: {
        '@type': 'Offer',
        price: product.price,
        priceCurrency: product.currency,
        availability: `https://schema.org/${product.availability}`,
        seller: {
          '@type': 'Organization',
          name: 'SaaS Starter',
        },
      },
    });
  }

  public generateArticleStructuredData(article: {
    title: string;
    description: string;
    author: string;
    publishedTime: string;
    modifiedTime?: string;
    image?: string;
    url: string;
  }): StructuredData {
    return this.generateStructuredData('Article', {
      headline: article.title,
      description: article.description,
      image: article.image ? `${this.baseUrl}${article.image}` : `${this.baseUrl}/article-image.png`,
      author: {
        '@type': 'Person',
        name: article.author,
      },
      publisher: {
        '@type': 'Organization',
        name: 'SaaS Starter',
        logo: {
          '@type': 'ImageObject',
          url: `${this.baseUrl}/logo.png`,
        },
      },
      datePublished: article.publishedTime,
      dateModified: article.modifiedTime || article.publishedTime,
      url: `${this.baseUrl}${article.url}`,
    });
  }

  public generateBreadcrumbStructuredData(items: Array<{ name: string; url: string }>): StructuredData {
    return this.generateStructuredData('BreadcrumbList', {
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: `${this.baseUrl}${item.url}`,
      })),
    });
  }

  public generateFAQStructuredData(faqs: Array<{ question: string; answer: string }>): StructuredData {
    return this.generateStructuredData('FAQPage', {
      mainEntity: faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  public generateSitemap(pages: Array<{ url: string; lastModified: string; changeFrequency: string; priority: number }>): string {
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url>
    <loc>${this.baseUrl}${page.url}</loc>
    <lastmod>${page.lastModified}</lastmod>
    <changefreq>${page.changeFrequency}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

    return sitemap;
  }

  public generateRobotsTxt(disallowPaths: string[] = ['/admin', '/api', '/_next']): string {
    return `User-agent: *
${disallowPaths.map(path => `Disallow: ${path}`).join('\n')}

Sitemap: ${this.baseUrl}/sitemap.xml`;
  }
}

// Default SEO manager instance
export const seoManager = new SEOManager();

// Common SEO configurations
export const commonSEOConfigs = {
  home: {
    title: 'SaaS Starter - Modern Next.js Template',
    description: 'A modern, production-ready Next.js SaaS starter template with TypeScript, Tailwind CSS, authentication, and premium UI components. Ship faster with production-ready code.',
    keywords: ['SaaS', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Starter Template', 'React', 'Modern UI', 'Production Ready'],
  },
  pricing: {
    title: 'Pricing Plans',
    description: 'Choose the perfect plan for your needs. Start free and scale as you grow.',
    keywords: ['pricing', 'plans', 'subscription', 'billing'],
  },
  features: {
    title: 'Features',
    description: 'Discover all the powerful features included in our SaaS starter template.',
    keywords: ['features', 'capabilities', 'functionality'],
  },
  dashboard: {
    title: 'Dashboard',
    description: 'Your personal dashboard with analytics, insights, and management tools.',
    keywords: ['dashboard', 'analytics', 'insights', 'management'],
  },
  profile: {
    title: 'Profile',
    description: 'Manage your account settings and personal information.',
    keywords: ['profile', 'account', 'settings', 'personal'],
  },
  settings: {
    title: 'Settings',
    description: 'Customize your experience and manage your account preferences.',
    keywords: ['settings', 'preferences', 'customization', 'account'],
  },
};
