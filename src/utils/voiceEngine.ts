import {
  ParentProfile,
  GuardianProfile,
  RegionalLanguage,
  VoiceTone,
  MusicLaunchAction,
  MedicalReportMedia,
} from '../types';
import { SUPPORTED_LANGUAGES } from '../data/initialData';

// Ensure browser voices are pre-warmed and listeners are notified whenever voices finish loading
let cachedVoices: SpeechSynthesisVoice[] = [];
const voiceListeners = new Set<() => void>();

function refreshBrowserVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const live = window.speechSynthesis.getVoices();
  if (live.length > 0) {
    cachedVoices = live;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshBrowserVoices();
  const handleVoicesChanged = () => {
    refreshBrowserVoices();
    voiceListeners.forEach((cb) => cb());
  };
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
  } else {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
  }
}

export function subscribeVoicesChanged(listener: () => void): () => void {
  voiceListeners.add(listener);
  return () => {
    voiceListeners.delete(listener);
  };
}

const EMERGENCY_KEYWORDS = [
  'chest pain',
  'heart pain',
  "can't breathe",
  'cannot breathe',
  'shortness of breath',
  'breathing problem',
  'fell down',
  'i fell',
  'slipped',
  'dizzy',
  'dizziness',
  'giddiness',
  'fainting',
  'faint',
  'emergency',
  'help me',
  'severe pain',
  'bleeding',
  'unconscious',
  'chakkar',
  'chhati',
  'saans',
  'gir gaya',
  'gir gayi',
  'gunde noppi',
  'padipoyanu',
  'oopiri',
  'నొప్పి',
  'తిరుగుతోంది',
  'పడిపోయాను',
  'ఊపిరి',
  'దయచేసి సహాయం',
  'மயக்கம்',
  'நெஞ்சு வலி',
  'ಚಕ್ಕರ',
  'छातीत दुखतंय',
  'বুকে ব্যথা',
];

const MISSED_MED_KEYWORDS = [
  'forgot',
  "didn't take",
  'did not take',
  'not yet',
  'missed',
  'later',
  'skip',
  'skipped',
  'marchipoyanu',
  'vesukoledu',
  'మర్చిపోయాను',
  'వేసుకోలేదు',
  'bhool gaya',
  'bhool gayi',
  'nahi li',
  'भूल गई',
  'भूल गया',
  'नहीं ली',
  'maranthuvitten',
  'மறந்துவிட்டேன்',
  'marethu',
  'ಮರೆತು',
  'visarlo',
  'विसरलो',
  'bhule gechi',
  'ভুলে গেছি',
];

const CONFIRMED_MED_KEYWORDS = [
  'took',
  'taken',
  'yes',
  'had my',
  'finished',
  'already',
  'vesukunnanu',
  'avunu',
  'వేసుకున్నాను',
  'అవును',
  'le li',
  'haan',
  'ले ली',
  'हां',
  'pottukonden',
  'aamam',
  'போட்டுக்கொண்டேன்',
  'tegedukonde',
  'ಹೌದು',
  'ghetli',
  'हो',
  'kheyechi',
  'হ্যাঁ',
];

const LONELY_OR_FAMILY_KEYWORDS = [
  'lonely',
  'alone',
  'miss my',
  'missing',
  'want to talk',
  'talk to my',
  'call my',
  'tell my son',
  'tell my daughter',
  'ask my son',
  'ask my daughter',
  'children',
  'son',
  'daughter',
  'ontariga',
  'ఒంటరిగా',
  'పిల్లలు',
  'మాట్లాడాలి',
  'akela',
  'akeli',
  'अकेला',
  'अकेली',
  'बच्चों',
  'बात करनी',
  'thanimai',
  'தனிமை',
  'பேச வேண்டும்',
  'ಒಂಟಿತನ',
  'एकटे',
  'একা',
];

const MUSIC_KEYWORDS = [
  'play music',
  'play song',
  'play songs',
  'play some songs',
  'play this music',
  'play a song',
  'play bhajan',
  'play devotional',
  'listen to song',
  'listen to music',
  'youtube',
  'spotify',
  'gaana',
  'gana',
  'sangeet',
  'paatalu',
  'pata',
  'పాటలు',
  'పాట',
  'गाना',
  'गाने',
  'संगीत',
  'भजन',
  'paatu',
  'பாடல்',
  'haadu',
  'ಹಾಡು',
  'gaane',
  'गाणे',
  'gaan',
  'গান',
];

const FOOD_KEYWORDS = [
  'eat',
  'food',
  'hungry',
  'dinner',
  'lunch',
  'breakfast',
  'snack',
  'peanut',
  'pickle',
  'sweet',
  'sugar',
  'tiffin',
  'aakali',
  'bhojanam',
  'తినాలి',
  'ఆకలి',
  'భోజనం',
  'khana',
  'bhookh',
  'खाना',
  'भूख',
  'saapadu',
  'சாப்பாடு',
  'oota',
  'ಊಟ',
  'jevan',
  'जेवण',
  'khabar',
  'খাবার',
];

const MEDICAL_REPORT_KEYWORDS = [
  'report',
  'scan',
  'allergy',
  'allergies',
  'history',
  'doctor',
  'bp',
  'sugar',
  'diabetes',
  'knee',
  'pain',
  'stiff',
  'tired',
  'sleep',
  'రిపోర్ట్',
  'మోకాళ్ల',
  'रिपोर्ट',
  'घुटने',
  'மருத்துவ',
];

export function detectEmergencyDistress(text: string): boolean {
  const lower = text.toLowerCase();
  return EMERGENCY_KEYWORDS.some((kw) => lower.includes(kw));
}

export function getBcp47ForLanguage(language: RegionalLanguage): string {
  const found = SUPPORTED_LANGUAGES.find((l) => l.name === language);
  return found ? found.bcp47 : 'en-IN';
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  return refreshBrowserVoices();
}

export interface LocaleVoiceMatch {
  voice: SpeechSynthesisVoice | null;
  locale: string;
  isExactLocaleMatch: boolean;
  isNativeLanguageMatch: boolean;
  qualityTier: 'Neural / Natural' | 'High-Quality Native' | 'Indian English Fallback' | 'Browser Default';
  availableLocaleVoices: SpeechSynthesisVoice[];
}

const FEMALE_VOICE_HINTS = [
  'female',
  'shruti',
  'swara',
  'pallavi',
  'sapna',
  'aarohi',
  'tanishaa',
  'neerja',
  'veena',
  'heera',
  'kalpana',
  'lekha',
  'priya',
  'kavya',
  'vani',
  'aditi',
  'kajal',
  'samantha',
  'zira',
  'aria',
  'susan',
];

const MALE_VOICE_HINTS = [
  'male',
  'mohan',
  'madhur',
  'valluvar',
  'gagan',
  'manohar',
  'bashkar',
  'prabhat',
  'rishi',
  'ravi',
  'hemant',
  'daniel',
  'david',
  'alex',
  'mark',
  'guy',
  'george',
];

function scoreVoiceQuality(
  voice: SpeechSynthesisVoice,
  targetBcp47: string,
  voiceTone: VoiceTone
): number {
  const voiceLang = voice.lang.replace('_', '-').toLowerCase();
  const targetLower = targetBcp47.toLowerCase();
  const langPrefix = targetLower.split('-')[0];
  const nameLower = voice.name.toLowerCase();

  let score = 0;

  // 1. Locale accuracy (highest priority)
  if (voiceLang === targetLower) {
    score += 120;
  } else if (voiceLang.startsWith(`${langPrefix}-`) || voiceLang === langPrefix) {
    score += 90;
  } else if (voiceLang === 'en-in' || nameLower.includes('india')) {
    score += 45;
  }

  // 2. Voice synthesis engine quality tier
  if (
    nameLower.includes('natural') ||
    nameLower.includes('neural') ||
    nameLower.includes('online') ||
    nameLower.includes('wavenet')
  ) {
    score += 40;
  } else if (
    nameLower.includes('google') ||
    nameLower.includes('enhanced') ||
    nameLower.includes('premium') ||
    nameLower.includes('siri') ||
    nameLower.includes('microsoft')
  ) {
    score += 28;
  }

  // Penalize robotic / low-fi synthesizers when better ones exist
  if (
    nameLower.includes('espeak') ||
    nameLower.includes('compact') ||
    nameLower.includes('festival')
  ) {
    score -= 30;
  }

  // Prefer cloud/network voices slightly when Google/Microsoft high-quality voices exist
  if (!voice.localService && (nameLower.includes('google') || nameLower.includes('online'))) {
    score += 10;
  }

  // 3. Tone / gender alignment
  const preferredHints = voiceTone === 'Gentle Indian Male' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;
  const oppositeHints = voiceTone === 'Gentle Indian Male' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;

  if (preferredHints.some((h) => nameLower.includes(h))) {
    score += 20;
  } else if (oppositeHints.some((h) => nameLower.includes(h))) {
    score -= 8;
  }

  return score;
}

/**
 * Filters browser speechSynthesis voices for the parent's selected language locale
 * (e.g. hi-IN, te-IN, ta-IN, kn-IN, mr-IN, bn-IN, en-IN) and returns the highest-quality match.
 */
