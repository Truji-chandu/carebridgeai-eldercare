import React, { useState, useRef, useEffect } from 'react';
import {
  Music,
  BookOpen,
  ChefHat,
  MessageCircleQuestion,
  Volume2,
  Square,
  PhoneCall,
  Heart,
  Send,
} from 'lucide-react';
import { GuardianProfile, ParentProfile } from '../types';
import { COMPANIONSHIP_MODULES, CompanionshipModule } from '../data/initialData';
import {
  speakText,
  stopSpeaking,
  DevotionalAudioPlayer,
  requestCompanionReply,
} from '../utils/voiceEngine';

interface CompanionshipSectionProps {
  parent: ParentProfile;
  guardian: GuardianProfile;
}

type CategoryFilter =
  | 'All'
  | 'Bhajans & Devotional'
  | 'Storytelling'
  | 'Cooking Ideas'
  | 'General Q&A';

export function CompanionshipSection({ parent, guardian }: CompanionshipSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [qaQuestion, setQaQuestion] = useState('');
  const [qaAnswer, setQaAnswer] = useState(
    `Ask ${parent.companionName} anything — gardening tips for Tulsi, gentle evening breathing, festival timings, or stories to tell your grandchildren.`
  );
  const [familyCallNotice, setFamilyCallNotice] = useState(false);

  const tanpuraRef = useRef<DevotionalAudioPlayer | null>(null);

  useEffect(() => {
    tanpuraRef.current = new DevotionalAudioPlayer();
    return () => {
      stopSpeaking();
      tanpuraRef.current?.stopDrone();
    };
  }, []);

  const stopPlayback = () => {
    stopSpeaking();
    tanpuraRef.current?.stopDrone();
    setPlayingId(null);
  };

  const handlePlayModule = (mod: CompanionshipModule) => {
    if (playingId === mod.id) {
      stopPlayback();
      return;
    }

    stopPlayback();
    setPlayingId(mod.id);

    if (mod.category === 'Bhajans & Devotional') {
      tanpuraRef.current?.startDrone();
    }

    speakText(mod.spokenScript, 'English', parent.voiceTone, () => {
      tanpuraRef.current?.stopDrone();
      setPlayingId(null);
    });
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = qaQuestion.trim();
    if (!question) return;
    setQaQuestion('');
    setQaAnswer(`${parent.companionName} is thinking thoughtfully about your question...`);
    const reply = await requestCompanionReply(question, parent, guardian, [], { mode: 'qa' });
    setQaAnswer(
      reply.translationHint ? `${reply.replyText}\n(${reply.translationHint})` : reply.replyText
    );
    speakText(
      reply.replyText,
      parent.language,
      parent.voiceTone,
      undefined,
      reply.phoneticSpeechText
    );
  };

  const filteredModules =
    selectedCategory === 'All'
      ? COMPANIONSHIP_MODULES
      : COMPANIONSHIP_MODULES.filter((m) => m.category === selectedCategory);

  const renderCategoryIcon = (category: CompanionshipModule['category']) => {
    switch (category) {
      case 'Bhajans & Devotional':
        return <Music className="w-5 h-5 text-[#0D6665]" />;
      case 'Storytelling':
        return <BookOpen className="w-5 h-5 text-[#0D6665]" />;
      case 'Cooking Ideas':
        return <ChefHat className="w-5 h-5 text-[#0D6665]" />;
      default:
        return <MessageCircleQuestion className="w-5 h-5 text-[#0D6665]" />;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-[#0D6665]">
          Warm Moments &amp; Joyful Listening · {parent.companionName}
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#142524]">
          Learning &amp; Companionship
        </h1>
        <p className="text-[15px] text-[#4A615F] mt-1">
          Peaceful bhajans, nostalgic Indian folklore, homestyle cooking ideas, and gentle Q&amp;A
          for quiet afternoons.
        </p>
      </div>

      {/* Prominent Gentle Family Bond Reminder Card */}
      <section className="bg-[#0D6665] text-[#FBF8F3] rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F4C97A]">
            <Heart className="w-4 h-4" />
            <span>Strengthening Real Family Bonds</span>
          </div>
          <h2 className="font-display text-2xl font-semibold">
            {parent.companionName} is here for quiet moments — nothing replaces hearing{' '}
            {guardian.name}’s voice.
          </h2>
          <p className="text-sm leading-relaxed text-[#D8EEED]">
            AashaVoice gently reminds parents to call their children and grandchildren regularly so
            AI remains a helpful bridge rather than a substitute for real family warmth.
          </p>
          {familyCallNotice && (
            <p className="text-xs font-semibold text-[#F4D28E] pt-1">
              Dialing shortcut prepared for {guardian.name} ({guardian.phone}) — enjoy a lovely
              family catch-up!
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
          <a
            href={`tel:${guardian.phone.replace(/\s+/g, '')}`}
            onClick={() => setFamilyCallNotice(true)}
            className="px-5 py-3 rounded-xl bg-[#FBF8F3] hover:bg-white text-[#0D6665] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Call {guardian.name} ({guardian.relationship})</span>
          </a>
          <span className="text-xs text-[#C6E5E4] tabular-nums">{guardian.phone}</span>
        </div>
      </section>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EFE9DC] rounded-2xl w-fit">
        {(
          [
            'All',
            'Bhajans & Devotional',
            'Storytelling',
            'Cooking Ideas',
            'General Q&A',
          ] as CategoryFilter[]
        ).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-white text-[#142524] shadow-xs'
                : 'text-[#4D6361] hover:text-[#142524]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Interactive Voice & Listening Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredModules.map((mod) => {
          const isPlaying = playingId === mod.id;
          return (
            <article
              key={mod.id}
              className="bg-white border border-[#E5DEC9] rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#5A706E]">
                      {mod.category} · {mod.duration}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#142524]">
                      {mod.title}
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#EEF5F4] flex items-center justify-center shrink-0">
                    {renderCategoryIcon(mod.category)}
                  </div>
                </div>

                <p className="text-sm text-[#4A605E] leading-relaxed">{mod.subtitle}</p>

                <ul className="space-y-2 bg-[#FBF8F3] border border-[#ECE5D5] rounded-xl p-4 text-sm text-[#2A3F3D]">
                  {mod.lyricsOrSteps.map((line, i) => (
                    <li key={i} className="leading-relaxed">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#EFE9DC]">
                <span className="text-xs text-[#596F6D]">
                  {isPlaying
                    ? mod.category === 'Bhajans & Devotional'
                      ? 'Playing soft tanpura & devotional voice...'
                      : `${parent.companionName} is reading aloud...`
                    : 'Tap to listen aloud'}
                </span>

                <button
                  type="button"
                  onClick={() => handlePlayModule(mod)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isPlaying
                      ? 'bg-[#A63A2B] hover:bg-[#8E2F22] text-white'
                      : 'bg-[#0D6665] hover:bg-[#094F4E] text-white'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="w-3.5 h-3.5" />
                      <span>Stop Listening</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen Now</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive General Q&A Box */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#142524]">
            Ask {parent.companionName} a Curious Question
          </h2>
          <p className="text-sm text-[#4F6563]">
            Replies aloud with warmth — try asking about Tulsi care, cooking ideas, or gentle
            relaxation.
          </p>
        </div>

        <div className="bg-[#FBF8F3] border border-[#EAE2D1] rounded-xl p-4 text-[15px] leading-relaxed text-[#1C312F]">
          {qaAnswer}
        </div>

        <form onSubmit={handleAskQuestion} className="flex items-center gap-2.5">
          <input
            type="text"
            value={qaQuestion}
            onChange={(e) => setQaQuestion(e.target.value)}
            placeholder="e.g. How do I care for my Tulsi plant in winter?"
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Ask Aloud</span>
          </button>
        </form>
      </section>
    </div>
  );
}
