import { useState } from 'react';
import {
  PhoneCall,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Volume2,
} from 'lucide-react';
import { CallRecord, ParentProfile } from '../types';
import { speakText } from '../utils/voiceEngine';

interface AutomateCallSectionProps {
  calls: CallRecord[];
  parent: ParentProfile;
  onTriggerQuickCall: () => void;
}

export function AutomateCallSection({
  calls,
  parent,
  onTriggerQuickCall,
}: AutomateCallSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(calls[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<'All' | CallRecord['outcome']>('All');

  const filteredCalls = calls.filter((call) => {
    const matchesOutcome = outcomeFilter === 'All' || call.outcome === outcomeFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      call.medicationFocused.toLowerCase().includes(q) ||
      call.aiSummary.toLowerCase().includes(q) ||
      call.date.includes(q) ||
      call.timeSlot.toLowerCase().includes(q);
    return matchesOutcome && matchesQuery;
  });

  const renderOutcomeLabel = (outcome: CallRecord['outcome']) => {
    if (outcome === 'Medicine Confirmed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E6A52]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Medicine Confirmed</span>
        </span>
      );
    }
    if (outcome === 'Gentle Reminder Logged') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#945C12]">
          <Clock className="w-4 h-4 shrink-0" />
          <span>Gentle Reminder Logged</span>
        </span>
      );
    }
    if (outcome === 'Emergency Escalated') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A12C2B]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Emergency Escalated</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D6665]">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Wellness Check Completed</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0D6665]">
            Keypad Phone Call History · {parent.phone}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#142524]">
            Automate Call Logs &amp; Transcripts
          </h1>
          <p className="text-[15px] text-[#4A615F] mt-1">
            Review every automated call placed to {parent.name}, read quiet guardian updates, and
            expand full conversations.
          </p>
        </div>

        <button
          type="button"
          onClick={onTriggerQuickCall}
          className="px-5 py-2.5 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Simulate New AI Call</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#E5DEC9] rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#617775] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by medicine, date, or summary..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#DFD7C4] bg-[#FBF8F3] text-sm text-[#162625]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F4EFE4] rounded-xl">
          {(
            [
              'All',
              'Medicine Confirmed',
              'Gentle Reminder Logged',
              'Emergency Escalated',
            ] as const
          ).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setOutcomeFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                outcomeFilter === filter
                  ? 'bg-white text-[#142524] shadow-xs'
                  : 'text-[#526866] hover:text-[#142524]'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Call Records List */}
      {filteredCalls.length === 0 ? (
        <div className="bg-white border border-[#E5DEC9] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-xl text-[#142524]">No matching call logs found</p>
          <p className="text-sm text-[#556B69]">
            Adjust your filter or place a simulated AI call to generate a fresh call transcript.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCalls.map((call) => {
            const isExpanded = expandedId === call.id;
            return (
              <article
                key={call.id}
                className="bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden"
              >
                <div className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B706E] tabular-nums">
                        <span>{call.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{call.time}</span>
                        <span aria-hidden="true">·</span>
                        <span>Duration {call.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span>{call.language}</span>
                      </div>
                      <h2 className="font-display text-xl font-semibold text-[#142524]">
                        {call.timeSlot} — {call.medicationFocused}
                      </h2>
                    </div>

                    <div className="flex items-center gap-4">
                      {renderOutcomeLabel(call.outcome)}
                    </div>
                  </div>

                  <p className="text-[15px] leading-relaxed text-[#2F4442]">{call.aiSummary}</p>

                  <div className="bg-[#FBF8F3] border border-[#ECE5D5] rounded-xl px-4 py-3 text-xs text-[#445A58]">
                    <span className="font-semibold text-[#162625]">Guardian Update: </span>
                    {call.guardianNote}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFE9DC]">
                    <span className="text-xs text-[#5E7472] tabular-nums">
                      Dialled {call.phoneNumber} · {call.transcript.length} dialogue turns recorded
                    </span>

                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => speakText(call.aiSummary, 'English', parent.voiceTone)}
                        className="text-xs font-semibold text-[#4B615F] hover:text-[#0D6665] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Read Summary</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : call.id)}
                        className="text-sm font-semibold text-[#0D6665] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Call Transcript' : 'Expand Call Transcript'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="bg-[#FBF8F3] border-t border-[#E5DEC9] px-6 py-5 space-y-3">
                    <h3 className="text-xs font-semibold text-[#4B615F]">Full Dialogue Transcript</h3>
                    <div className="space-y-2.5">
                      {call.transcript.map((line, i) => (
                        <div
                          key={i}
                          className="bg-white border border-[#EAE2D1] rounded-xl px-4 py-3 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs text-[#5F7573]">
                            <span className="font-semibold text-[#142524]">
                              {line.speakerName}{' '}
                              {line.speaker === 'ai' ? '(AI Companion)' : '(Parent)'}
                            </span>
                            <span className="tabular-nums">{line.timestamp}</span>
                          </div>
                          <p className="text-sm leading-relaxed text-[#263B39]">{line.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