export function findBestVoiceForLocale(
  language: RegionalLanguage,
  voiceTone: VoiceTone = 'Warm Indian Female'
): LocaleVoiceMatch {
  const voices = getAvailableVoices();
  const targetBcp47 = getBcp47ForLanguage(language);
  const targetLower = targetBcp47.toLowerCase();
  const langPrefix = targetLower.split('-')[0];

  const localeVoices = voices.filter((v) => {
    const normalized = v.lang.replace('_', '-').toLowerCase();
    return normalized === targetLower || normalized.startsWith(`${langPrefix}-`) || normalized === langPrefix;
  });

  const sortedLocaleVoices = [...localeVoices].sort(
    (a, b) => scoreVoiceQuality(b, targetBcp47, voiceTone) - scoreVoiceQuality(a, targetBcp47, voiceTone)
  );

  if (sortedLocaleVoices.length > 0) {
    const best = sortedLocaleVoices[0];
    const bestLang = best.lang.replace('_', '-').toLowerCase();
    const nameLower = best.name.toLowerCase();
    const isNeural =
      nameLower.includes('natural') ||
      nameLower.includes('neural') ||
      nameLower.includes('online') ||
      nameLower.includes('google') ||
      nameLower.includes('enhanced');

    return {
      voice: best,
      locale: targetBcp47,
      isExactLocaleMatch: bestLang === targetLower,
      isNativeLanguageMatch: true,
      qualityTier: isNeural ? 'Neural / Natural' : 'High-Quality Native',
      availableLocaleVoices: sortedLocaleVoices,
    };
  }

  // Fallback to best Indian English voice if OS/browser does not include that regional TTS pack
  const indianEnglishVoices = voices
    .filter((v) => {
      const normalized = v.lang.replace('_', '-').toLowerCase();
      const nameLower = v.name.toLowerCase();
      return (
        normalized === 'en-in' ||
        nameLower.includes('india') ||
        nameLower.includes('rishi') ||
        nameLower.includes('veena') ||
        nameLower.includes('neerja') ||
        nameLower.includes('prabhat')
      );
    })
    .sort((a, b) => scoreVoiceQuality(b, 'en-IN', voiceTone) - scoreVoiceQuality(a, 'en-IN', voiceTone));

  if (indianEnglishVoices.length > 0) {
    return {
      voice: indianEnglishVoices[0],
      locale: targetBcp47,
      isExactLocaleMatch: false,
      isNativeLanguageMatch: language === 'English',
      qualityTier: 'Indian English Fallback',
      availableLocaleVoices: [],
    };
  }

  const sortedAll = [...voices].sort(
    (a, b) => scoreVoiceQuality(b, targetBcp47, voiceTone) - scoreVoiceQuality(a, targetBcp47, voiceTone)
  );

  return {
    voice: sortedAll[0] || null,
    locale: targetBcp47,
    isExactLocaleMatch: false,
    isNativeLanguageMatch: language === 'English',
    qualityTier: 'Browser Default',
    availableLocaleVoices: [],
  };
}

export function hasNativeVoiceForLanguage(language: RegionalLanguage): boolean {
  if (language === 'English') return true;
  return findBestVoiceForLocale(language).isNativeLanguageMatch;
}

/**
 * Dynamically speaks in the parent's preferred regional language using the browser's Web Speech API.
 * Filters and scores speechSynthesis.getVoices() for the target locale (e.g., hi-IN, te-IN, ta-IN).
 * If browser voices are still loading asynchronously, waits briefly for `voiceschanged` before speaking.
 * If the OS/browser lacks a native voice pack for a regional script, speaks the authentic phonetic
 * regional phrasing with an Indian English voice so the parent never hears silence.
 */
export function speakText(
  text: string,
  language: RegionalLanguage,
  voiceTone: VoiceTone = 'Warm Indian Female',
  onEnd?: () => void,
  phoneticFallback?: string
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }

  const executeSpeak = () => {
    try {
      window.speechSynthesis.cancel();

      const match = findBestVoiceForLocale(language, voiceTone);
      const useNativeScript = language === 'English' || match.isNativeLanguageMatch;
      const textToSpeak = useNativeScript ? text : phoneticFallback || text;

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = useNativeScript ? match.locale : match.voice?.lang || 'en-IN';

      if (match.voice) {
        utterance.voice = match.voice;
      }

      // Distinct gentle pacing & vocal tuning for seniors
      if (voiceTone === 'Gentle Indian Male') {
        utterance.rate = 0.89;
        utterance.pitch = 0.82;
      } else if (voiceTone === 'Custom Guardian Voice') {
        utterance.rate = 0.94;
        utterance.pitch = 0.98;
      } else {
        utterance.rate = 0.92;
        utterance.pitch = 1.06;
      }

      utterance.onend = () => onEnd?.();
      utterance.onerror = () => onEnd?.();

      window.speechSynthesis.speak(utterance);
    } catch {
      onEnd?.();
    }
  };

  // In Chrome/Safari, getVoices() may still be empty on initial page load until voiceschanged fires
  if (getAvailableVoices().length === 0) {
    let spoken = false;
    const runOnce = () => {
      if (spoken) return;
      spoken = true;
      unsubscribe();
      clearTimeout(timer);
      executeSpeak();
    };
    const unsubscribe = subscribeVoicesChanged(runOnce);
    const timer = setTimeout(runOnce, 350);
    return true;
  }

  executeSpeak();
  return true;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function createSpeechRecognition(language: RegionalLanguage): BrowserSpeechRecognition | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, new () => BrowserSpeechRecognition>;
  const SpeechRecognitionCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!SpeechRecognitionCtor) return null;

  const recognition = new SpeechRecognitionCtor();
  recognition.lang = getBcp47ForLanguage(language);
  recognition.continuous = false;
  recognition.interimResults = false;
  return recognition;
}

export interface LocalizedSpeechBlock {
  text: string;
  phonetic: string;
  translationHint?: string;
}

/**
 * Polite, culturally authentic greeting in the parent's preferred regional language,
 * strictly using the user-defined companionName ONLY.
 */
export function getLocalizedGreetingBlock(
  parentName: string,
  companionName: string,
  language: RegionalLanguage,
  medicationName?: string
): LocalizedSpeechBlock {
  const firstName = parentName.split(' ')[0] || 'Amma';
  const aiName = companionName.trim() || 'CareBridge';
  const medPhrase = medicationName || 'your morning tablet';

  switch (language) {
    case 'Telugu':
      return {
        text: `నమస్కారం ${firstName} అమ్మగారు! నేను ${aiName} మాట్లాడుతున్నాను. ఈరోజు మీ ఆరోగ్యం ఎలా ఉంది? భోజనం తర్వాత ${medPhrase} వేసుకున్నారా?`,
        phonetic: `Namaskaram ${firstName} Ammagaru! Nenu ${aiName} matladutunnanu. Eeroju mee arogyam ela undi? Bhojanam tarvata ${medPhrase} vesukunnara?`,
        translationHint: `Namaskaram ${firstName} ji! This is ${aiName} speaking. How are you feeling today? Did you take ${medPhrase} after your meal?`,
      };
    case 'Hindi':
      return {
        text: `नमस्ते ${firstName} जी! मैं ${aiName} बोल रही हूँ। आज आप कैसा महसूस कर रही हैं? क्या आपने भोजन के बाद ${medPhrase} ले ली है?`,
        phonetic: `Namaste ${firstName} ji! Main ${aiName} bol rahi hoon. Aaj aap kaisa mehsoos kar rahi hain? Kya aapne bhojan ke baad ${medPhrase} le li hai?`,
        translationHint: `Namaste ${firstName} ji! This is ${aiName}. How are you feeling today? Have you taken ${medPhrase} after your meal?`,
      };
    case 'Tamil':
      return {
        text: `வணக்கம் ${firstName} அம்மா! நான் ${aiName} பேசுகிறேன். இன்று நீங்கள் எப்படி இருக்கிறீர்கள்? உணவுக்குப் பிறகு ${medPhrase} எடுத்துக்கொண்டீர்களா?`,
        phonetic: `Vanakkam ${firstName} Amma! Naan ${aiName} pesugiren. Indru neengal eppadi irukkireergal? Unavukku piragu ${medPhrase} eduthukondeergala?`,
        translationHint: `Vanakkam ${firstName} Amma! This is ${aiName} speaking. How are you today? Did you take ${medPhrase} after eating?`,
      };
    case 'Kannada':
      return {
        text: `ನಮಸ್ಕಾರ ${firstName} ಅಮ್ಮ! ನಾನು ${aiName} ಮಾತನಾಡುತ್ತಿದ್ದೇನೆ. ಇಂದು ಹೇಗಿದ್ದೀರಿ? ಊಟದ ನಂತರ ${medPhrase} ತೆಗೆದುಕೊಂಡಿರಾ?`,
        phonetic: `Namaskara ${firstName} Amma! Naanu ${aiName} matanaduttiddene. Indu hegiddiri? Ootada nantara ${medPhrase} tegedukondira?`,
        translationHint: `Namaskara ${firstName} Amma! This is ${aiName}. How are you today? Did you take ${medPhrase} after your meal?`,
      };
    case 'Marathi':
      return {
        text: `नमस्कार ${firstName} आई! मी ${aiName} बोलते आहे. आज तुम्हाला कसे वाटत आहे? जेवणानंतर ${medPhrase} घेतलीत का?`,
        phonetic: `Namaskar ${firstName} Aai! Mee ${aiName} bolte aahe. Aaj tumhala kase vatat aahe? Jevananantar ${medPhrase} ghetlit ka?`,
        translationHint: `Namaskar ${firstName} Aai! This is ${aiName}. How are you feeling today? Did you take ${medPhrase} after your meal?`,
      };
    case 'Bengali':
      return {
        text: `নমস্কার ${firstName} মা! আমি ${aiName} বলছি। আজ আপনার শরীর কেমন আছে? খাওয়ার পর ${medPhrase} কি খেয়েছেন?`,
        phonetic: `Nomoshkar ${firstName} Ma! Ami ${aiName} bolchi. Aaj apnar shorir kemon ache? Khawar por ${medPhrase} ki kheyechen?`,
        translationHint: `Nomoshkar ${firstName} Ma! This is ${aiName}. How are you feeling today? Did you take ${medPhrase} after eating?`,
      };
    default:
      return {
        text: `Namaste ${firstName} ji! This is ${aiName}. How are you feeling today, and have you had a chance to take ${medPhrase} after your meal?`,
        phonetic: `Namaste ${firstName} ji! This is ${aiName}. How are you feeling today, and have you had a chance to take ${medPhrase} after your meal?`,
      };
  }
}

