// One definition of the site's own entity data (Organization + WebSite), emitted on every
// page by scripts/inject-site-schema.mjs. Keeping it in one module means the phone number,
// the social profiles and the logo can never drift between pages.

export const SITE = 'https://teachgrant.tech';
export const ORG_ID = SITE + '/#org';
export const WEBSITE_ID = SITE + '/#website';

export const MARK_START = '<!-- tg-site-schema:start -->';
export const MARK_END = '<!-- tg-site-schema:end -->';
export const FEED_LINK =
  '<link rel="alternate" type="application/rss+xml" title="TeachGrant" href="' + SITE + '/feed.xml">';

export const siteGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: 'TeachGrant',
      alternateName: 'تيتش جرانت',
      url: SITE + '/',
      logo: {
        '@type': 'ImageObject',
        url: SITE + '/teachgrant-icon-192.png',
        width: 192,
        height: 192,
      },
      image: SITE + '/teachgrant-banner.png',
      description:
        'منصة عربية للوظائف التعليمية والمنح الدراسية: وظائف مدارس في الخليج ومصر ومنح دراسية موثقة من الجهات الرسمية.',
      email: 'contact@teachgrant.tech',
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+201125638514',
          contactType: 'customer support',
          areaServed: ['EG', 'AE', 'QA', 'SA', 'KW', 'OM', 'BH', 'JO'],
          availableLanguage: ['ar', 'en'],
        },
      ],
      sameAs: [
        'https://t.me/TeachGrant',
        'https://t.me/TeachGrantScholarships',
        'https://www.facebook.com/teachgrant.tech',
        'https://www.facebook.com/groups/Marriageand7oob/',
        'https://chat.whatsapp.com/HWUy3e9omDr44DoD3vJWfL',
        'https://x.com/Teachgrn',
        'https://www.youtube.com/@TeachGrantTech',
        'https://www.tiktok.com/@teachgrant0',
      ],
    },
    {
      // The editorial team named as the author of listing and guide pages. Kept next to the
      // site Organization so every page references one shared identity.
      '@type': 'Organization',
      '@id': SITE + '/#team',
      name: 'فريق تيتش جرانت',
      alternateName: 'TeachGrant Team',
      url: SITE + '/about/',
      parentOrganization: { '@id': ORG_ID },
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: 'TeachGrant',
      alternateName: 'تيتش جرانت',
      url: SITE + '/',
      publisher: { '@id': ORG_ID },
      inLanguage: ['ar', 'en'],
    },
  ],
};

export function siteSchemaBlock() {
  return (
    MARK_START +
    '<script type="application/ld+json">' +
    JSON.stringify(siteGraph).replace(/</g, '\\u003c') +
    '</script>' +
    MARK_END
  );
}
