// English names for employers whose adverts are stored under an Arabic name.
//
// A French-network school in Morocco is filed with its Arabic name, so the English school page and
// the English JobPosting used to carry that Arabic name. These maps live in one file because two
// generators need them: the school pages and the English job pages.
export const SCHOOL_NAME_EN = {
  'asq-international': 'ASQ International',
  'isp-middle-east': 'ISP Middle East',
  'british-international-school-riyadh-bisr': 'British International School Riyadh (BISR)',
  // French-network schools in Morocco whose adverts are stored with an Arabic employer name.
  lfiam: 'Lycee Francais International Andre Malraux, Rabat',
  'mlf-2': 'Lycee Francais International Louis Massignon, Casablanca Anfa',
  'mlf-6': 'Lycee Francais International Louis Massignon, Casablanca',
  'lycee-leon-l-africain': 'Lycee Leon l’Africain, Casablanca',
  'lycee-leon-l-africain-2': 'Lycee Leon l’Africain, Rabat',
  'ecole-al-jabr': 'Ecole Al Jabr, Casablanca',
};

// English names for collective employers that are stored with an Arabic name.
export const SCHOOL_NAME_BY_AR = {
  'مدارس GEMS في الإمارات (أبوظبي)': 'GEMS schools in the UAE (Abu Dhabi)',
  'مدارس دولية': 'International schools',
  'مدارس ومؤسسات تعليمية': 'Schools and educational institutions',
};

export const hasArabic = (value) => /[\u0600-\u06FF]/.test(String(value || ''));

// The English name for one employer: the stored name when it is already Latin, then the two maps.
export function englishEmployerName(name, slug) {
  const stored = String(name || '').trim();
  if (stored && !hasArabic(stored)) return stored;
  return SCHOOL_NAME_EN[slug] || SCHOOL_NAME_BY_AR[stored] || stored;
}

// The English name for a school, from the same maps plus the opening of its own English profile
// ("The Lycée français d'Alexandrie was opened by…" names the school in English).
export function englishSchoolName({ slug, name, introEn }) {
  const mapped = SCHOOL_NAME_EN[slug] || SCHOOL_NAME_BY_AR[name];
  if (mapped) return mapped;
  if (hasArabic(name)) {
    const first = String(introEn || '').trim().split(/(?<=[.!?])\s/)[0] || '';
    const m = first.match(/^(?:The |Le |La |Les |L'|École |Ecole )?([^.,;:]{3,70}?)\s+(?:is|was|has|opened|teaches|belongs|joined|opened its)\b/);
    if (m && !hasArabic(m[1])) return m[1].trim();
  }
  return name;
}
