import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

export type SpeechLanguage = 'fr' | 'en' | 'dari';

interface LanguageAccentProfile {
  /** Default BCP-47 language tag (used on iOS & Web) */
  defaultBcp47: string;
  /** Pure ISO 639 language subtag (required on Android where Locale.Builder().setLanguage() rejects hyphens) */
  androidIsoLang: string;
  /** Ordered list of preferred BCP-47 locales (lowercase, hyphen-separated) */
  preferredLocales: string[];
  /** Preferred voice name keywords for native accent quality */
  preferredVoiceKeywords: string[];
  /** Natural pitch for this language */
  pitch: number;
}

const LANGUAGE_PROFILES: Record<SpeechLanguage, LanguageAccentProfile> = {
  fr: {
    defaultBcp47: 'fr-FR',
    androidIsoLang: 'fr',
    preferredLocales: ['fr-fr', 'fr-be', 'fr-ch', 'fr-ca', 'fr'],
    preferredVoiceKeywords: [
      'fr-fr',
      'fr_fr',
      'thomas',
      'amelie',
      'amélie',
      'audrey',
      'aurelie',
      'aurélie',
      'marie',
      'paul',
      'julie',
      'hortense',
      'denise',
      'henri',
      'eloise',
      'éloïse',
      'remy',
      'rémy',
      'vivienne',
      'français',
      'french (france)',
      'google français',
    ],
    pitch: 1.0,
  },
  en: {
    defaultBcp47: 'en-US',
    androidIsoLang: 'en',
    preferredLocales: ['en-us', 'en-gb', 'en-ca', 'en-au', 'en-ie', 'en'],
    preferredVoiceKeywords: [
      'en-us',
      'en_us',
      'en-gb',
      'en_gb',
      'samantha',
      'ava',
      'allison',
      'alex',
      'daniel',
      'arthur',
      'martha',
      'aria',
      'jenny',
      'guy',
      'zira',
      'david',
      'google us english',
      'google uk english',
    ],
    pitch: 1.0,
  },
  dari: {
    defaultBcp47: 'fa-IR',
    androidIsoLang: 'fa',
    preferredLocales: [
      'fa-af',
      'prs-af',
      'prs',
      'fa-ir',
      'fa',
      'ps-af',
      'ps',
      'ur-pk',
      'ur',
      'ar-sa',
      'ar',
    ],
    preferredVoiceKeywords: [
      'dari',
      'fa-af',
      'prs',
      'farsi',
      'persian',
      'fa-ir',
      'fa_ir',
      'pashto',
      'ps-af',
    ],
    pitch: 1.0,
  },
};

let cachedVoices: Speech.Voice[] | null = null;
const resolvedVoiceCache: Partial<Record<SpeechLanguage, Speech.Voice | null>> = {};
let defaultSpeechRate = 0.9;

function normalizeLangTag(tag?: string): string {
  if (!tag) return '';
  return tag.trim().replace(/_/g, '-').toLowerCase();
}

function toBcp47Case(tag: string, fallback: string): string {
  const normalized = normalizeLangTag(tag);
  if (!normalized) return fallback;
  const parts = normalized.split('-');
  if (parts.length === 1) {
    return parts[0].toLowerCase();
  }
  return `${parts[0].toLowerCase()}-${parts[1].toUpperCase()}`;
}

function getIsoLangSubtag(tag: string, fallback: string): string {
  const normalized = normalizeLangTag(tag);
  if (!normalized) return fallback;
  const subtag = normalized.split('-')[0].replace(/[^a-z]/g, '');
  if (subtag.length >= 2 && subtag.length <= 8) {
    return subtag;
  }
  return fallback;
}

async function loadAvailableVoices(): Promise<Speech.Voice[]> {
  if (cachedVoices && cachedVoices.length > 0) {
    return cachedVoices;
  }
  try {
    const voices = await Promise.race<Speech.Voice[]>([
      Speech.getAvailableVoicesAsync(),
      new Promise<Speech.Voice[]>((resolve) => setTimeout(() => resolve([]), 1500)),
    ]);
    if (Array.isArray(voices) && voices.length > 0) {
      cachedVoices = voices;
      return voices;
    }
  } catch {
    // Ignore errors on platforms where getAvailableVoicesAsync is unavailable
  }
  return [];
}

