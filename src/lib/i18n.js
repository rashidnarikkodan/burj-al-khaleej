import axios from 'axios';

const ARABIC_REGEX = /[\u0600-\u06FF]/;

/**
 * Safely reads a localized string from either `{ en, ar }` or a legacy plain string.
 */
export const getLocalizedText = (field, lang = 'en') => {
  if (!field) return '';
  if (typeof field === 'string') return field;
  if (typeof field === 'object') {
    return field[lang] || field.en || field.ar || '';
  }
  return String(field);
};

/**
 * Normalizes a legacy string or `{ en, ar }` object into `{ en, ar }`.
 */
export const toBilingualObject = (field) => {
  if (!field) return { en: '', ar: '' };
  if (typeof field === 'object') {
    return {
      en: field.en || '',
      ar: field.ar || '',
    };
  }
  const str = String(field).trim();
  return ARABIC_REGEX.test(str) ? { en: '', ar: str } : { en: str, ar: '' };
};

/**
 * Translates text between English and Arabic client-side when creating a product.
 * Falls back gracefully to the original text if offline or rate-limited.
 */
export const translateText = async (text, fromLang, toLang) => {
  const clean = text?.trim();
  if (!clean || fromLang === toLang) return clean || '';

  try {
    const { data } = await axios.get('https://translate.googleapis.com/translate_a/single', {
      params: {
        client: 'gtx',
        sl: fromLang,
        tl: toLang,
        dt: 't',
        q: clean,
      },
      timeout: 5000,
    });

    if (Array.isArray(data?.[0])) {
      const translated = data[0].map((part) => part?.[0] || '').join('').trim();
      if (translated) return translated;
    }
  } catch (err) {
    console.warn(`Auto-translation (${fromLang}->${toLang}) fallback:`, err.message);
  }

  return clean;
};

/**
 * Auto-detects whether `text` is Arabic or English and returns `{ en, ar }`.
 */
export const autoTranslateBilingual = async (text) => {
  const clean = text?.trim();
  if (!clean) return { en: '', ar: '' };

  const isArabic = ARABIC_REGEX.test(clean);
  if (isArabic) {
    const en = await translateText(clean, 'ar', 'en');
    return { en, ar: clean };
  }

  const ar = await translateText(clean, 'en', 'ar');
  return { en: clean, ar };
};
