// The English side of a scholarship record.
//
// Everything here comes from two places that already exist and are verified: the scholarship row
// itself (study level, funding type, deadline, official links) and the hand-written English fields
// in data/translations.json. Nothing is machine translated and nothing is invented, so a record
// with no usable English text returns null and gets no English page instead of a mangled one.

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
// Text that only looks like English: leftover template tokens, broken entities, stray placeholders.
const BROKEN = /(undefined|null|NaN|\[object Object\]|\uFFFD|&amp;|&quot;)/;

function clean(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
}

function usable(value, minLength) {
  const text = clean(value);
  if (!text || text.length < (minLength || 1)) return '';
  if (ARABIC.test(text) || BROKEN.test(text)) return '';
  return text;
}

function parseCountries(value) {
  if (Array.isArray(value)) return value.map(clean).filter(Boolean);
  const text = clean(value);
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.map(clean).filter((item) => item && !ARABIC.test(item));
  } catch { /* Fall through to the separator split below. */ }
  return text.split(/[,،;]/).map(clean).filter((item) => item && !ARABIC.test(item));
}

export function englishScholarship(row, translations) {
  if (!row || row.id == null) return null;
  const entry = ((translations && translations.scholarships) || {})[String(row.id)] || {};
  const title = usable(entry.title_en, 12);
  if (!title) return null;
  const description = usable(entry.description_en, 120);
  const summary = usable(entry.summary_en, 40);
  // A title alone is not a page. Require real prose: either a description or a written summary.
  if (!description && !summary) return null;
  const requirements = usable(entry.requirements_en, 40);
  const funding = usable(entry.funding_en, 20);
  const company = usable(entry.company_en, 2);
  const country = usable(entry.country_en, 2);
  const location = usable(entry.location_en, 2);
  const type = usable(entry.type_en, 2);
  const eligibleCountries = parseCountries(entry.eligible_countries_en);
  return {
    title,
    summary,
    description,
    requirements,
    funding,
    company,
    country,
    location,
    type,
    eligibleCountries,
    // How much of the record is written in English, so the report can say what is thin.
    hasDescription: Boolean(description),
    hasRequirements: Boolean(requirements),
  };
}

export { ARABIC };