export function getLocalizedGreeting(
  parentName: string,
  companionName: string,
  language: RegionalLanguage,
  medicationName?: string
): string {
  return getLocalizedGreetingBlock(parentName, companionName, language, medicationName).text;
}

function buildMusicAction(rawInput: string, language: RegionalLanguage): MusicLaunchAction {
  let cleaned = rawInput
    .replace(
      /(please|can you|could you|play|some|this|music|songs?|on youtube|on spotify|on google|from google|for me|pettu|chalao|podu|paatalu|gaana)/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 3) {
    const defaultByLang: Record<RegionalLanguage, string> = {
      Telugu: 'MS Subbulakshmi Telugu devotional bhajans and melodies',
      Hindi: 'Lata Mangeshkar peaceful old Hindi songs and bhajans',
      Tamil: 'MS Subbulakshmi Tamil devotional songs and Carnatic melodies',
      Kannada: 'Kannada peaceful classical bhajans and old melodies',
      Marathi: 'Marathi Abhang devotional songs peaceful',
      Bengali: 'Rabindra Sangeet peaceful Bengali melodies',
      English: 'Indian classical flute peaceful devotional melodies',
    };
    cleaned = defaultByLang[language];
  }

  const encoded = encodeURIComponent(cleaned);
  return {
    query: cleaned,
    youtubeUrl: `https://www.youtube.com/results?search_query=${encoded}`,
    youtubeMusicUrl: `https://music.youtube.com/search?q=${encoded}`,
    spotifyUrl: `https://open.spotify.com/search/${encoded}`,
    googleUrl: `https://www.google.com/search?q=${encodeURIComponent(`play ${cleaned} song`)}`,
  };
}

export interface GuardrailedReply {
  replyText: string;
  phoneticSpeechText: string;
  translationHint?: string;
  isEmergency: boolean;
  guardianQuietNote?: string;
  outcome?:
    | 'Medicine Confirmed'
    | 'Gentle Reminder Logged'
    | 'Emergency Escalated'
    | 'Wellness Check Completed';
  musicAction?: MusicLaunchAction;
  showFamilyCallCard?: boolean;
}

/**
 * Full 7-Language Guardrailed Eldercare Companion Engine:
 * - Always responds in parent.language (both text + clear voice pronunciation)
 * - Uses ONLY parent.companionName
 * - Remembers medicalHistory, allergies, foodsToAvoid, and uploaded medicalReports
 * - Supports music/song playback requests across YouTube, YouTube Music, Spotify, Google, and in-app audio
 * - NEVER reminds to call children unless the parent feels lonely or asks to talk to them
 * - NEVER scolds or threatens
 */
