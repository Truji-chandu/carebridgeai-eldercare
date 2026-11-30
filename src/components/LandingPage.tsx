import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  PhoneCall,
  Languages,
  FileHeart,
  Volume2,
  VolumeX,
  ArrowRight,
  X,
  ShieldCheck,
  HeartHandshake,
  Sparkles,
  Send,
  Music,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { IMAGE_ASSETS, SUPPORTED_LANGUAGES } from '../data/initialData';
import { RegionalLanguage, GuardianProfile, ParentProfile, VoiceTone } from '../types';
import {
  speakText,
  stopSpeaking,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  getLocalizedGreetingBlock,
  requestCompanionReply,
  BrowserSpeechRecognition,
} from '../utils/voiceEngine';

interface LandingPageProps {
  sampleParent: ParentProfile;
  sampleGuardian: GuardianProfile;
  onQuickDemoLogin: () => void;
  onSignUpComplete: (guardianName: string, email: string, phone: string) => void;
}

export function LandingPage({
  sampleParent,
  sampleGuardian,
  onQuickDemoLogin,
  onSignUpComplete,
}: LandingPageProps) {
  const [selectedLang, setSelectedLang] = useState<RegionalLanguage>(sampleParent.language);
  const [selectedVoice, setSelectedVoice] = useState<VoiceTone>(sampleParent.voiceTone);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [demoTranscript, setDemoTranscript] = useState<string>('');
  const [demoReply, setDemoReply] = useState<string>(
    `Tap the live voice microphone below to hear ${sampleParent.companionName} speak clearly in Telugu, Hindi, Tamil, Kannada, Marathi, Bengali, or English — zero API keys required.`
  );
  const [demoTranslation, setDemoTranslation] = useState<string>('');
  const [demoInput, setDemoInput] = useState('');
  const [voiceNote, setVoiceNote] = useState<string>('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Auth modal state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    setSelectedLang(sampleParent.language);
    setSelectedVoice(sampleParent.voiceTone);
  }, [sampleParent.language, sampleParent.voiceTone]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  const speakIfEnabled = (text: string, lang: RegionalLanguage, phonetic?: string) => {
    if (!soundEnabled) return;
    setIsSpeaking(true);
    speakText(
      text,
      lang,
      selectedVoice,
      () => {
        setIsSpeaking(false);
      },
      phonetic
    );
  };

  const handleSamplePrompt = async (spokenPrompt: string) => {
    setDemoTranscript(spokenPrompt);
    setDemoReply(`${sampleParent.companionName} is thinking...`);
    setDemoTranslation('');
    const previewParent: ParentProfile = {
      ...sampleParent,
      language: selectedLang,
      voiceTone: selectedVoice,
    };
    const response = await requestCompanionReply(spokenPrompt, previewParent, sampleGuardian, [], {
      mode: 'companion',
    });
    setDemoReply(response.replyText);
    setDemoTranslation(response.translationHint || '');
    speakIfEnabled(response.replyText, selectedLang, response.phoneticSpeechText);
  };

  const handlePlayGreeting = (lang: RegionalLanguage = selectedLang) => {
    const block = getLocalizedGreetingBlock(
      sampleParent.name,
      sampleParent.companionName,
      lang,
      sampleParent.medications[0]?.name || 'Telmisartan 40 mg'
    );
    setDemoTranscript(`Greeting in ${lang} (${selectedVoice})`);
    setDemoReply(block.text);
    setDemoTranslation(block.translationHint || '');
    speakIfEnabled(block.text, lang, block.phonetic);
  };

  const handleTryLiveMic = () => {
    setVoiceNote('');
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();

    if (!isSpeechRecognitionSupported()) {
      setVoiceNote(
        'Your browser does not support Speech Recognition. Playing live regional speech output instead — you can also type or tap a quick phrase below.'
      );
      handlePlayGreeting(selectedLang);
      return;
    }

    const recognition = createSpeechRecognition(selectedLang);
    if (!recognition) return;
    recognitionRef.current = recognition;

    setIsListening(true);
    setDemoTranscript(`Listening in ${selectedLang}...`);

    recognition.onresult = (event) => {
      const heard = event.results[0]?.[0]?.transcript || '';
      setIsListening(false);
      if (heard) {
        handleSamplePrompt(heard);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceNote(
        'Microphone access was unavailable. Playing regional Web Speech voice output directly.'
      );
      handlePlayGreeting(selectedLang);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleDemoTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoInput.trim()) return;
    handleSamplePrompt(demoInput.trim());
    setDemoInput('');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (authTab === 'signup') {
      if (!fullName.trim() || !email.trim()) {
        setAuthError('Please enter your name and email address to set up your family profile.');
        return;
      }
      onSignUpComplete(fullName.trim(), email.trim(), phone.trim() || '+91 98480 41290');
    } else {
      if (!email.trim() || !password.trim()) {
        setAuthError('Please enter your email and password, or use Quick Demo Login below.');
        return;
      }
      onQuickDemoLogin();
    }
  };

  return (
    <div className="min-h-screen carebridge-canvas text-[#142423] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F8F5EE]/92 backdrop-blur-md border-b border-[#E4DCCB]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-18 flex items-center justify-between gap-8">
          <a href="#top" className="shrink-0">
            <BrandLogo size="md" />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[15px] font-medium text-[#374F4D]">
            <a
              href="#capabilities"
              className="hover:text-[#0B5D5B] transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#languages"
              className="hover:text-[#0B5D5B] transition-colors whitespace-nowrap shrink-0"
            >
              Languages
            </a>
            <a
              href="#care-promise"
              className="hover:text-[#0B5D5B] transition-colors whitespace-nowrap shrink-0"
            >
              Care Guardrails
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#0B5D5B] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setShowAuthModal(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-[#0B5D5B] hover:bg-[#084645] text-[#F8F5EE] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login / Sign Up
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section: 2-column balanced split with Live Voice Mic */}
        <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Headline + Interactive Voice Mic */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <p className="text-sm font-semibold text-[#0B5D5B] tracking-wide">
                  Voice-First Indian Eldercare · Works on Basic Keypad Phones
                </p>

                <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.12] text-[#122221]">
                  Warm daily calls for your parents, in the language of home.
                </h1>

                <p className="text-lg leading-relaxed text-[#3B514F] max-w-xl">
                  CareBridgeAI gently calls your mother or father on their everyday keypad phone in
                  their mother tongue — reminding them of medicines, playing favourite songs, and
                  remembering medical cautions with warmth.
                </p>
              </div>

              {/* Interactive Try Live Voice Mic Console */}
              <div className="carebridge-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#122221]">
                      Try Live Voice Mic ({sampleParent.companionName})
                    </h2>
                    <p className="text-sm text-[#4D6361]">
                      Hear clear replies in any of 7 Indian languages &amp; voice models
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="landing-lang" className="sr-only">
                      Choose language
                    </label>
                    <select
                      id="landing-lang"
                      value={selectedLang}
                      onChange={(e) => {
                        const lang = e.target.value as RegionalLanguage;
                        setSelectedLang(lang);
                        handlePlayGreeting(lang);
                      }}
                      className="text-xs font-semibold bg-[#F5F0E6] border border-[#DDD4C1] rounded-lg px-2.5 py-2 text-[#142423] cursor-pointer"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.name} value={lang.name}>
                          {lang.name} ({lang.nativeLabel})
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Voice Model"
                      value={selectedVoice}
                      onChange={(e) => setSelectedVoice(e.target.value as VoiceTone)}
                      className="text-xs font-semibold bg-[#F5F0E6] border border-[#DDD4C1] rounded-lg px-2.5 py-2 text-[#142423] cursor-pointer"
                    >
                      <option value="Warm Indian Female">Warm Female</option>
                      <option value="Gentle Indian Male">Gentle Male</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        if (soundEnabled) stopSpeaking();
                        setSoundEnabled(!soundEnabled);
                      }}
                      aria-label={soundEnabled ? 'Mute voice output' : 'Enable voice output'}
                      className="p-2 rounded-lg border border-[#DDD4C1] bg-[#F5F0E6] text-[#142423] hover:bg-[#ECE4D4] transition-colors cursor-pointer"
                    >
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Central Mic Button & Soundwave */}
                <div className="flex flex-col sm:flex-row items-center gap-5 py-1">
                  <div className="relative flex items-center justify-center shrink-0">
                    {(isListening || isSpeaking) && (
                      <>
                        <span
                          className="absolute inset-0 rounded-full border-2 border-[#0B5D5B]/40 animate-voice-ring"
                          aria-hidden="true"
                        />
                        <span
                          className="absolute inset-0 rounded-full border-2 border-[#C4842D]/35 animate-voice-ring-delayed"
                          aria-hidden="true"
                        />
                      </>
                    )}
                    <button
                      type="button"
                      onClick={handleTryLiveMic}
                      className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer shadow-md ${
                        isListening
                          ? 'bg-[#B44434] text-white'
                          : 'bg-gradient-to-br from-[#0B5D5B] to-[#084745] hover:from-[#094D4B] hover:to-[#073B3A] text-[#F8F5EE]'
                      }`}
                      aria-label={isListening ? 'Stop listening' : 'Try Live Voice Mic'}
                    >
                      {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                    </button>
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
                    <button
                      type="button"
                      onClick={handleTryLiveMic}
                      className="text-base font-semibold text-[#0B5D5B] hover:underline cursor-pointer"
                    >
                      {isListening
                        ? `Listening in ${selectedLang} — tap to stop`
                        : isSpeaking
                        ? `${sampleParent.companionName} is speaking in ${selectedLang}...`
                        : 'Tap to Try Live Voice Mic'}
                    </button>
                    {demoTranscript && (
                      <p className="text-xs text-[#596E6C]">
                        Input: <span className="font-medium text-[#142423]">“{demoTranscript}”</span>
                      </p>
                    )}
                    <div className="text-[15px] leading-relaxed text-[#1B302E] bg-[#F8F5EE] border border-[#EAE2D1] rounded-xl px-4 py-3 space-y-1">
                      <p>{demoReply}</p>
                      {demoTranslation && selectedLang !== 'English' && (
                        <p className="text-xs text-[#596F6D] pt-1 border-t border-[#E6DEC9]">
                          {demoTranslation}
                        </p>
                      )}
                    </div>
                    {voiceNote && <p className="text-xs text-[#72592B]">{voiceNote}</p>}
                  </div>
                </div>

                {/* Quick clickable phrases + text tryout */}
                <div className="pt-2 border-t border-[#EFE9DC] space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePlayGreeting(selectedLang)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F3EDE1] hover:bg-[#E7DEC9] text-[#1A3331] transition-colors cursor-pointer"
                    >
                      Hear {selectedLang} Greeting
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSamplePrompt('I forgot to take my morning BP tablet')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F3EDE1] hover:bg-[#E7DEC9] text-[#1A3331] transition-colors cursor-pointer"
                    >
                      Test Missed Medicine
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSamplePrompt('Play devotional songs on YouTube')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F3EDE1] hover:bg-[#E7DEC9] text-[#1A3331] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Music className="w-3.5 h-3.5 text-[#0B5D5B]" />
                      <span>Play Songs</span>
                    </button>
                  </div>

                  <form onSubmit={handleDemoTextSubmit} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={demoInput}
                      onChange={(e) => setDemoInput(e.target.value)}
                      placeholder={`Type in ${selectedLang} or English to test live voice reply...`}
                      className="flex-1 px-3.5 py-2.5 text-sm bg-[#F8F5EE] border border-[#DDD4C1] rounded-xl text-[#142423] placeholder:text-[#6B7D7B]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-[#0B5D5B] hover:bg-[#084645] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Send</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Primary conversion action below demo */}
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onQuickDemoLogin}
                  className="px-6 py-3.5 rounded-xl bg-[#0B5D5B] hover:bg-[#084645] text-[#F8F5EE] text-base font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer shadow-xs"
                >
                  <span>Enter Interactive Family Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signup');
                    setShowAuthModal(true);
                  }}
                  className="px-6 py-3.5 rounded-xl border border-[#CFC5B1] bg-white hover:bg-[#F5F0E6] text-[#142423] text-base font-semibold transition-colors cursor-pointer"
                >
                  Create Family Account
                </button>
              </div>
            </div>

            {/* Right Column: Editorial Photography Anchor */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 min-h-[360px] lg:min-h-full rounded-2xl overflow-hidden border border-[#E4DCCB] bg-[#EAE3D5] shadow-sm">
                {!heroImgFailed ? (
                  <img
                    src={IMAGE_ASSETS.hero}
                    alt="Elderly Indian grandmother smiling warmly on a sunlit veranda while listening to a keypad phone"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#EAE3D5] to-[#DFD5C2]">
                    <PhoneCall className="w-12 h-12 text-[#0B5D5B] mb-3" />
                    <p className="font-display text-2xl text-[#142423]">
                      Warm Voice Companionship on Every Keypad Phone
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101F1E]/92 via-[#101F1E]/55 to-transparent p-6 sm:p-8 text-[#F8F5EE]">
                  <p className="text-xs font-semibold text-[#F2C97D] mb-1.5">
                    08:05 AM Automated Keypad Call · Telugu Voice
                  </p>
                  <p className="font-display text-xl sm:text-2xl leading-snug">
                    “నమస్కారం అమ్మగారు — ఉదయం టిఫిన్ చేసి, బీపీ టాబ్లెట్ వేసుకున్నారా?”
                  </p>
                  <p className="text-sm text-[#E5ECEB] mt-2">
                    No app install, no touchscreen confusion. Just a gentle familiar phone ring.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Clear Feature Cards */}
        <section id="capabilities" className="border-t border-[#E4DCCB] bg-white py-16 lg:py-20">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold text-[#0B5D5B]">Built for Indian Families</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#122221]">
                Three pillars of respectful, everyday eldercare
              </h2>
              <p className="text-base text-[#465C5A]">
                Designed around how Indian parents actually live — simple feature phones, regional
                languages, homestyle meals, and medical safety remembered in every conversation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="bg-[#F8F5EE] border border-[#E4DCCB] rounded-2xl p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#0B5D5B] text-[#F8F5EE] flex items-center justify-center">
                    <PhoneCall className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#5A6F6D]">01. Feature-Phone Ready</p>
                    <h3 className="font-display text-2xl font-semibold text-[#122221]">
                      Keypad Phone AI Calls
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[#3E5351]">
                      Pick any exact clock time for gentle calls straight to your parent’s basic
                      keypad phone. Every call logs a clear AI summary and full transcript for
                      guardians.
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-[#0B5D5B] pt-3 border-t border-[#E4DCCB]">
                  Zero internet or smartphone needed on the parent’s side
                </p>
              </article>

              <article className="bg-[#F8F5EE] border border-[#E4DCCB] rounded-2xl p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#0B5D5B] text-[#F8F5EE] flex items-center justify-center">
                    <Languages className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#5A6F6D]">02. Mother-Tongue Warmth</p>
                    <h3 className="font-display text-2xl font-semibold text-[#122221]">
                      Regional Language Voice Companion
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[#3E5351]">
                      Name your own AI companion and hear clear conversations in Telugu, Hindi,
                      Tamil, Kannada, Marathi, Bengali, or English — plus instant music &amp;
                      bhajans on request.
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-[#0B5D5B] pt-3 border-t border-[#E4DCCB]">
                  Warm Indian female, gentle male, or custom guardian voice
                </p>
              </article>

              <article className="bg-[#F8F5EE] border border-[#E4DCCB] rounded-2xl p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-[#0B5D5B] text-[#F8F5EE] flex items-center justify-center">
                    <FileHeart className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#5A6F6D]">03. Cautious Health Memory</p>
                    <h3 className="font-display text-2xl font-semibold text-[#122221]">
                      Diet &amp; Prescription Vault
                    </h3>
                    <p className="text-[15px] leading-relaxed text-[#3E5351]">
                      Upload medical reports, scans, and prescriptions so CareBridgeAI analyzes
                      allergies and clinical cautions automatically while suggesting gentle Indian
                      meal habits.
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-[#0B5D5B] pt-3 border-t border-[#E4DCCB]">
                  Organized checkups, scans, and daily logs in one view
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Regional Languages & Communication Guardrails */}
        <section id="languages" className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#0B5D5B]">7 Indian Languages Supported</p>
                <h2 className="font-display text-3xl font-semibold text-[#122221]">
                  Listen to a clear greeting in your parent’s mother tongue
                </h2>
              </div>

              <div className="divide-y divide-[#E4DCCB] border-t border-b border-[#E4DCCB]">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <div
                    key={lang.name}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#122221]">
                        {lang.name}{' '}
                        <span className="font-normal text-[#566C6A]">· {lang.nativeLabel}</span>
                      </p>
                      <p className="text-sm text-[#3F5452]">{lang.greetingSample}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLang(lang.name);
                        speakIfEnabled(lang.greetingSample, lang.name, lang.phoneticSample);
                      }}
                      className="self-start sm:self-center px-3.5 py-2 rounded-lg border border-[#D4CBB7] bg-white hover:bg-[#F4EFE4] text-xs font-semibold text-[#0B5D5B] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Hear Sample</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div id="care-promise" className="lg:col-span-5 space-y-6">
              <div className="carebridge-card rounded-2xl p-7 space-y-5">
                <div className="w-11 h-11 rounded-xl bg-[#EAF4F3] text-[#0B5D5B] flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#122221]">
                  Respectful AI Communication Guardrails
                </h3>
                <ul className="space-y-4 text-[15px] text-[#394E4C]">
                  <li className="space-y-1">
                    <p className="font-semibold text-[#122221]">Never scolds or threatens</p>
                    <p className="text-sm leading-relaxed">
                      Never says “If you don’t take your medicine, I will tell your children.”
                      Politely reminds the parent at their own pace and quietly logs a note.
                    </p>
                  </li>
                  <li className="space-y-1">
                    <p className="font-semibold text-[#122221]">Remembers medical cautions</p>
                    <p className="text-sm leading-relaxed">
                      Analyzes uploaded reports, scans, allergies, and foods to avoid so every reply
                      stays safe and attentive.
                    </p>
                  </li>
                  <li className="space-y-1">
                    <p className="font-semibold text-[#122221]">Thoughtful family connection</p>
                    <p className="text-sm leading-relaxed">
                      Gently suggests calling children only when a parent feels lonely or asks to
                      speak with them — never repetitively or intrusively.
                    </p>
                  </li>
                </ul>
              </div>

              <div
                id="how-it-works"
                className="bg-gradient-to-br from-[#0B5D5B] to-[#084544] text-[#F8F5EE] rounded-2xl p-7 space-y-4 shadow-sm"
              >
                <HeartHandshake className="w-7 h-7 text-[#F2C97D]" />
                <h3 className="font-display text-2xl font-semibold">
                  Ready in under two minutes
                </h3>
                <p className="text-sm leading-relaxed text-[#DDEEEE]">
                  Explore CareBridgeAI right now with realistic Indian eldercare profiles, live
                  keypad phone call simulation, medical scan analysis, and regional voice output.
                </p>
                <button
                  type="button"
                  onClick={onQuickDemoLogin}
                  className="w-full py-3 px-4 rounded-xl bg-[#F8F5EE] hover:bg-white text-[#0B5D5B] font-semibold text-sm transition-colors cursor-pointer"
                >
                  Quick Demo Login (1-Click)
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer with subtle Offline Demo Mode notice */}
      <footer className="border-t border-[#E4DCCB] bg-white">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#546A68]">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span aria-hidden="true">·</span>
            <span>Dignified voice-first eldercare for Indian families</span>
          </div>
          <p className="text-xs text-[#5E6E6C]">
            Running in Offline Voice Demo Mode — Add API key in .env for Cloud Telephony
          </p>
        </div>
      </footer>

      {/* Login / Sign Up Modal */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 bg-[#12201F]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <div className="bg-white border border-[#E4DCCB] rounded-2xl w-full max-w-md p-6 sm:p-7 space-y-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="auth-modal-title"
                  className="font-display text-2xl font-semibold text-[#122221]"
                >
                  Welcome to CareBridgeAI
                </h2>
                <p className="text-sm text-[#4D6361] mt-1">
                  Enter instantly with demo family data or create your own profile.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-[#546A68] hover:bg-[#F5F0E6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#EAF4F3] border border-[#CBE0DE] rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#094C4A]">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Fastest way to explore CareBridgeAI</span>
              </div>
              <p className="text-xs text-[#315554] leading-relaxed">
                Pre-loaded with Lakshmi Devi (68, Telugu Keypad Phone) &amp; Guardian Arjun Rao
                (Son), call logs, medical reports, and prescription vault.
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  onQuickDemoLogin();
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#0B5D5B] hover:bg-[#084645] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Quick Demo Login (1-Click)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F0E6] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[#122221] shadow-xs'
                    : 'text-[#556B69] hover:text-[#122221]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signup');
                  setAuthError('');
                }}
                className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-white text-[#122221] shadow-xs'
                    : 'text-[#556B69] hover:text-[#122221]'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authTab === 'signup' && (
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-sm font-medium text-[#1F3432] mb-1.5"
                  >
                    Guardian Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm text-[#142423]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-[#1F3432] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm text-[#142423]"
                />
              </div>

              {authTab === 'signup' && (
                <div>
                  <label
                    htmlFor="signup-phone"
                    className="block text-sm font-medium text-[#1F3432] mb-1.5"
                  >
                    Guardian Mobile Number
                  </label>
                  <input
                    id="signup-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm text-[#142423]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-[#1F3432] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm text-[#142423]"
                />
              </div>

              {authError && (
                <p className="text-sm text-[#A63A2B] bg-[#FDF1EF] border border-[#F2CBC5] rounded-xl px-3.5 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#142423] hover:bg-[#223937] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {authTab === 'signup' ? 'Continue to Dual Profile Setup' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
