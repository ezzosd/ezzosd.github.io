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
  // Schools whose adverts are stored with an Arabic name and which had no English profile of their
  // own (no introEn, no source). Each name is the one the school uses on its own site, checked on
  // 28 Dec 2026; the two Casablanca records below and the two Cairo Balzac records are the same
  // school filed twice under different advert names, so they share one English name.
  'aldar-education-2': 'Al Ain British Academy',
  'aldar-education-3': 'Al Shohub Private School',
  'aldar-education-4': 'Mubarak Bin Mohammed Charter School',
  'aldar-education-5': 'Noya British School',
  'hayah-international-academy-2': 'Hayah International Academy',
  isee: 'The International School of Elite Education (ISEE)',
  'mlf-7': 'Lycée international Honoré de Balzac, Cairo',
  'mlf-10': 'Lycée international Honoré de Balzac, Cairo',
  'mlf-8': 'Lycée français international Odette du Puigaudeau, Dakhla',
  'mlf-9': 'Lycée français international Paul Pascon, Laâyoune',
  'school-7': "Lycée Français International d'Agadir",
  'school-8': 'Lycée Français International Victor Hugo, Djerba',
  'school-9': 'American Community School Amman (ACS Amman)',
  'school-10': 'British School Muscat',
  'school-11': 'GEMS International School Cairo',
  'school-12': 'Lycée Français International Jean-Charcot, El Jadida',
  'school-13': "Lycée Français International d'Al Khobar",
  'school-14': 'British International School Al Khobar (BISAK)',
  'school-15': 'Groupe scolaire La Résidence, Casablanca',
  'school-16': 'Cairo English School',
  'school-17': 'GEMS Wellington School Qatar',
  'school-18': 'Groupe scolaire La Résidence, Casablanca',
  'school-19': 'Ministry of Education (UAE)',
  'st-christophers-school': "St Christopher's School, Bahrain",
  'sunmarke-school-2': 'Sunmarke School',
  // The same schools again, filed under a second advert name (mlf-3 is mlf-2, mlf-4 is mlf-8),
  // plus three the English pages already named but whose job adverts still carried the Arabic.
  'mlf-3': 'Lycée français international Louis Massignon, Casablanca Anfa',
  'mlf-4': 'Lycée français international Odette du Puigaudeau, Dakhla',
  'mlf-5': "Lycée français d'Alexandrie",
  'osui-mlf': 'Lycée Français International Le Détroit, Tangier',
  'school-4': 'Ardingly British School Casablanca',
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