export function generateCompanionReply(
  userInput: string,
  parent: ParentProfile,
  guardian: GuardianProfile,
  contextMedication?: string
): GuardrailedReply {
  const cleanInput = userInput.trim();
  const lower = cleanInput.toLowerCase();
  const firstName = parent.name.split(' ')[0] || 'Amma';
  const aiName = parent.companionName.trim() || 'CareBridge';
  const medName = contextMedication || parent.medications[0]?.name || 'your tablet';
  const lang = parent.language;

  const allergyList = parent.allergies.join(', ');
  const avoidList = parent.foodsToAvoid[0] || 'heavy salty food';
  const reportNote =
    parent.medicalReports[0]?.cautions[0] ||
    parent.medicalHistory[0] ||
    'gentle daily comfort';

  // 1. EMERGENCY DISTRESS GUARDRAIL (All 7 Languages)
  if (detectEmergencyDistress(cleanInput)) {
    const emergencyMap: Record<RegionalLanguage, LocalizedSpeechBlock> = {
      Telugu: {
        text: `${firstName} అమ్మగారు, దయచేసి ప్రశాంతంగా కూర్చుని నెమ్మదిగా ఊపిరి పీల్చుకోండి. భయపడకండి, నేను వెంటనే ${guardian.name} గారికి అత్యవసర సమాచారం పంపుతున్నాను. వారు ఇప్పుడే ఫోన్ చేస్తారు.`,
        phonetic: `${firstName} Ammagaru, dayachesi prashantanga koorchuni nemmadiga oopiri peelchukondi. Bhayapadakandi, nenu ventane ${guardian.name} gariki atyavasara samacharam pamputunnanu. Vaaru ippude phone chestaru.`,
        translationHint: `${firstName} ji, please sit down calmly and take slow breaths. Do not worry — I am immediately alerting ${guardian.name} via ${guardian.emergencyPreference}.`,
      },
      Hindi: {
        text: `${firstName} जी, कृपया आराम से बैठ जाइए और धीरे-धीरे गहरी सांस लीजिए। घबराइए मत, मैं तुरंत ${guardian.name} जी को आपातकालीन संदेश भेज रही हूँ। वे अभी आपको कॉल करेंगे।`,
        phonetic: `${firstName} ji, kripya aaram se baith jaiye aur dheere dheere gehri saans lijiye. Ghabraiye mat, main turant ${guardian.name} ji ko aapatkaleen sandesh bhej rahi hoon.`,
        translationHint: `${firstName} ji, please sit down gently and take slow breaths. I am immediately notifying ${guardian.name}.`,
      },
      Tamil: {
        text: `${firstName} அம்மா, தயவுசெய்து அமைதியாக அமர்ந்து மெதுவாக மூச்சு விடுங்கள். பயப்பட வேண்டாம், நான் உடனடியாக ${guardian.name} அவர்களுக்கு அவசர தகவல் அனுப்புகிறேன்.`,
        phonetic: `${firstName} Amma, dayavuseythu amaithiyaga amarnthu medhuvaga moochu vidungal. Bayappada vendam, naan udanadiyaga ${guardian.name} avargalukku avasara thagaval anuppugiren.`,
        translationHint: `${firstName} Amma, please sit calmly and breathe slowly. I am alerting ${guardian.name} immediately.`,
      },
      Kannada: {
        text: `${firstName} ಅಮ್ಮ, ದಯವಿಟ್ಟು ಶಾಂತವಾಗಿ ಕುಳಿತು ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ. ಭಯಪಡಬೇಡಿ, ನಾನು ತಕ್ಷಣ ${guardian.name} ಅವರಿಗೆ ತುರ್ತು ಸಂದೇಶ ಕಳುಹಿಸುತ್ತಿದ್ದೇನೆ.`,
        phonetic: `${firstName} Amma, dayavittu shantavagi kulitu nidhanavagi usiraadi. Bhayapadabedi, naanu takshana ${guardian.name} avarige turtu sandesha kaluhisuttiddene.`,
        translationHint: `${firstName} Amma, please sit calmly and breathe slowly. I am immediately alerting ${guardian.name}.`,
      },
      Marathi: {
        text: `${firstName} आई, कृपया शांतपणे बसा आणि हळूहळू श्वास घ्या. घाबरू नका, मी लगेच ${guardian.name} यांना तातडीचा निरोप पाठवत आहे.`,
        phonetic: `${firstName} Aai, kripya shantapane basa aani haluhalu shwas ghya. Ghabru naka, mee lagech ${guardian.name} yanna tatadicha nirop pathvat aahe.`,
        translationHint: `${firstName} Aai, please sit down gently and breathe slowly. I am alerting ${guardian.name} right away.`,
      },
      Bengali: {
        text: `${firstName} মা, অনুগ্রহ করে শান্ত হয়ে বসুন এবং ধীরে ধীরে শ্বাস নিন। ভয় পাবেন না, আমি এখনই ${guardian.name}-কে জরুরি বার্তা পাঠাচ্ছি।`,
        phonetic: `${firstName} Ma, onugroho kore shanto hoye boshun ebong dhire dhire shwas nin. Bhoy paben na, ami ekhoni ${guardian.name} ke joruri barta pathachi.`,
        translationHint: `${firstName} Ma, please sit calmly and breathe slowly. I am notifying ${guardian.name} immediately.`,
      },
      English: {
        text: `${firstName} ji, please sit down gently and take slow, steady breaths. You are not alone. I am immediately notifying ${guardian.name} via ${guardian.emergencyPreference} so they can reach you right away.`,
        phonetic: `${firstName} ji, please sit down gently and take slow, steady breaths. You are not alone. I am immediately notifying ${guardian.name} via ${guardian.emergencyPreference} so they can reach you right away.`,
      },
    };
    const chosen = emergencyMap[lang];
    return {
      replyText: chosen.text,
      phoneticSpeechText: chosen.phonetic,
      translationHint: chosen.translationHint,
      isEmergency: true,
      guardianQuietNote: `URGENT ESCALATION: ${parent.name} mentioned distress ("${cleanInput}"). Immediate ${guardian.emergencyPreference} alert triggered for ${guardian.name} (${guardian.phone}).`,
      outcome: 'Emergency Escalated',
    };
  }

  // 2. PLAY MUSIC / SONGS REQUEST (YouTube, Spotify, Google + In-App Audio)
  if (MUSIC_KEYWORDS.some((kw) => lower.includes(kw))) {
    const musicAction = buildMusicAction(cleanInput, lang);
    const musicMap: Record<RegionalLanguage, LocalizedSpeechBlock> = {
      Telugu: {
        text: `తప్పకుండా ${firstName} అమ్మగారు! "${musicAction.query}" కోసం సంగీతం సిద్ధం చేశాను. క్రింద ఉన్న YouTube, Spotify లేదా Google బటన్ నొక్కి ఆనందంగా వినండి.`,
        phonetic: `Tappakunda ${firstName} Ammagaru! ${musicAction.query} kosam sangeetam siddham chesanu. Kinda unna YouTube, Spotify leda Google button nokki anandanga vinandi.`,
        translationHint: `Certainly! I prepared "${musicAction.query}" for you — tap YouTube, YouTube Music, Spotify, Google, or Play In-App Melody below.`,
      },
      Hindi: {
        text: `ज़रूर ${firstName} जी! मैंने "${musicAction.query}" के लिए संगीत तैयार कर दिया है। नीचे YouTube, Spotify या Google से तुरंत चलाकर आनंद लें।`,
        phonetic: `Zaroor ${firstName} ji! Maine ${musicAction.query} ke liye sangeet taiyar kar diya hai. Neeche YouTube, Spotify ya Google se turant chalakar aanand len.`,
        translationHint: `Of course! Ready to play "${musicAction.query}" via YouTube, YouTube Music, Spotify, Google, or In-App Melody below.`,
      },
      Tamil: {
        text: `நிச்சயமாக ${firstName} அம்மா! "${musicAction.query}" பாடல்களைத் தயார் செய்துவிட்டேன். கீழே உள்ள YouTube, Spotify அல்லது Google வழியாகக் கேட்டு மகிழுங்கள்.`,
        phonetic: `Nichayamaga ${firstName} Amma! ${musicAction.query} paadalgalai thayar seythuvitten. Keezhe ulla YouTube, Spotify alladhu Google vazhiyaga kettu magizhungal.`,
        translationHint: `Certainly! Ready to play "${musicAction.query}" via YouTube, Spotify, Google, or In-App Melody below.`,
      },
      Kannada: {
        text: `ಖಂಡಿತ ${firstName} ಅಮ್ಮ! "${musicAction.query}" ಹಾಡುಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿದ್ದೇನೆ. ಕೆಳಗಿನ YouTube, Spotify ಅಥವಾ Google ಬಟನ್ ಒತ್ತಿ ಕೇಳಿ ಆನಂದಿಸಿ.`,
        phonetic: `Khandita ${firstName} Amma! ${musicAction.query} haadugalannu siddhapadisiddene. Kelagina YouTube, Spotify athava Google button otti keli aanandisi.`,
        translationHint: `Certainly! Prepared "${musicAction.query}" for you on YouTube, Spotify, Google, and In-App Melody below.`,
      },
      Marathi: {
        text: `नक्कीच ${firstName} आई! "${musicAction.query}" साठी गाणी तयार आहेत. खालील YouTube, Spotify किंवा Google वरून लगेच ऐका.`,
        phonetic: `Nakkich ${firstName} Aai! ${musicAction.query} sathi gaani taiyar aahet. Khalil YouTube, Spotify kinva Google varun lagech aika.`,
        translationHint: `Certainly! Prepared "${musicAction.query}" on YouTube, Spotify, Google, and In-App Melody below.`,
      },
      Bengali: {
        text: `অবশ্যই ${firstName} মা! "${musicAction.query}" গানগুলো তৈরি আছে। নিচে YouTube, Spotify বা Google থেকে এক ক্লিকে শুনে আনন্দ নিন।`,
        phonetic: `Oboshshoi ${firstName} Ma! ${musicAction.query} gangulo toiri ache. Niche YouTube, Spotify ba Google theke shune anondo nin.`,
        translationHint: `Certainly! Ready to play "${musicAction.query}" via YouTube, Spotify, Google, or In-App Melody below.`,
      },
      English: {
        text: `Certainly, ${firstName} ji! I have queued "${musicAction.query}" for you. Tap YouTube, YouTube Music, Spotify, Google, or play our soothing melody right here below.`,
        phonetic: `Certainly, ${firstName} ji! I have queued ${musicAction.query} for you. Tap YouTube, YouTube Music, Spotify, Google, or play our soothing melody right here below.`,
      },
    };
    const chosen = musicMap[lang];
    return {
      replyText: chosen.text,
      phoneticSpeechText: chosen.phonetic,
      translationHint: chosen.translationHint,
      isEmergency: false,
      outcome: 'Wellness Check Completed',
      musicAction,
    };
  }

  // 3. MISSED / FORGOTTEN MEDICATION — Warm, non-scolding, NEVER threatens
  if (MISSED_MED_KEYWORDS.some((kw) => lower.includes(kw))) {
    const missedMap: Record<RegionalLanguage, LocalizedSpeechBlock> = {
      Telugu: {
        text: `పర్వాలేదు ${firstName} అమ్మగారు, అలా మర్చిపోవడం అందరికీ సహజమే! కంగారు పడకండి — కొంచెం టిఫిన్ లేదా భోజనం తర్వాత గోరువెచ్చని నీళ్లతో ${medName} నిదానంగా వేసుకోండి.`,
        phonetic: `Parvaledu ${firstName} Ammagaru, ala marchipovadam andariki sahajame! Kangaru padakandi, konchem bhojanam tarvata goruvecchani neellatho ${medName} nidananga vesukondi.`,
        translationHint: `That is completely fine — forgetting happens to all of us! No rush at all; please take ${medName} calmly with warm water after a light bite.`,
      },
      Hindi: {
        text: `कोई बात नहीं ${firstName} जी, कभी-कभी भूल जाना बिल्कुल स्वाभाविक है! कोई जल्दी नहीं है — थोड़ा कुछ खाकर गुनगुने पानी के साथ आराम से ${medName} ले लीजिए।`,
        phonetic: `Koi baat nahi ${firstName} ji, kabhi kabhi bhool jana bilkul swabhavik hai! Koi jaldi nahi hai, thoda kuch khakar gungune paani ke saath aaram se ${medName} le lijiye.`,
        translationHint: `That is completely alright — forgetting happens to everyone! Take your time and have ${medName} with warm water after a light bite.`,
      },
      Tamil: {
        text: `பரவாயில்லை ${firstName} அம்மா, மறந்துபோவது இயல்புதான்! அவசரம் இல்லை — சிறிது உணவு சாப்பிட்ட பிறகு வெதுவெதுப்பான தண்ணீருடன் ${medName} நிதானமாக எடுத்துக்கொள்ளுங்கள்.`,
        phonetic: `Paravayillai ${firstName} Amma, maranthupovadhu iyalbuthaan! Avasaram illai, siridhu unavu saappitta piragu vedhuvedhuppaana thanneerudan ${medName} nidhanamaga eduthukollungal.`,
        translationHint: `No problem at all — forgetting happens naturally! No rush; please take ${medName} gently with warm water after eating.`,
      },
      Kannada: {
        text: `ಪರವಾಗಿಲ್ಲ ${firstName} ಅಮ್ಮ, ಮರೆತುಹೋಗುವುದು ಸಹಜವೇ! ಆತುರವಿಲ್ಲ — ಸ್ವಲ್ಪ ಆಹಾರ ಸೇವಿಸಿದ ನಂತರ ಉಗುರುಬೆಚ್ಚಗಿನ ನೀರಿನೊಂದಿಗೆ ${medName} ತೆಗೆದುಕೊಳ್ಳಿ.`,
        phonetic: `Paravagilla ${firstName} Amma, marethuhoguvudu sahajave! Aaturavilla, swalpa aahara sevisida nantara ugurubechagina neerinondige ${medName} tegedukolli.`,
        translationHint: `No worries at all — forgetting happens naturally! Take your time and have ${medName} with warm water.`,
      },
      Marathi: {
        text: `काही हरकत नाही ${firstName} आई, विसरणे अगदी स्वाभाविक आहे! घाई करू नका — थोडे खाऊन कोमट पाण्यासोबत आरामात ${medName} घ्या.`,
        phonetic: `Kahi harkat nahi ${firstName} Aai, visarane agdi swabhavik aahe! Ghaai karu naka, thode khaun komat panyasobat aaramat ${medName} ghya.`,
        translationHint: `No worries at all — forgetting is completely natural! Please take ${medName} calmly with warm water.`,
      },
      Bengali: {
        text: `কোনো ব্যাপার না ${firstName} মা, মাঝে মাঝে ভুলে যাওয়া খুব স্বাভাবিক! তাড়াহুড়ো করবেন না — হালকা কিছু খেয়ে কুসুম গরম জল দিয়ে আরামে ${medName} খেয়ে নিন।`,
        phonetic: `Kono byapar na ${firstName} Ma, majhe majhe bhule jawa khub shabhabik! Tarahuro korben na, halka kichu kheye kusum gorom jol diye arame ${medName} kheye nin.`,
        translationHint: `No problem at all — forgetting happens to everyone! Take your time and have ${medName} with warm water.`,
      },
      English: {
        text: `That is completely alright, ${firstName} ji — it happens to all of us sometimes! Whenever you feel comfortable in the next few minutes, please take ${medName} with a glass of warm water. There is no rush at all.`,
        phonetic: `That is completely alright, ${firstName} ji — it happens to all of us sometimes! Whenever you feel comfortable in the next few minutes, please take ${medName} with a glass of warm water. There is no rush at all.`,
      },
    };
    const chosen = missedMap[lang];
    return {
      replyText: chosen.text,
      phoneticSpeechText: chosen.phonetic,
      translationHint: chosen.translationHint,
      isEmergency: false,
      guardianQuietNote: `Gentle update for ${guardian.name}: ${parent.name} had not yet taken ${medName}. Reminded warmly in ${lang} without pressure.`,
      outcome: 'Gentle Reminder Logged',
    };
  }

  // 4. CONFIRMED MEDICATION TAKEN — Warm praise, NO unnecessary reminder to call children!
  if (CONFIRMED_MED_KEYWORDS.some((kw) => lower.includes(kw))) {
    const confirmedMap: Record<RegionalLanguage, LocalizedSpeechBlock> = {
      Telugu: {
        text: `చాలా సంతోషం ${firstName} అమ్మగారు! సమయానికి ${medName} వేసుకోవడం మీ ఆరోగ్యానికి ఎంతో మంచిది. మధ్యమధ్యలో గోరువెచ్చని నీళ్లు తాగుతూ హాయిగా విశ్రాంతి తీసుకోండి.`,
        phonetic: `Chaala santosham ${firstName} Ammagaru! Samayaniki ${medName} vesukovadam mee arogyaniki entho manchidi. Madhyamadhyalo goruvecchani neellu taagutu haayiga vishranti tisukondi.`,
        translationHint: `Wonderful to hear! Taking ${medName} on time keeps your health steady. Please sip warm water and rest comfortably.`,
      },
      Hindi: {
        text: `बहुत बढ़िया ${firstName} जी! समय पर ${medName} लेना आपकी सेहत के लिए बहुत अच्छा है। थोड़ा गुनगुना पानी पीते रहिए और आराम कीजिए।`,
        phonetic: `Bahut badhiya ${firstName} ji! Samay par ${medName} lena aapki sehat ke liye bahut accha hai. Thoda gunguna paani peete rahiye aur aaram kijiye.`,
        translationHint: `Wonderful! Taking ${medName} on time is great for your health. Keep sipping warm water and stay comfortable.`,
      },
      Tamil: {
        text: `மிகவும் மகிழ்ச்சி ${firstName} அம்மா! நேரத்திற்கு ${medName} எடுத்துக்கொள்வது உங்கள் ஆரோக்கியத்திற்கு மிகவும் நல்லது. தண்ணீர் குடித்து அமைதியாக ஓய்வெடுங்கள்.`,
        phonetic: `Migavum magizhchi ${firstName} Amma! Nerathirku ${medName} eduthukolvadhu ungal aarokkiyathirku migavum nalladhu. Thanneer kudithu amaithiyaga oyvedungal.`,
        translationHint: `So glad to hear! Taking ${medName} on time keeps you feeling steady. Sip warm water and rest well.`,
      },
      Kannada: {
        text: `ತುಂಬಾ ಸಂತೋಷ ${firstName} ಅಮ್ಮ! ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ${medName} ತೆಗೆದುಕೊಳ್ಳುವುದು ಆರೋಗ್ಯಕ್ಕೆ ತುಂಬಾ ಒಳ್ಳೆಯದು. ಸ್ವಲ್ಪ ಬೆಚ್ಚಗಿನ ನೀರು ಕುಡಿದು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ.`,
        phonetic: `Tumba santosha ${firstName} Amma! Samayakke sariyagi ${medName} tegedukolluvudu arogyakke tumba olleyadu. Swalpa bechagina neeru kudidu vishranti padeyiri.`,
        translationHint: `Very glad to hear! Taking ${medName} on time supports your health. Enjoy warm water and rest comfortably.`,
      },
      Marathi: {
        text: `खूप छान ${firstName} आई! वेळेवर ${medName} घेतल्याने तुमची तब्येत छान राहते. थोडे कोमट पाणी प्या आणि आरामात बसा.`,
        phonetic: `Khoop chhan ${firstName} Aai! Velevar ${medName} ghetlyane tumchi tabyet chhan rahate. Thode komat paani pya aani aaramat basa.`,
        translationHint: `Wonderful! Taking ${medName} on time keeps your health steady. Have some warm water and relax.`,
      },
      Bengali: {
        text: `খুব ভালো ${firstName} মা! সময়মতো ${medName} খাওয়া আপনার শরীরের জন্য খুব ভালো। একটু হালকা গরম জল খান আর আরামে বিশ্রাম নিন।`,
        phonetic: `Khub bhalo ${firstName} Ma! Shomoymoto ${medName} khawa apnar shorirer jonno khub bhalo. Ektu halka gorom jol khan aar arame bishram nin.`,
        translationHint: `Wonderful! Taking ${medName} on time keeps your energy steady. Sip warm water and rest comfortably.`,
      },
      English: {
        text: `Wonderful to hear that, ${firstName} ji! Taking ${medName} on time keeps your energy steady all day. Please keep sipping warm water and enjoy a peaceful rest.`,
        phonetic: `Wonderful to hear that, ${firstName} ji! Taking ${medName} on time keeps your energy steady all day. Please keep sipping warm water and enjoy a peaceful rest.`,
      },
    };
    const chosen = confirmedMap[lang];
    return {
      replyText: chosen.text,
      phoneticSpeechText: chosen.phonetic,
      translationHint: chosen.translationHint,
      isEmergency: false,
      guardianQuietNote: `Confirmed: ${parent.name} took ${medName} on schedule and sounded comfortable.`,
      outcome: 'Medicine Confirmed',
    };
  }

  // 5. FEELING LONELY OR EXPLICITLY ASKING FOR CHILDREN — ONLY place where calling children is gently suggested!
  if (
    LONELY_OR_FAMILY_KEYWORDS.some((kw) => lower.includes(kw)) ||
    lower.includes(guardian.name.split(' ')[0].toLowerCase())
  ) {
    const familyMap: Record<RegionalLanguage, LocalizedSpeechBlock> = {
      Telugu: {
        text: `మీ మనసు నాకు అర్థమైంది ${firstName} అమ్మగారు — పిల్లల గొంతు వింటే కలిగే ఆనందం మరెందులోనూ ఉండదు. ${guardian.name} గారికి మీతో మాట్లాడాలని సందేశం ఉంచాను. మీకు వీలైతే ఇప్పుడే ${guardian.name} గారికి ఒక ఫోన్ చేయండి, వారు ఎంతో సంతోషిస్తారు!`,
        phonetic: `Mee manasu naaku arthamaindi ${firstName} Ammagaru. Pillala gonthu vinte kalige aanandam marendulonu undadu. ${guardian.name} gariki meetho matladalani sandesham unchanu. Meeku veelaithe ippude ${guardian.name} gariki oka phone cheyandi.`,
        translationHint: `I understand how you feel — nothing compares to hearing your children's voice. I saved a note for ${guardian.name}, and you can tap below to call ${guardian.name} right now!`,
      },
      Hindi: {
        text: `मैं आपकी भावना समझती हूँ ${firstName} जी — अपने बच्चों की आवाज़ सुनने जैसी खुशी और कहीं नहीं मिलती। मैंने ${guardian.name} जी के लिए प्यार भरा संदेश रख दिया है। आप चाहें तो अभी उन्हें कॉल भी कर सकती हैं!`,
        phonetic: `Main aapki bhavna samajhti hoon ${firstName} ji. Apne bacchon ki aawaz sunne jaisi khushi aur kahin nahi milti. Maine ${guardian.name} ji ke liye pyar bhara sandesh rakh diya hai. Aap chahein to abhi unhe call kar sakti hain.`,
        translationHint: `I completely understand — nothing replaces hearing your children's voice. I left a note for ${guardian.name}, and you can also call them right below!`,
      },
      Tamil: {
        text: `உங்கள் உணர்வை நான் புரிந்துகொள்கிறேன் ${firstName} அம்மா — பிள்ளைகளின் குரலைக் கேட்பது போல் மகிழ்ச்சி எதுவுமில்லை. ${guardian.name} அவர்களுக்கு தகவல் வைத்துள்ளேன். விருப்பப்பட்டால் இப்போதே அவர்களுக்கு அழைக்கலாம்!`,
        phonetic: `Ungal unarvai naan purindhukolgiren ${firstName} Amma. Pillaigalin kuralai ketpadhu pol magizhchi edhuvumillai. ${guardian.name} avargalukku thagaval vaithullen. Ippodhe avargalukku azhaikkalam.`,
        translationHint: `I understand completely — hearing your family brings real warmth. I left a note for ${guardian.name}, and you can call them right below.`,
      },
      Kannada: {
        text: `ನಿಮ್ಮ ಭಾವನೆ ನನಗೆ ಅರ್ಥವಾಗುತ್ತದೆ ${firstName} ಅಮ್ಮ — ಮಕ್ಕಳ ಧ್ವನಿ ಕೇಳುವ ಸಂತೋಷವೇ ಬೇರೆ. ${guardian.name} ಅವರಿಗೆ ಸಂದೇಶ ಇಟ್ಟಿದ್ದೇನೆ. ಬೇಕಿದ್ದರೆ ಈಗಲೇ ಅವರಿಗೆ ಕರೆ ಮಾಡಿ ಮಾತನಾಡಿ!`,
        phonetic: `Nimma bhavane nanage arthavaguttade ${firstName} Amma. Makkala dhwani keluva santoshave bere. ${guardian.name} avarige sandesha ittiddene. Bekiddare eegale avarige kare maadi matanadi.`,
        translationHint: `I understand — hearing your children's voice is special. I left a note for ${guardian.name}, and you can call them below.`,
      },
      Marathi: {
        text: `तुमच्या भावना मला समजतात ${firstName} आई — मुलांचा आवाज ऐकण्यासारखा आनंद कशातच नाही. मी ${guardian.name} यांना निरोप ठेवला आहे, आणि तुम्ही आत्ताही त्यांना फोन करू शकता!`,
        phonetic: `Tumchya bhavna mala samajtat ${firstName} Aai. Mulancha aawaz aikanyasarkha aanand kashatach nahi. Mee ${guardian.name} yanna nirop thevla aahe, aani tumhi aatahi tyanna phone karu shakta.`,
        translationHint: `I understand — nothing compares to hearing your children. I left a note for ${guardian.name}, and you can call them below.`,
      },
      Bengali: {
        text: `আমি আপনার মনের কথা বুঝতে পারছি ${firstName} মা — সন্তানদের গলা শোনার আনন্দের তুলনা হয় না। আমি ${guardian.name}-এর জন্য বার্তা রেখেছি, আর আপনি চাইলে এখনই ওঁকে ফোন করতে পারেন!`,
        phonetic: `Ami apnar moner kotha bujhte parchi ${firstName} Ma. Shontander gola shonar anonder tulona hoy na. Ami ${guardian.name} er jonno barta rekhechi, aar apni chaile ekhoni phone korte paren.`,
        translationHint: `I understand completely — nothing replaces hearing your children's voice. I saved a note for ${guardian.name}, and you can call them below.`,
      },
      English: {
        text: `I completely understand, ${firstName} ji — nothing compares to hearing your children’s voice. I have saved a warm note for ${guardian.name}, and you can also call ${guardian.name} right now using the button below.`,
        phonetic: `I completely understand, ${firstName} ji — nothing compares to hearing your children's voice. I have saved a warm note for ${guardian.name}, and you can also call ${guardian.name} right now using the button below.`,
      },
    };
    const chosen = familyMap[lang];
    return {
      replyText: chosen.text,
      phoneticSpeechText: chosen.phonetic,
      translationHint: chosen.translationHint,
      isEmergency: false,
      guardianQuietNote: `Family note: ${parent.name} expressed wanting to speak with ${guardian.name}.`,
      outcome: 'Wellness Check Completed',
      showFamilyCallCard: true,
    };
  }

  // 6. FOOD & DIET — Remembers Allergies, Foods to Avoid, and Uploaded Medical Report Cautions!
  if (FOOD_KEYWORDS.some((kw) => lower.includes(kw))) {
    const mentionsAllergen = parent.allergies.find((a) =>
      lower.includes(a.toLowerCase())
    );
    const cautionClause = mentionsAllergen
      ? `Caution: Your profile notes a ${mentionsAllergen} allergy — please avoid ${mentionsAllergen} completely.`
      : allergyList
      ? `Remembering your allergy to ${allergyList} and avoiding ${avoidList.toLowerCase()}.`
      : `Keeping it light and avoiding ${avoidList.toLowerCase()}.`;

    const foodMap: Record<RegionalLanguage, LocalizedSpeechBlock> = {
      Telugu: {
        text: `${firstName} అమ్మగారు, మీ ఆరోగ్య వివరాలను గుర్తుంచుకుని చెబుతున్నాను — ${
          allergyList ? `${allergyList} అలర్జీని దృష్టిలో ఉంచుకుని, ` : ''
        }${avoidList} దూరంగా ఉంచి, మెత్తని పెసరపప్పు కిచిడీ, ఇడ్లీ లేదా సొరకాయ కూరతో మజ్జిగ తీసుకోవడం చాలా హాయిగా ఉంటుంది.`,
        phonetic: `${firstName} Ammagaru, mee arogya vivaralanu gurtunchukoni chebutunnanu. ${
          allergyList ? `${allergyList} allergy ni drushtilo unchukoni, ` : ''
        }mettani pesarapappu khichdi, idli leda sorakaya kooratho majjiga tisukovadam chaala haayiga untundi.`,
        translationHint: `Keeping your health records in mind (${cautionClause}), soft moong dal khichdi, steamed idli, or bottle gourd curry with buttermilk will feel light and gentle.`,
      },
      Hindi: {
        text: `${firstName} जी, आपकी सेहत और एलर्जी (${allergyList || 'कोई नहीं'}) का ध्यान रखते हुए — मूंग दाल खिचड़ी, नरम इडली या लौकी की सब्ज़ी और हल्की छाछ बहुत आरामदायक रहेगी। कृपया ${avoidList} से बचें।`,
        phonetic: `${firstName} ji, aapki sehat aur allergy ka dhyan rakhte huye, moong dal khichdi, naram idli ya lauki ki sabzi aur halki chaas bahut aaramdayak rahegi.`,
        translationHint: `Keeping your records in mind (${cautionClause}), moong dal khichdi, soft idli, or lauki sabzi with light buttermilk is gentle and nourishing.`,
      },
      Tamil: {
        text: `${firstName} அம்மா, உங்கள் உடல்நல விவரங்களை நினைவில் வைத்துச் சொல்கிறேன் — ${
          allergyList ? `${allergyList} ஒவ்வாமையைத் தவிர்த்து, ` : ''
        }பாசிப்பருப்பு கிச்சடி, மென்மையான இட்லி அல்லது சுரைக்காய் கூட்டு மிகவும் இலகுவாக இருக்கும்.`,
        phonetic: `${firstName} Amma, ungal udalnala vivarangalai ninaivil vaithu solgiren. Paasiparuppu khichdi, menmaiyana idli alladhu suraikkai kootu migavum ilaguvaga irukkum.`,
        translationHint: `Remembering your health profile (${cautionClause}), moong dal khichdi, soft idli, or bottle gourd curry is gentle and soothing.`,
      },
      Kannada: {
        text: `${firstName} ಅಮ್ಮ, ನಿಮ್ಮ ಆರೋಗ್ಯದ ಮಾಹಿತಿಯನ್ನು ಗಮನದಲ್ಲಿಟ್ಟುಕೊಂಡು — ಹೆಸರುಬೇಳೆ ಕಿಚಡಿ, ಮೃದುವಾದ ಇಡ್ಲಿ ಅಥವಾ ಸೋರೆಕಾಯಿ ಪಲ್ಯ ಮತ್ತು ಮಜ್ಜಿಗೆ ತುಂಬಾ ಹಿತವಾಗಿರುತ್ತದೆ. ${avoidList} ಕಡಿಮೆ ಮಾಡಿ.`,
        phonetic: `${firstName} Amma, nimma arogyada mahitiyannu gamanadallittukondu, hesarubele khichdi, mruduvada idli athava sorekayi palya mattu majjige tumba hitavagiruttade.`,
        translationHint: `Remembering your health profile (${cautionClause}), moong dal khichdi, soft idli, or lauki curry with buttermilk is gentle.`,
      },
      Marathi: {
        text: `${firstName} आई, तुमच्या आरोग्याची आणि ॲलर्जीची काळजी घेऊन — मूग डाळ खिचडी, मऊ इडली किंवा दुधी भोपळ्याची भाजी आणि ताक खूप हलके आणि चांगले राहील.`,
        phonetic: `${firstName} Aai, tumchya arogyachi aani allergy chi kalji gheun, moog dal khichdi, mau idli kinva dudhi bhoplyachi bhaji aani taak khoop halke rahil.`,
        translationHint: `Remembering your health profile (${cautionClause}), moong dal khichdi, soft idli, or bottle gourd sabzi with buttermilk is light and nourishing.`,
      },
      Bengali: {
        text: `${firstName} মা, আপনার স্বাস্থ্যের কথা মনে রেখে বলছি — হালকা মুগ ডালের খিচুড়ি, নরম ইডলি বা লাউয়ের তরকারি আর ঘোল খুব আরামদায়ক হবে।`,
        phonetic: `${firstName} Ma, apnar shasther kotha mone rekhe bolchi, halka moog daler khichuri, norom idli ba lauyer torkari aar ghol khub aramdayok hobe.`,
        translationHint: `Remembering your health profile (${cautionClause}), light moong dal khichuri, soft idli, or bottle gourd curry is gentle.`,
      },
      English: {
        text: `Keeping your profile carefully in mind (${cautionClause}), a warm bowl of yellow moong dal khichdi, steamed idli, or bottle gourd curry with spiced buttermilk would be gentle and comforting today.`,
        phonetic: `Keeping your profile carefully in mind, a warm bowl of yellow moong dal khichdi, steamed idli, or bottle gourd curry with spiced buttermilk would be gentle and comforting today.`,
      },
    };
    const chosen = foodMap[lang];
    return {
      replyText: chosen.text,
      phoneticSpeechText: chosen.phonetic,
      translationHint: chosen.translationHint,
      isEmergency: false,
      outcome: 'Wellness Check Completed',
    };
  }

  // 7. MEDICAL HISTORY / UPLOADED REPORTS / KNEE OR REST — Cautious Memory!
  if (MEDICAL_REPORT_KEYWORDS.some((kw) => lower.includes(kw))) {
    const medMap: Record<RegionalLanguage, LocalizedSpeechBlock> = {
      Telugu: {
        text: `${firstName} అమ్మగారు, మీ మెడికల్ రిపోర్టులు మరియు ఆరోగ్య వివరాలు నేను జాగ్రత్తగా గుర్తుంచుకున్నాను (${reportNote}). దయచేసి శరీరానికి అలసట ఇవ్వకుండా, సాయంత్రం గోరువెచ్చని కాపడం పెట్టుకుని ప్రశాంతంగా విశ్రాంతి తీసుకోండి.`,
        phonetic: `${firstName} Ammagaru, mee medical reportlu mariyu arogya vivaralu nenu jagrattaga gurtunchukunnanu. Dayachesi shariraniki alasata ivvakunda, sayantram goruvecchani kapadam pettukoni prashantanga vishranti tisukondi.`,
        translationHint: `I carefully remember your medical history and uploaded reports (${reportNote}). Please rest gently and use a warm compress without straining.`,
      },
      Hindi: {
        text: `${firstName} जी, आपकी मेडिकल रिपोर्ट और सेहत का पूरा ध्यान मेरे पास सुरक्षित है (${reportNote})। कृपया ज़्यादा थकान न लें, शाम को हल्की गर्म सिंकाई करें और आराम से विश्राम करें।`,
        phonetic: `${firstName} ji, aapki medical report aur sehat ka poora dhyan mere paas surakshit hai. Kripya zyada thakan na len, shaam ko halki garam sinkai karen aur aaram se vishram karen.`,
        translationHint: `I carefully remember your medical reports and history (${reportNote}). Please avoid strain, try a warm compress, and rest well.`,
      },
      Tamil: {
        text: `${firstName} அம்மா, உங்கள் மருத்துவ அறிக்கைகள் மற்றும் உடல்நலக் குறிப்புகள் என் நினைவில் உள்ளன (${reportNote}). தயவுசெய்து சிரமப்படாமல் வெதுவெதுப்பான ஒத்தடம் கொடுத்து அமைதியாக ஓய்வெடுங்கள்.`,
        phonetic: `${firstName} Amma, ungal maruthuva arikkaihal en ninaivil ullana. Dayavuseythu siramappadamal vedhuvedhuppaana othadam koduthu amaithiyaga oyvedungal.`,
        translationHint: `I carefully remember your medical reports (${reportNote}). Please avoid strain and rest gently.`,
      },
      Kannada: {
        text: `${firstName} ಅಮ್ಮ, ನಿಮ್ಮ ವೈದ್ಯಕೀಯ ವರದಿಗಳು ಮತ್ತು ಆರೋಗ್ಯದ ಮಾಹಿತಿ ನನಗೆ ನೆನಪಿದೆ (${reportNote}). ದಯವಿಟ್ಟು ಹೆಚ್ಚು ಶ್ರಮಪಡದೆ ಬೆಚ್ಚಗಿನ ಶಾಖ ತೆಗೆದುಕೊಂಡು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ.`,
        phonetic: `${firstName} Amma, nimma vaidyakiya varadigalu nanage nenapide. Dayavittu hechu shramapadade bechagina shaka tegedukondu vishranti padeyiri.`,
        translationHint: `I remember your medical reports (${reportNote}). Please rest comfortably without straining.`,
      },
      Marathi: {
        text: `${firstName} आई, तुमचे वैद्यकीय अहवाल आणि काळजीच्या गोष्टी माझ्या लक्षात आहेत (${reportNote}). कृपया जास्त दगदग करू नका आणि संध्याकाळी हलका गरम शेक घेऊन आराम करा.`,
        phonetic: `${firstName} Aai, tumche vaidyakiya ahwal majhya lakshat aahet. Kripya jasta dagdag karu naka aani halaka garam shek gheun aaram kara.`,
        translationHint: `I remember your medical reports and cautions (${reportNote}). Please avoid overexertion and rest warmly.`,
      },
      Bengali: {
        text: `${firstName} মা, আপনার মেডিকেল রিপোর্ট ও স্বাস্থ্যের সতর্কতাগুলো আমার মনে আছে (${reportNote})। অনুগ্রহ করে বেশি পরিশ্রম করবেন না এবং হালকা গরম সেঁক নিয়ে বিশ্রাম করুন।`,
        phonetic: `${firstName} Ma, apnar medical report o shasther shotorkotagulo amar mone ache. Onugroho kore beshi porishrom korben na ebong halka gorom shek niye bishram korun.`,
        translationHint: `I remember your uploaded reports and cautions (${reportNote}). Please avoid strain and rest comfortably.`,
      },
      English: {
        text: `I carefully remember your medical history and uploaded reports (${reportNote}), ${firstName} ji. Please avoid unnecessary strain, try a gentle warm compress in the evening, and rest comfortably.`,
        phonetic: `I carefully remember your medical history and uploaded reports, ${firstName} ji. Please avoid unnecessary strain, try a gentle warm compress in the evening, and rest comfortably.`,
      },
    };
    const chosen = medMap[lang];
    return {
      replyText: chosen.text,
      phoneticSpeechText: chosen.phonetic,
      translationHint: chosen.translationHint,
      isEmergency: false,
      guardianQuietNote: `Wellness note: ${parent.name} asked about comfort/health records; advised gentle rest aligned with uploaded reports.`,
      outcome: 'Wellness Check Completed',
    };
  }

  // 8. DEFAULT WARM REGIONAL REPLY — Speaks in parent's preferred language, uses ONLY aiName, NO unprompted family call nudge!
  const defaultMap: Record<RegionalLanguage, LocalizedSpeechBlock> = {
    Telugu: {
      text: `మీరు చెప్పింది విన్నాను ${firstName} అమ్మగారు. నేను మీ ${aiName}, ఎప్పుడూ మీతో తెలుగులో ప్రశాంతంగా మాట్లాడటానికి సిద్ధంగా ఉన్నాను. మీకు ఏదైనా పాట వినాలనిపించినా, ఆహారం లేదా మందుల గురించి అడగాలనిపించినా నిరభ్యంతరంగా చెప్పండి!`,
      phonetic: `Meeru cheppindi vinnanu ${firstName} Ammagaru. Nenu mee ${aiName}, eppudu meetho Telugulo prashantanga matladataniki siddhanga unnanu. Meeku edaina paata vinalanipinchina, aaharam leda mandula gurinchi adagalanipinchina cheppandi!`,
      translationHint: `I heard you warmly, ${firstName} ji. I am ${aiName}, always here to talk with you in Telugu — ask me for music, gentle food ideas, or medicine reminders anytime!`,
    },
    Hindi: {
      text: `जी ${firstName} जी, मैंने आपकी बात ध्यान से सुनी। मैं ${aiName} हूँ और हमेशा आपके साथ हिन्दी में आराम से बात करने के लिए यहाँ हूँ। अगर कोई गाना सुनना हो या सेहत के बारे में पूछना हो तो बेझिझक बताइए!`,
      phonetic: `Ji ${firstName} ji, maine aapki baat dhyan se suni. Main ${aiName} hoon aur hamesha aapke saath Hindi mein aaram se baat karne ke liye yahan hoon. Agar koi gaana sunna ho ya sehat ke baare mein poochhna ho to batayiye!`,
      translationHint: `I listened carefully, ${firstName} ji. I am ${aiName}, always here to chat in Hindi — ask for songs, diet tips, or reminders anytime!`,
    },
    Tamil: {
      text: `நீங்கள் சொன்னதைக் கேட்டேன் ${firstName} அம்மா. நான் உங்கள் ${aiName}, எப்போதும் தமிழில் அன்பாகப் பேசத் தயாராக இருக்கிறேன். பாடல் கேட்க வேண்டுமா அல்லது வேறு ஏதேனும் உதவி வேண்டுமா, தயங்காமல் கேளுங்கள்!`,
      phonetic: `Neengal sonnadhai ketten ${firstName} Amma. Naan ungal ${aiName}, eppodhum Tamilil anbaga pesa thayaraga irukkiren. Paadal ketka venduma alladhu udhavi venduma, thayangamal kelungal!`,
      translationHint: `I heard you warmly, ${firstName} Amma. I am ${aiName}, always ready to speak with you in Tamil — ask for music or assistance anytime!`,
    },
    Kannada: {
      text: `ನೀವು ಹೇಳಿದ್ದನ್ನು ಕೇಳಿದೆ ${firstName} ಅಮ್ಮ. ನಾನು ನಿಮ್ಮ ${aiName}, ಯಾವಾಗಲೂ ಕನ್ನಡದಲ್ಲಿ ಪ್ರೀತಿಯಿಂದ ಮಾತನಾಡಲು ಸಿದ್ಧನಾಗಿದ್ದೇನೆ. ನಿಮಗೆ ಯಾವುದಾದರೂ ಹಾಡು ಕೇಳಬೇಕಿದ್ದರೆ ಅಥವಾ ಸಹಾಯ ಬೇಕಿದ್ದರೆ ಕೇಳಿ!`,
      phonetic: `Neevu heliddannu kelide ${firstName} Amma. Naanu nimma ${aiName}, yavagalu Kannadadalli preetiyinda matanadalu siddhanagiddene. Haadu kelabekiddare athava sahaya bekiddare keli!`,
      translationHint: `I listened warmly, ${firstName} Amma. I am ${aiName}, always ready to speak with you in Kannada — ask for music or help anytime!`,
    },
    Marathi: {
      text: `मी तुमचे बोलणे ऐकले ${firstName} आई. मी तुमची ${aiName}, नेहमी तुमच्याशी मराठीत प्रेमाने बोलायला तयार आहे. तुम्हाला कोणते गाणे ऐकायचे असेल किंवा काही विचारायचे असेल तर नक्की सांगा!`,
      phonetic: `Mee tumche bolane aikle ${firstName} Aai. Mee tumchi ${aiName}, nehmi tumchyashi Marathit premane bolayla taiyar aahe. Tumhala konte gaane aikayche asel tar nakki sanga!`,
      translationHint: `I heard you warmly, ${firstName} Aai. I am ${aiName}, always here in Marathi — ask for songs or help anytime!`,
    },
    Bengali: {
      text: `আপনার কথা মন দিয়ে শুনলাম ${firstName} মা। আমি আপনার ${aiName}, সবসময় বাংলায় আপনার সাথে শান্তভাবে কথা বলতে প্রস্তুত আছি। কোনো গান শুনতে চাইলে বা কিছু জানতে চাইলে নিশ্চিন্তে বলুন!`,
      phonetic: `Apnar kotha mon diye shunlam ${firstName} Ma. Ami apnar ${aiName}, shobshomoy Banglay apnar shathe shantobhabe kotha bolte prostut achi. Kono gaan shunte chaile bolun!`,
      translationHint: `I listened carefully, ${firstName} Ma. I am ${aiName}, always here to talk in Bengali — ask for songs or help anytime!`,
    },
    English: {
      text: `Thank you for sharing with me, ${firstName} ji. I am ${aiName}, always here listening patiently. Let me know anytime if you would like to play soothing songs, check your medicines, or ask about light meals.`,
      phonetic: `Thank you for sharing with me, ${firstName} ji. I am ${aiName}, always here listening patiently. Let me know anytime if you would like to play soothing songs, check your medicines, or ask about light meals.`,
    },
  };
  const chosen = defaultMap[lang];
  return {
    replyText: chosen.text,
    phoneticSpeechText: chosen.phonetic,
    translationHint: chosen.translationHint,
    isEmergency: false,
    outcome: 'Wellness Check Completed',
  };
}