function scoreVoiceForLanguage(voice: Speech.Voice, lang: SpeechLanguage): number {
  const profile = LANGUAGE_PROFILES[lang];
  const vLang = normalizeLangTag(voice.language);
  const vName = (voice.name || '').toLowerCase();
  const vId = (voice.identifier || '').toLowerCase();
  const combinedMeta = `${vName} ${vId}`;

  // 1. Check language compatibility
  let localeScore = -1;

  for (let i = 0; i < profile.preferredLocales.length; i++) {
    const pref = profile.preferredLocales[i];
    if (vLang === pref) {
      localeScore = 200 - i * 25;
      break;
    }
    if (vLang.startsWith(`${pref}-`)) {
      localeScore = 185 - i * 25;
      break;
    }
  }

  // Fallback check if vLang is just the 2-letter code or name explicitly matches
  if (localeScore < 0) {
    if (lang === 'fr' && (vLang.startsWith('fr') || combinedMeta.includes('french') || combinedMeta.includes('français'))) {
      localeScore = 110;
    } else if (lang === 'en' && (vLang.startsWith('en') || combinedMeta.includes('english'))) {
      localeScore = 110;
    } else if (
      lang === 'dari' &&
      (vLang.startsWith('fa') ||
        vLang.startsWith('prs') ||
        vLang.startsWith('ps') ||
        combinedMeta.includes('persian') ||
        combinedMeta.includes('farsi') ||
        combinedMeta.includes('dari'))
    ) {
      localeScore = 140;
    } else if (lang === 'dari' && (vLang.startsWith('ur') || vLang.startsWith('ar'))) {
      localeScore = 40;
    }
  }

  if (localeScore < 0) {
    return -1;
  }

  let totalScore = localeScore;

  // 2. Boost Enhanced / Neural / Natural voices
  if (voice.quality === Speech.VoiceQuality.Enhanced) {
    totalScore += 45;
  }
  if (
    combinedMeta.includes('natural') ||
    combinedMeta.includes('neural') ||
    combinedMeta.includes('wavenet') ||
    combinedMeta.includes('premium') ||
    combinedMeta.includes('enhanced')
  ) {
    totalScore += 35;
  }

  // 3. Boost preferred native accent voice identifiers
  for (const kw of profile.preferredVoiceKeywords) {
    if (combinedMeta.includes(kw)) {
      totalScore += 25;
      break;
    }
  }

  // 4. Prefer local/offline voice on mobile if quality is otherwise equal, deprioritize robotic espeak/compact
  if (combinedMeta.includes('local')) {
    totalScore += 5;
  }
  if (combinedMeta.includes('compact') || combinedMeta.includes('espeak')) {
    totalScore -= 30;
  }

  return totalScore;
}

