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
        'منصة عربية للوظائف التعليمية في الخليج والأسواق الدولية والمنح الدراسية الموثقة من الجهات الرسمية.',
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
        'https://www.linkedin.com/company/%D8%A8%D9%88%D8%A7%D8%A8%D9%87-%D8%A7%D9%84%D9%88%D8%B8%D8%A7%D8%A6%D9%81-%D9%88-%D8%A7%D9%84%D9%85%D9%86%D8%AD-%D8%A7%D9%84%D8%AF%D8%B1%D8%A7%D8%B3%D9%8A%D8%A9',
        'https://chat.whatsapp.com/HWUy3e9omDr44DoD3vJWfL',
        'https://x.com/Teachgrn',
        'https://www.youtube.com/@TeachGrantTech',
        'https://www.tiktok.com/@teachgrant0',
      ],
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

// The same entity data for the English mirror: the Arabic brand name and the Arabic
// description are replaced, so an /en/ page carries no Arabic text in its schema either.
export const siteGraphEn = {
  '@context': siteGraph['@context'],
  '@graph': [
    Object.assign({}, siteGraph['@graph'][0], {
      alternateName: 'TeachGrant',
      description:
        'An Arabic-language platform for teaching jobs in the Gulf and international schools, and for scholarships verified against official sources.',
    }),
    Object.assign({}, siteGraph['@graph'][1], { alternateName: 'TeachGrant' }),
  ],
};

export function siteSchemaBlock(lang) {
  const graph = lang === 'en' ? siteGraphEn : siteGraph;
  return (
    MARK_START +
    '<script type="application/ld+json">' +
    JSON.stringify(graph).replace(/</g, '\\u003c') +
    '</script>' +
    MARK_END
  );
}