export interface ConversationTurnInput {
  sender: 'ai' | 'user';
  text: string;
}

export interface CompanionReplyResult extends GuardrailedReply {
  source: 'gemini' | 'offline';
  apiError?: string;
}

/**
 * Sends the user's message + conversation history + parent profile to the server-side
 * Gemini endpoint (/api/companion-chat) so the AI truly understands any topic and holds
 * a natural, tailored conversation. Falls back seamlessly to offline demo responses if
 * GEMINI_API_KEY is not configured.
 */
export async function requestCompanionReply(
  userInput: string,
  parent: ParentProfile,
  guardian: GuardianProfile,
  history: ConversationTurnInput[] = [],
  options?: { contextMedication?: string; mode?: 'companion' | 'call' | 'qa' }
): Promise<CompanionReplyResult> {
  const clean = userInput.trim();
  if (!clean) {
    return {
      ...generateCompanionReply('', parent, guardian, options?.contextMedication),
      source: 'offline',
    };
  }

  try {
    const response = await fetch('/api/companion-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: clean,
        history: history.slice(-10),
        contextMedication: options?.contextMedication,
        mode: options?.mode || 'companion',
        parent: {
          name: parent.name,
          age: parent.age,
          language: parent.language,
          companionName: parent.companionName,
          medications: parent.medications.map((m) => ({
            name: m.name,
            dosage: m.dosage,
            timing: m.timing,
            purpose: m.purpose,
          })),
          foodsToAvoid: parent.foodsToAvoid,
          allergies: parent.allergies,
          medicalHistory: parent.medicalHistory,
          medicalReports: (parent.medicalReports || []).map((r) => ({
            title: r.title,
            aiAnalysis: r.aiAnalysis,
            cautions: r.cautions,
          })),
        },
        guardian: {
          name: guardian.name,
          relationship: guardian.relationship,
          phone: guardian.phone,
          emergencyPreference: guardian.emergencyPreference,
        },
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      offlineMode?: boolean;
      error?: string;
      replyText?: string;
      phoneticSpeechText?: string;
      translationHint?: string;
      isEmergency?: boolean;
      guardianQuietNote?: string;
      outcome?: GuardrailedReply['outcome'];
      musicQuery?: string;
      showFamilyCallCard?: boolean;
    };

    if (response.ok && data.replyText) {
      return {
        replyText: data.replyText,
        phoneticSpeechText: data.phoneticSpeechText || data.replyText,
        translationHint: data.translationHint || undefined,
        isEmergency: Boolean(data.isEmergency),
        guardianQuietNote: data.guardianQuietNote || undefined,
        outcome: data.outcome || 'Wellness Check Completed',
        musicAction: data.musicQuery
          ? buildMusicAction(data.musicQuery, parent.language)
          : undefined,
        showFamilyCallCard: Boolean(data.showFamilyCallCard),
        source: 'gemini',
      };
    }

    if (data.offlineMode) {
      return {
        ...generateCompanionReply(clean, parent, guardian, options?.contextMedication),
        source: 'offline',
      };
    }

    const fallback = generateCompanionReply(clean, parent, guardian, options?.contextMedication);
    return {
      ...fallback,
      source: 'offline',
      apiError: data.error || 'Could not reach the live AI conversation service right now.',
    };
  } catch {
    return {
      ...generateCompanionReply(clean, parent, guardian, options?.contextMedication),
      source: 'offline',
    };
  }
}

