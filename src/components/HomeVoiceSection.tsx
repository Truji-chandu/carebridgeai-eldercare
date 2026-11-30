import React, { useState, useRef, useEffect } from 'react';
import {
  PhoneCall,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Pill,
} from 'lucide-react';
import { ChatMessage, GuardianProfile, ParentProfile } from '../types';
import {
  speakText,
  stopSpeaking,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  getLocalizedGreeting,
  getLocalizedGreetingBlock,
  requestCompanionReply,
  BrowserSpeechRecognition,
} from '../utils/voiceEngine';

interface HomeVoiceSectionProps {
  parent: ParentProfile;
  guardian: GuardianProfile;
  onTriggerSimulatedCall: (phoneNumber: string, medication: string, timeSlot: string) => void;
  onEmergencyDetected: (alertMessage: string) => void;
}

const TIME_SLOTS = [
  'Morning 8:00 AM',
  'Afternoon 1:30 PM',
  'Evening 6:00 PM',
  'Night 9:00 PM',
];

export function HomeVoiceSection({
  parent,
  guardian,
  onTriggerSimulatedCall,
  onEmergencyDetected,
}: HomeVoiceSectionProps) {
  // Keypad Phone Call Automator state
  const [phoneInput, setPhoneInput] = useState(parent.phone);
  const [selectedMed, setSelectedMed] = useState(
    parent.medications[0]
      ? `${parent.medications[0].name} ${parent.medications[0].dosage}`
      : 'Morning BP Tablet'
  );
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0]);

  useEffect(() => {
    setPhoneInput(parent.phone);
    if (parent.medications[0]) {
      setSelectedMed(`${parent.medications[0].name} ${parent.medications[0].dosage}`);
    }
  }, [parent.phone, parent.medications]);

  // Center Stage Active AI Voice Companion state
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'ai',
      text: getLocalizedGreeting(
        parent.name,
        parent.companionName,
        parent.language,
        parent.medications[0]?.name
      ),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [textInput, setTextInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [voiceFeedback, setVoiceFeedback] = useState('');

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  const handleUserMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || isThinking) return;
    setVoiceFeedback('');

    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: clean,
      timestamp: timeNow,
    };

    const historySnapshot = messages.map((m) => ({ sender: m.sender, text: m.text }));
    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true);

    const reply = await requestCompanionReply(clean, parent, guardian, historySnapshot, {
      contextMedication: selectedMed,
      mode: 'companion',
    });

    setIsThinking(false);

    if (reply.apiError) {
      setVoiceFeedback(reply.apiError);
    }

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now() + 1}`,
      sender: 'ai',
      text: reply.replyText,
      translationHint: reply.translationHint,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isEmergency: reply.isEmergency,
      guardianQuietNote: reply.guardianQuietNote,
      musicAction: reply.musicAction,
      showFamilyCallCard: reply.showFamilyCallCard,
    };

    setMessages((prev) => [...prev, aiMsg]);

    if (reply.isEmergency && reply.guardianQuietNote) {
      onEmergencyDetected(reply.guardianQuietNote);
    }

    if (soundOn) {
      setIsSpeaking(true);
      speakText(
        reply.replyText,
        parent.language,
        parent.voiceTone,
        () => {
          setIsSpeaking(false);
        },
        reply.phoneticSpeechText
      );
    }
  };

  const handleTapToSpeak = () => {
    setVoiceFeedback('');
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();

    if (!isSpeechRecognitionSupported()) {
      setVoiceFeedback(
        'Live Speech Recognition is not supported in this browser — type a message below or tap a quick phrase to hear voice replies.'
      );
      const greetingBlock = getLocalizedGreetingBlock(
        parent.name,
        parent.companionName,
        parent.language,
        selectedMed
      );
      if (soundOn) {
        setIsSpeaking(true);
        speakText(
          greetingBlock.text,
          parent.language,
          parent.voiceTone,
          () => setIsSpeaking(false),
          greetingBlock.phonetic
        );
      }
      return;
    }

    const recognition = createSpeechRecognition(parent.language);
    if (!recognition) return;
    recognitionRef.current = recognition;
    setIsListening(true);

    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript || '';
      setIsListening(false);
      if (spoken) {
        handleUserMessage(spoken);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceFeedback(
        'Microphone permission was declined or unavailable. You can type below or tap any quick voice phrase.'
      );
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

  const handleAutomatorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTriggerSimulatedCall(phoneInput.trim() || parent.phone, selectedMed, selectedSlot);
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#0D6665]">
            Active Care for {parent.name} · {parent.language} Voice
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#142524]">
            Voice Companion &amp; Keypad Call Automator
          </h1>
        </div>
        <p className="text-xs text-[#5B706E]">
          Guardian: {guardian.name} ({guardian.relationship}) · {guardian.emergencyPreference}
        </p>
      </div>

      {/* TOP SECTION: Keypad Phone Call Automator */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0D6665] text-[#FBF8F3] flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-[#142524]">
                Keypad Phone Call Automator
              </h2>
              <p className="text-sm text-[#4D6361]">
                Place an automated, regional-language reminder call to {parent.name}’s{' '}
                {parent.phoneType.toLowerCase()}.
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-[#546B69]">
            Calls auto-save summary &amp; transcript to Automate Call
          </span>
        </div>

        <form
          onSubmit={handleAutomatorSubmit}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-3">
            <label
              htmlFor="keypad-phone"
              className="block text-xs font-semibold text-[#2A3F3D] mb-1.5"
            >
              Parent’s Keypad Phone Number
            </label>
            <input
              id="keypad-phone"
              type="tel"
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm text-[#162625] tabular-nums"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="keypad-med"
              className="block text-xs font-semibold text-[#2A3F3D] mb-1.5"
            >
              Medication Details
            </label>
            <div className="relative">
              <Pill className="w-4 h-4 text-[#5A706E] absolute left-3 top-3 pointer-events-none" />
              <select
                id="keypad-med"
                value={selectedMed}
                onChange={(e) => setSelectedMed(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm text-[#162625]"
              >
                {parent.medications.map((med) => {
                  const label = `${med.name} ${med.dosage}`;
                  return (
                    <option key={med.id} value={label}>
                      {label} — {med.purpose}
                    </option>
                  );
                })}
                <option value="General Daily Wellness Check">General Daily Wellness Check</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="keypad-slot"
              className="block text-xs font-semibold text-[#2A3F3D] mb-1.5"
            >
              Time Slot
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-[#5A706E] absolute left-3 top-3 pointer-events-none" />
              <select
                id="keypad-slot"
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm text-[#162625]"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-[#FBF8F3] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>Simulate / Trigger AI Call Now</span>
            </button>
          </div>
        </form>
      </section>

      {/* CENTER STAGE: Active AI Voice Companion Card */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Focal Voice Orb Panel */}
          <div className="lg:col-span-5 bg-[#FBF8F3] border-b lg:border-b-0 lg:border-r border-[#E5DEC9] p-8 flex flex-col items-center justify-between text-center gap-7">
            <div className="w-full flex items-center justify-between">
              <span className="text-xs font-medium text-[#536967]">
                {parent.language} · {parent.voiceTone}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (soundOn) stopSpeaking();
                  setSoundOn(!soundOn);
                }}
                aria-label={soundOn ? 'Mute AI Voice' : 'Unmute AI Voice'}
                className="p-2 rounded-lg border border-[#DDD4C1] bg-white text-[#162625] hover:bg-[#F3EDE1] cursor-pointer"
              >
                {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>

            {/* Chosen AI Companion Name & Soundwave Ring */}
            <div className="space-y-6 py-2">
              <div>
                <p className="text-xs font-medium text-[#0D6665]">Active AI Voice Companion</p>
                <h2 className="font-display text-3xl font-semibold text-[#142524] mt-1">
                  {parent.companionName}
                </h2>
              </div>

              <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
                {/* Animated Soundwave Rings */}
                <span
                  className={`absolute inset-0 rounded-full border-2 border-[#0D6665]/25 ${
                    isListening || isSpeaking ? 'animate-voice-ring' : ''
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`absolute inset-3 rounded-full border-2 border-[#C88431]/25 ${
                    isListening || isSpeaking ? 'animate-voice-ring-delayed' : ''
                  }`}
                  aria-hidden="true"
                />

                <button
                  type="button"
                  onClick={handleTapToSpeak}
                  className={`relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-md ${
                    isListening
                      ? 'bg-[#B84A39] text-white'
                      : 'bg-[#0D6665] hover:bg-[#094F4E] text-[#FBF8F3]'
                  }`}
                  aria-label={isListening ? 'Stop speaking' : 'Tap to Speak'}
                >
                  {isListening ? <MicOff className="w-9 h-9" /> : <Mic className="w-9 h-9" />}
                  <span className="text-xs font-semibold">
                    {isListening ? 'Listening...' : 'Tap to Speak'}
                  </span>
                </button>
              </div>

              {/* Soundwave bars when speaking or listening */}
              <div className="h-6 flex items-center justify-center gap-1.5" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                  <span
                    key={bar}
                    style={{ animationDelay: `${bar * 110}ms` }}
                    className={`w-1 rounded-full transition-all ${
                      isListening || isSpeaking
                        ? 'h-5 bg-[#0D6665] animate-voice-bar'
                        : 'h-1.5 bg-[#CFC6B4]'
                    }`}
                  />
                ))}
              </div>

              <p className="text-sm text-[#4A615F] max-w-xs mx-auto">
                {isListening
                  ? `Speak naturally in ${parent.language} or English — ${parent.companionName} is listening patiently.`
                  : isSpeaking
                  ? `${parent.companionName} is replying warmly...`
                  : `Tap the microphone to talk with ${parent.companionName}, or type a message on the right.`}
              </p>

              {voiceFeedback && (
                <p className="text-xs text-[#785722] bg-[#FAF1E1] border border-[#E9D5B0] rounded-xl px-3.5 py-2">
                  {voiceFeedback}
                </p>
              )}
            </div>

            <div className="w-full pt-4 border-t border-[#E6DFCE] text-left flex items-start gap-2.5 text-xs text-[#4C6260]">
              <ShieldCheck className="w-4 h-4 text-[#0D6665] shrink-0 mt-0.5" />
              <span>
                Respectful guardrail active: {parent.companionName} never scolds or threatens
                parents. Missed doses are gently noted for {guardian.name}.
              </span>
            </div>
          </div>

          {/* Right Live Conversation & Text Input Panel */}
          <div className="lg:col-span-7 flex flex-col min-h-[460px] max-h-[580px]">
            <div className="px-6 py-4 border-b border-[#EFE9DC] flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#142524]">
                  Live Voice &amp; Text Conversation
                </h3>
                <p className="text-xs text-[#596F6D]">
                  Speak with {parent.companionName} or type below — every reply is spoken aloud
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const greetingBlock = getLocalizedGreetingBlock(
                    parent.name,
                    parent.companionName,
                    parent.language,
                    selectedMed
                  );
                  if (soundOn) {
                    setIsSpeaking(true);
                    speakText(
                      greetingBlock.text,
                      parent.language,
                      parent.voiceTone,
                      () => setIsSpeaking(false),
                      greetingBlock.phonetic
                    );
                  }
                }}
                className="text-xs font-semibold text-[#0D6665] hover:underline whitespace-nowrap cursor-pointer"
              >
                Replay Greeting
              </button>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'ai' ? 'items-start' : 'items-end'
                  }`}
                >
                  <span className="text-xs text-[#607674] mb-1 px-1 tabular-nums">
                    {msg.sender === 'ai' ? parent.companionName : parent.name} · {msg.timestamp}
                  </span>
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                      msg.isEmergency
                        ? 'bg-[#FDF1EF] border border-[#E5A79D] text-[#7D241C]'
                        : msg.sender === 'ai'
                        ? 'bg-[#FBF8F3] border border-[#E5DEC9] text-[#162625]'
                        : 'bg-[#0D6665] text-[#FBF8F3]'
                    }`}
                  >
                    {msg.isEmergency && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B] mb-1.5">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Emergency Guardian Escalation Triggered</span>
                      </div>
                    )}
                    <p>{msg.text}</p>
                    {msg.translationHint && (
                      <p className="mt-1.5 text-xs text-[#546A68] italic">
                        {msg.translationHint}
                      </p>
                    )}
                    {msg.musicAction && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#E6DFCE] flex flex-wrap gap-2">
                        <a
                          href={msg.musicAction.youtubeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-[#0D6665] text-white text-xs font-semibold hover:bg-[#094F4E]"
                        >
                          YouTube
                        </a>
                        <a
                          href={msg.musicAction.youtubeMusicUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-[#F4EFE4] text-[#162625] text-xs font-semibold hover:bg-[#E7DEC9]"
                        >
                          YT Music
                        </a>
                        <a
                          href={msg.musicAction.spotifyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-[#F4EFE4] text-[#162625] text-xs font-semibold hover:bg-[#E7DEC9]"
                        >
                          Spotify
                        </a>
                      </div>
                    )}
                    {msg.showFamilyCallCard && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#E6DFCE]">
                        <a
                          href={`tel:${guardian.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D6665] text-white text-xs font-semibold hover:bg-[#094F4E]"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>
                            Call {guardian.name} ({guardian.relationship})
                          </span>
                        </a>
                      </div>
                    )}
                    {msg.guardianQuietNote && !msg.isEmergency && (
                      <p className="mt-2 pt-2 border-t border-[#E6DFCE] text-xs text-[#546A68]">
                        Quiet guardian note saved: {msg.guardianQuietNote}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {isThinking && (
                <div className="flex flex-col items-start">
                  <span className="text-xs text-[#607674] mb-1 px-1">
                    {parent.companionName}
                  </span>
                  <div className="rounded-2xl px-4 py-3 text-sm bg-[#FBF8F3] border border-[#E5DEC9] text-[#4C6260]">
                    Listening &amp; preparing a thoughtful reply...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Voice/Text Starters + Text Input Box */}
            <div className="border-t border-[#EFE9DC] p-4 bg-[#FCFBF8] space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleUserMessage('I took my morning tablet after breakfast.')}
                  className="px-3 py-1.5 rounded-lg bg-[#F4EFE4] hover:bg-[#E9E0CE] text-xs font-medium text-[#1D3331] cursor-pointer"
                >
                  Took morning tablet
                </button>
                <button
                  type="button"
                  onClick={() => handleUserMessage('I forgot to take my afternoon tablet.')}
                  className="px-3 py-1.5 rounded-lg bg-[#F4EFE4] hover:bg-[#E9E0CE] text-xs font-medium text-[#1D3331] cursor-pointer"
                >
                  Forgot tablet (gentle check)
                </button>
                <button
                  type="button"
                  onClick={() => handleUserMessage('What light Indian dinner should I eat today?')}
                  className="px-3 py-1.5 rounded-lg bg-[#F4EFE4] hover:bg-[#E9E0CE] text-xs font-medium text-[#1D3331] cursor-pointer"
                >
                  Light dinner idea
                </button>
                <button
                  type="button"
                  onClick={() => handleUserMessage('I am feeling lonely and miss my son.')}
                  className="px-3 py-1.5 rounded-lg bg-[#F4EFE4] hover:bg-[#E9E0CE] text-xs font-medium text-[#1D3331] cursor-pointer"
                >
                  Miss my family
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!textInput.trim()) return;
                  handleUserMessage(textInput);
                  setTextInput('');
                }}
                className="flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={`Type a message for ${parent.companionName}...`}
                  className="flex-1 px-4 py-3 rounded-xl border border-[#D8CEBA] bg-white text-[15px] text-[#162625] placeholder:text-[#6B7E7C]"
                />
                <button
                  type="submit"
                  disabled={isThinking}
                  className="px-5 py-3 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isThinking ? 'Replying...' : 'Send'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
