import React, { useState, useEffect, useRef } from 'react';
import {
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  X,
} from 'lucide-react';
import { CallRecord, GuardianProfile, ParentProfile, TranscriptLine } from '../types';
import {
  speakText,
  stopSpeaking,
  getLocalizedGreetingBlock,
  requestCompanionReply,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  BrowserSpeechRecognition,
} from '../utils/voiceEngine';

interface CallSimulatorModalProps {
  phoneNumber: string;
  medicationName: string;
  timeSlot: string;
  parent: ParentProfile;
  guardian: GuardianProfile;
  onClose: () => void;
  onSaveCallRecord: (record: CallRecord, triggerEmergencyAlert?: string) => void;
  onViewCallHistory?: () => void;
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function nowTimeString(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function CallSimulatorModal({
  phoneNumber,
  medicationName,
  timeSlot,
  parent,
  guardian,
  onClose,
  onSaveCallRecord,
  onViewCallHistory,
}: CallSimulatorModalProps) {
  const [phase, setPhase] = useState<'ringing' | 'connected' | 'ended'>('ringing');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [parentInput, setParentInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [latestOutcome, setLatestOutcome] = useState<CallRecord['outcome']>('Wellness Check Completed');
  const [guardianQuietNote, setGuardianQuietNote] = useState(
    `Scheduled ${timeSlot} wellness call initiated to ${parent.name}'s ${parent.phoneType}.`
  );
  const [emergencyTriggered, setEmergencyTriggered] = useState(false);
  const [emergencyText, setEmergencyText] = useState('');

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  // Simulate realistic keypad phone ringing -> parent picks up after 2 seconds
  useEffect(() => {
    const ringTimer = setTimeout(() => {
      setPhase('connected');
      const openingBlock = getLocalizedGreetingBlock(
        parent.name,
        parent.companionName,
        parent.language,
        medicationName
      );
      setTranscript([
        {
          speaker: 'ai',
          speakerName: parent.companionName,
          text: openingBlock.text,
          timestamp: nowTimeString(),
        },
      ]);
      if (!audioMuted) {
        setIsSpeaking(true);
        speakText(
          openingBlock.text,
          parent.language,
          parent.voiceTone,
          () => setIsSpeaking(false),
          openingBlock.phonetic
        );
      }
    }, 1800);

    return () => {
      clearTimeout(ringTimer);
      stopSpeaking();
      recognitionRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Call duration timer while connected
  useEffect(() => {
    if (phase !== 'connected') return;
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  const handleParentSpeaks = async (message: string) => {
    const clean = message.trim();
    if (!clean || phase !== 'connected') return;

    const parentLine: TranscriptLine = {
      speaker: 'parent',
      speakerName: parent.name,
      text: clean,
      timestamp: nowTimeString(),
    };

    const historySnapshot = transcript.map((line) => ({
      sender: line.speaker === 'ai' ? ('ai' as const) : ('user' as const),
      text: line.text,
    }));

    setTranscript((prev) => [...prev, parentLine]);

    const guardrailed = await requestCompanionReply(clean, parent, guardian, historySnapshot, {
      contextMedication: medicationName,
      mode: 'call',
    });

    const aiLine: TranscriptLine = {
      speaker: 'ai',
      speakerName: parent.companionName,
      text: guardrailed.replyText,
      timestamp: nowTimeString(),
    };

    setTranscript((prev) => [...prev, aiLine]);

    if (guardrailed.outcome) {
      setLatestOutcome(guardrailed.outcome);
    }
    if (guardrailed.guardianQuietNote) {
      setGuardianQuietNote(guardrailed.guardianQuietNote);
    }
    if (guardrailed.isEmergency) {
      setEmergencyTriggered(true);
      setEmergencyText(
        `Emergency keyword detected during keypad call to ${parent.name}: "${clean}". Alert dispatched via ${guardian.emergencyPreference} to ${guardian.name} (${guardian.phone}).`
      );
    }

    if (!audioMuted) {
      setIsSpeaking(true);
      speakText(
        guardrailed.replyText,
        parent.language,
        parent.voiceTone,
        () => setIsSpeaking(false),
        guardrailed.phoneticSpeechText
      );
    }
  };

  const handleVoiceMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    if (!isSpeechRecognitionSupported()) return;

    stopSpeaking();
    const recognition = createSpeechRecognition(parent.language);
    if (!recognition) return;
    recognitionRef.current = recognition;
    setIsListening(true);

    recognition.onresult = (event) => {
      const heard = event.results[0]?.[0]?.transcript || '';
      setIsListening(false);
      if (heard) {
        handleParentSpeaks(heard);
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleEndAndSaveCall = () => {
    stopSpeaking();
    recognitionRef.current?.stop();
    setPhase('ended');

    const now = new Date();
    const durationStr = `${Math.floor(Math.max(elapsedSec, 22) / 60)
      .toString()
      .padStart(2, '0')}m ${(Math.max(elapsedSec, 22) % 60).toString().padStart(2, '0')}s`;

    const summary = emergencyTriggered
      ? `Distress reported by ${parent.name} during ${timeSlot} call. ${parent.companionName} comforted the parent gently and immediately alerted ${guardian.name}.`
      : latestOutcome === 'Medicine Confirmed'
      ? `${parent.name} answered warmly in ${parent.language} and confirmed taking ${medicationName}. Overall mood sounded calm and comfortable.`
      : latestOutcome === 'Gentle Reminder Logged'
      ? `${parent.name} had not yet taken ${medicationName}. ${parent.companionName} gave a warm, non-scolding reminder and logged a gentle update for ${guardian.name}.`
      : `${parent.companionName} checked in with ${parent.name} in ${parent.language} regarding ${medicationName} and general comfort.`;

    const newRecord: CallRecord = {
      id: `call-${Date.now()}`,
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      duration: durationStr,
      phoneNumber,
      medicationFocused: medicationName,
      timeSlot,
      language: parent.language,
      outcome: latestOutcome,
      aiSummary: summary,
      guardianNote: guardianQuietNote,
      transcript,
    };

    onSaveCallRecord(newRecord, emergencyTriggered ? emergencyText : undefined);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#11201F]/65 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-sim-title"
    >
      <div className="bg-[#FBF8F3] border border-[#DFD7C4] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Call Header Bar */}
        <div className="bg-[#0D6665] text-[#FBF8F3] px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h2 id="call-sim-title" className="font-display text-xl font-semibold">
                Live Keypad Phone Call Simulator
              </h2>
              <p className="text-xs text-[#D3ECEB] tabular-nums">
                Calling {parent.name} ({phoneNumber}) · {parent.language} · {medicationName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-mono tabular-nums bg-white/15 px-3 py-1.5 rounded-lg">
              {phase === 'ringing'
                ? 'Ringing...'
                : phase === 'connected'
                ? `Connected · ${formatClock(elapsedSec)}`
                : 'Call Saved'}
            </span>
            <button
              type="button"
              onClick={() => {
                if (!audioMuted) stopSpeaking();
                setAudioMuted(!audioMuted);
              }}
              aria-label={audioMuted ? 'Unmute call audio' : 'Mute call audio'}
              className="p-2 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
            >
              {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                recognitionRef.current?.stop();
                onClose();
              }}
              aria-label="Close call simulator"
              className="p-2 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Emergency Escalation Alert Banner (Only when distress keyword detected) */}
        {emergencyTriggered && (
          <div className="bg-[#9E2A2B] text-white px-6 py-3.5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold">Emergency Escalation Triggered</p>
              <p className="text-xs text-[#FCE7E7] mt-0.5">{emergencyText}</p>
            </div>
          </div>
        )}

        {/* Live Transcript Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {phase === 'ringing' ? (
            <div className="py-12 text-center space-y-4">
              <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                <span className="absolute inset-0 rounded-full border-2 border-[#0D6665]/40 animate-voice-ring" />
                <div className="w-16 h-16 rounded-full bg-[#0D6665] text-white flex items-center justify-center">
                  <PhoneCall className="w-7 h-7" />
                </div>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-[#142524]">
                  Dialling {parent.name}’s Keypad Phone...
                </p>
                <p className="text-sm text-[#4F6563] mt-1 tabular-nums">
                  {phoneNumber} · {parent.companionName} preparing {parent.language} greeting
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-[#EEF5F4] border border-[#CFE3E1] rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#194746]">
                <span className="inline-flex items-center gap-2 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#0D6665] shrink-0" />
                  <span>
                    Guardrail active: Patient, warm tone — never scolds or threatens parent.
                  </span>
                </span>
                <span className="font-semibold shrink-0">
                  {isSpeaking ? `${parent.companionName} speaking...` : 'Ready for parent reply'}
                </span>
              </div>

              <div className="space-y-3">
                {transcript.map((line, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${
                      line.speaker === 'ai' ? 'items-start' : 'items-end'
                    }`}
                  >
                    <span className="text-xs text-[#5E7472] mb-1 px-1 tabular-nums">
                      {line.speakerName} · {line.timestamp}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                        line.speaker === 'ai'
                          ? 'bg-white border border-[#E5DEC9] text-[#162625]'
                          : 'bg-[#0D6665] text-[#FBF8F3]'
                      }`}
                    >
                      {line.text}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* Quiet Guardian Note Preview */}
              <div className="bg-[#F6F1E6] border border-[#E2D9C5] rounded-xl px-4 py-3 text-xs text-[#4C5E5C]">
                <span className="font-semibold text-[#182C2B]">Quiet Guardian Log Preview: </span>
                {guardianQuietNote}
              </div>
            </>
          )}
        </div>

        {/* Interactive Parent Response Controls */}
        {phase === 'connected' && (
          <div className="border-t border-[#E5DEC9] bg-white p-5 space-y-3.5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#536967]">
                Simulate Parent’s Reply (tap a scenario or speak into your mic):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleParentSpeaks(
                      `Yes, I ate breakfast and took ${medicationName} with warm water.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#F4EFE4] hover:bg-[#E8DEC9] text-xs font-medium text-[#182E2C] cursor-pointer"
                >
                  “Yes, I took my tablet”
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleParentSpeaks(
                      `Oh, I forgot to take ${medicationName} today, I was busy in the kitchen.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#F4EFE4] hover:bg-[#E8DEC9] text-xs font-medium text-[#182E2C] cursor-pointer"
                >
                  “I forgot my tablet” (Test gentle guardrail)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleParentSpeaks(
                      `Please tell ${guardian.name} to call me tonight, I miss hearing from the children.`
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#F4EFE4] hover:bg-[#E8DEC9] text-xs font-medium text-[#182E2C] cursor-pointer"
                >
                  “Ask {guardian.name} to call tonight”
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleParentSpeaks('I am feeling very dizzy and having mild chest pain right now.')
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#FCEEEE] hover:bg-[#F8DADA] text-xs font-semibold text-[#942B2B] cursor-pointer"
                >
                  “Feeling dizzy / chest pain” (Test emergency alert)
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!parentInput.trim()) return;
                handleParentSpeaks(parentInput);
                setParentInput('');
              }}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2.5"
            >
              <button
                type="button"
                onClick={handleVoiceMic}
                disabled={!isSpeechRecognitionSupported()}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50 ${
                  isListening
                    ? 'bg-[#B84A39] text-white'
                    : 'bg-[#EEF5F4] text-[#0D6665] hover:bg-[#DDECEB]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isListening ? 'Listening...' : 'Speak Reply'}</span>
              </button>

              <input
                type="text"
                value={parentInput}
                onChange={(e) => setParentInput(e.target.value)}
                placeholder={`Type what ${parent.name.split(' ')[0]} says on the call...`}
                className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm text-[#162625]"
              />

              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#162625] hover:bg-[#233A38] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Reply</span>
              </button>

              <button
                type="button"
                onClick={handleEndAndSaveCall}
                className="px-4 py-2.5 rounded-xl bg-[#A63A2B] hover:bg-[#8E2F22] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End &amp; Save Call</span>
              </button>
            </form>
          </div>
        )}

        {phase === 'ended' && (
          <div className="border-t border-[#E5DEC9] bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0D6665]">
              <CheckCircle2 className="w-5 h-5" />
              <span>Call transcript &amp; AI summary saved to Automate Call history.</span>
            </div>
            <div className="flex items-center gap-2.5">
              {onViewCallHistory && (
                <button
                  type="button"
                  onClick={onViewCallHistory}
                  className="px-4 py-2.5 rounded-xl border border-[#CFC5B1] bg-[#FBF8F3] hover:bg-[#EFE8D8] text-[#162625] text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  View in Automate Call
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-white text-sm font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