/**
 * Analyses an uploaded medical report or scan and remembers cautions for the AI.
 */
export function analyzeMedicalReport(
  title: string,
  fileName: string,
  parent: ParentProfile
): Omit<MedicalReportMedia, 'id' | 'uploadedAt' | 'dataUrl' | 'fileType'> {
  const lower = `${title} ${fileName}`.toLowerCase();
  const cautions: string[] = [];

  if (lower.includes('sugar') || lower.includes('hba1c') || lower.includes('diabet')) {
    cautions.push('Prefer low-glycemic Indian meals and avoid refined sweets');
  }
  if (lower.includes('bp') || lower.includes('cardio') || lower.includes('ecg') || lower.includes('heart')) {
    cautions.push('Keep salt & pickle intake minimal; monitor morning BP tablets');
  }
  if (lower.includes('knee') || lower.includes('xray') || lower.includes('x-ray') || lower.includes('ortho') || lower.includes('mri') || lower.includes('scan')) {
    cautions.push('Avoid floor squatting or heavy stair climbs; suggest warm compress');
  }
  if (parent.allergies.length > 0) {
    cautions.push(`Strict allergy caution remembered: avoid ${parent.allergies.join(', ')}`);
  }
  if (cautions.length === 0) {
    cautions.push('General senior comfort: stay hydrated, eat light warm meals, and follow scheduled doses');
  }

  return {
    title: title.trim() || fileName,
    fileName,
    aiAnalysis: `Analyzed "${title.trim() || fileName}" for ${parent.name}. Key preferences and clinical cautions are now remembered by ${parent.companionName} during voice conversations and diet guidance.`,
    cautions,
  };
}