async function getBestVoiceForLanguage(lang: SpeechLanguage): Promise<Speech.Voice | null> {
  if (resolvedVoiceCache[lang] !== undefined) {
    return resolvedVoiceCache[lang] ?? null;
  }

  const voices = await loadAvailableVoices();
  if (voices.length === 0) {
    return null;
  }

  let bestVoice: Speech.Voice | null = null;
  let bestScore = -1;

  for (const voice of voices) {
    const score = scoreVoiceForLanguage(voice, lang);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  // Only cache once voices were actually loaded
  resolvedVoiceCache[lang] = bestVoice;
  return bestVoice;
}

function sanitizeTextForSpeech(text: string, lang: SpeechLanguage): string {
  if (!text) return '';

  let cleaned = text
    // Strip flag emojis and decorative symbols so TTS doesn't read emoji names
    .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, '')
    .replace(/[💡🔊✓✗★🏆↷•]/g, ' ')
    // Replace blank placeholders with a natural pause
    .replace(/_{2,}/g, ' ... ')
    // Replace arrows with a pause
    .replace(/[→↔]/g, ', ')
    // Strip surrounding quotation marks
    .replace(/^["«“”]+|["»“”]+$/g, '');

  if (lang === 'fr') {
    cleaned = cleaned
      // Expand common French pronoun slash groups naturally
      .replace(/\bqu['’]il\/elle\/on\b/gi, "qu'il, qu'elle, qu'on")
      .replace(/\bqu['’]ils\/elles\b/gi, "qu'ils, qu'elles")
      .replace(/\bil\/elle\/on\b/gi, 'il, elle, on')
      .replace(/\bils\/elles\b/gi, 'ils, elles')
      .replace(/\bil\/elle\b/gi, 'il, elle')
      // Clean silent gender/number inflection markers like allé(e)(s) -> allé
      .replace(/\(e\)\(s\)|\(e\)s|\(e\)|\(s\)/gi, '')
      // Remove remaining parenthetical grammar hints
      .replace(/\([^)]*\)/g, '')
      // Replace remaining slashes with a natural pause instead of saying "barre oblique"
      .replace(/\s*\/\s*/g, ', ');
  } else if (lang === 'en') {
    cleaned = cleaned
      .replace(/\([^)]*\)/g, '')
      .replace(/\s*\/\s*/g, ', ');
  } else if (lang === 'dari') {
    cleaned = cleaned
      .replace(/\([^)]*\)/g, '')
      .replace(/\s*\/\s*/g, ' ، ');
  }

  return cleaned.replace(/\s+/g, ' ').trim();
}

export const SpeechService = {
  setDefaultRate(rate: number): void {
    if (typeof rate === 'number' && !Number.isNaN(rate)) {
      defaultSpeechRate = Math.max(0.6, Math.min(1.2, rate));
    }
  },

  async preloadVoices(): Promise<void> {
    await loadAvailableVoices();
  },

  async speak(text: string, lang: SpeechLanguage, rate?: number): Promise<void> {
    try {
      const cleanedText = sanitizeTextForSpeech(text, lang);
      if (!cleanedText) return;

      await Speech.stop();

      const profile = LANGUAGE_PROFILES[lang];
      const bestVoice = await getBestVoiceForLanguage(lang);
      const effectiveRate = Math.max(
        0.6,
        Math.min(1.2, typeof rate === 'number' ? rate : defaultSpeechRate)
      );

      // IMPORTANT:
      // On Android, expo-speech calls `Locale.Builder().setLanguage(options.language).build()`.
      // Java's `Locale.Builder.setLanguage` only accepts 2-8 letter ISO language subtags
      // (like "fr", "en", "fa") and throws `IllformedLocaleException` if a hyphen is present
      // (like "fr-FR"), which caused Android to fall back to `Locale.getDefault()`!
      // Therefore:
      // - On Android, we pass the pure ISO language code ("fr", "en", "fa") in `language`
      //   AND pass the specific regional native `voice` identifier ("fr-FR", "en-US", "fa-IR").
      // - On iOS & Web, we pass the full BCP-47 tag ("fr-FR", "en-US", "fa-IR") AND the matched `voice`.
      const languageOption =
        Platform.OS === 'android'
          ? getIsoLangSubtag(bestVoice?.language || profile.androidIsoLang, profile.androidIsoLang)
          : toBcp47Case(bestVoice?.language || profile.defaultBcp47, profile.defaultBcp47);

      const speechOptions: Speech.SpeechOptions = {
        language: languageOption,
        rate: effectiveRate,
        pitch: profile.pitch,
      };

      if (bestVoice?.identifier) {
        speechOptions.voice = bestVoice.identifier;
      }

      Speech.speak(cleanedText, speechOptions);
    } catch (e) {
      console.warn('Speech error or unsupported language on device:', e);
    }
  },

  async stop(): Promise<void> {
    try {
      await Speech.stop();
    } catch {
      // Ignore
    }
  },

  async isSpeaking(): Promise<boolean> {
    try {
      return await Speech.isSpeakingAsync();
    } catch {
      return false;
    }
  },
};
