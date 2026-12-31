// Which country a listing is in, read from the place text the advert itself writes.
//
// An advert writes the country in many shapes: the full official name («الإمارات العربية المتحدة»),
// the short one («الإمارات»), with a prefix («دولة الكويت»), or in English («United Arab
// Emirates»). A listing whose country was not recognised used to ship no jobLocation at all, which
// is the one field Google Jobs requires, so every shape we have seen is listed here instead of
// being guessed at match time. Only the country is decided here; nothing about the city or the
// street is inferred.

const AR_MARKS = /[\u064B-\u0652\u0670\u0640]/g;
export const plainArabic = (value) => String(value || '').replace(AR_MARKS, '');

// Comparison form: no diacritics, alef/ya/ta-marbuta folded to one shape, punctuation dropped.
export const countryKey = (value) => plainArabic(value)
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim()
  .toLowerCase();

export const COUNTRY_ALIASES = {
  AE: ['الإمارات', 'الإمارات العربية المتحدة', 'دولة الإمارات', 'دولة الإمارات العربية المتحدة', 'UAE', 'U.A.E', 'United Arab Emirates', 'Emirates'],
  QA: ['قطر', 'دولة قطر', 'Qatar'],
  SA: ['السعودية', 'المملكة العربية السعودية', 'السعودية العربية', 'Saudi Arabia', 'Saudi', 'KSA'],
  KW: ['الكويت', 'دولة الكويت', 'Kuwait'],
  BH: ['البحرين', 'مملكة البحرين', 'Bahrain'],
  OM: ['عمان', 'سلطنة عمان', 'Oman'],
  EG: ['مصر', 'جمهورية مصر العربية', 'Egypt'],
  JO: ['الأردن', 'المملكة الأردنية الهاشمية', 'Jordan'],
  IQ: ['العراق', 'Iraq'],
  LB: ['لبنان', 'Lebanon'],
  MA: ['المغرب', 'المملكة المغربية', 'Morocco'],
  TN: ['تونس', 'الجمهورية التونسية', 'Tunisia'],
  DZ: ['الجزائر', 'Algeria'],
  LY: ['ليبيا', 'Libya'],
  SD: ['السودان', 'Sudan'],
  YE: ['اليمن', 'Yemen'],
  TR: ['تركيا', 'Turkey', 'Türkiye'],
  GB: ['بريطانيا', 'المملكة المتحدة', 'UK', 'U.K', 'United Kingdom', 'Great Britain'],
  US: ['الولايات المتحدة', 'أمريكا', 'الولايات المتحدة الأمريكية', 'USA', 'U.S.A', 'United States', 'United States of America'],
  CA: ['كندا', 'Canada'],
  AU: ['أستراليا', 'Australia'],
  DE: ['ألمانيا', 'Germany'],
  FR: ['فرنسا', 'France'],
  MY: ['ماليزيا', 'Malaysia'],
  SG: ['سنغافورة', 'Singapore'],
  CN: ['الصين', 'China'],
  JP: ['اليابان', 'Japan'],
  KR: ['كوريا', 'كوريا الجنوبية', 'Korea', 'South Korea'],
  IN: ['الهند', 'India'],
  PK: ['باكستان', 'Pakistan'],
  NG: ['نيجيريا', 'Nigeria'],
  // Added 31 Dec 2026: adverts from the French school network in West and Central Africa reached the
  // site with these place names and were left with no country at all, so their cards carried no
  // country and the country filter could not group them.
  SN: ['السنغال', 'Senegal', 'Sénégal'],
  CD: ['الكونغو الديمقراطية', 'الكونغو', 'جمهورية الكونغو الديمقراطية', 'DR Congo', 'Democratic Republic of the Congo', 'Congo'],
  CG: ['الكونغو برازافيل', 'جمهورية الكونغو', 'Congo-Brazzaville'],
  CI: ['كوت ديفوار', 'ساحل العاج', "Côte d'Ivoire", 'Ivory Coast'],
  KE: ['كينيا', 'Kenya'],
};

const LOOKUP = new Map();
for (const [iso, names] of Object.entries(COUNTRY_ALIASES)) {
  for (const name of names) LOOKUP.set(countryKey(name), iso);
}

// The last place part is the country in this data ("دبي، الإمارات العربية المتحدة"), so parts are
// read from the end. Reading the last part first is also what keeps «عمّان، الأردن» in Jordan: the
// city folds to the same letters as Oman's name, and only the final part decides.
export function isoCountry(text) {
  const parts = String(text || '').split(/[،,/|]/).map((part) => countryKey(part)).filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const iso = LOOKUP.get(parts[i]);
    if (iso) return iso;
  }
  return LOOKUP.get(countryKey(text)) || '';
}