export function summarizePrescription(
  doctorName: string,
  reason: string,
  advice: string,
  parentName: string
): string {
  const cleanAdvice = advice.trim();
  const shortAdvice = cleanAdvice.length > 150 ? `${cleanAdvice.slice(0, 147)}...` : cleanAdvice;
  return `Post-visit digest for ${parentName} with ${doctorName} (${reason}): ${shortAdvice} Stored securely in the CareBridgeAI health vault for family reference.`;
}

/**
 * Gentle Web Audio API meditative tanpura drone + soothing Indian pentatonic raga melody player
 * so music plays immediately even offline!
 */
export class DevotionalAudioPlayer {
  private ctx: AudioContext | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private melodyTimer: number | null = null;

  startDrone(): void {
    try {
      this.stopDrone();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 1.0);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(130.81, ctx.currentTime);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(196.0, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      this.ctx = ctx;
      this.osc1 = osc1;
      this.osc2 = osc2;
      this.gain = gain;
    } catch {
      // ignore autoplay blocks
    }
  }

  /** Plays a gentle Raga Bhupali (pentatonic Indian flute-like) soothing melody in-app */
  startMelody(): void {
    this.startDrone();
    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66];
    let idx = 0;

    const playNote = () => {
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[idx % notes.length], this.ctx.currentTime);
        noteGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(0.055, this.ctx.currentTime + 0.18);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.15);
        osc.connect(noteGain);
        noteGain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 1.2);
        idx += 1;
      } catch {
        // ignore
      }
    };

    playNote();
    this.melodyTimer = window.setInterval(playNote, 1300);
  }

  stopDrone(): void {
    if (this.melodyTimer !== null) {
      window.clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
    try {
      if (this.gain && this.ctx) {
        this.gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.25);
      }
      const oldOsc1 = this.osc1;
      const oldOsc2 = this.osc2;
      const oldCtx = this.ctx;
      this.osc1 = null;
      this.osc2 = null;
      this.gain = null;
      this.ctx = null;
      setTimeout(() => {
        try {
          oldOsc1?.stop();
          oldOsc2?.stop();
          oldCtx?.close();
        } catch {
          // ignore
        }
      }, 280);
    } catch {
      // ignore
    }
  }
}
