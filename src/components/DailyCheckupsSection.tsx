import React, { useState } from 'react';
import { ClipboardCheck, CheckCircle2, Mic, MessageSquareHeart } from 'lucide-react';
import { DailyCheckupEntry, GuardianProfile, ParentProfile } from '../types';
import { createSpeechRecognition, isSpeechRecognitionSupported } from '../utils/voiceEngine';

interface DailyCheckupsSectionProps {
  parent: ParentProfile;
  guardian: GuardianProfile;
  checkups: DailyCheckupEntry[];
  onAddCheckup: (entry: DailyCheckupEntry) => void;
}

export function DailyCheckupsSection({
  parent,
  guardian,
  checkups,
  onAddCheckup,
}: DailyCheckupsSectionProps) {
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [tabletsTaken, setTabletsTaken] =
    useState<DailyCheckupEntry['tabletsTaken']>('Yes, all taken');
  const [feelingGood, setFeelingGood] =
    useState<DailyCheckupEntry['feelingGood']>('Cheerful & Active');
  const [attendedAppointment, setAttendedAppointment] =
    useState<DailyCheckupEntry['attendedAppointment']>('No appointment today');
  const [messageForChildren, setMessageForChildren] = useState('');
  const [isDictating, setIsDictating] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const handleDictateNote = () => {
    if (!isSpeechRecognitionSupported()) return;
    const rec = createSpeechRecognition(parent.language);
    if (!rec) return;
    setIsDictating(true);
    rec.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript || '';
      setIsDictating(false);
      if (spoken) {
        setMessageForChildren((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    rec.onerror = () => setIsDictating(false);
    rec.onend = () => setIsDictating(false);
    try {
      rec.start();
    } catch {
      setIsDictating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCheckup({
      id: `chk-${Date.now()}`,
      date,
      tabletsTaken,
      feelingGood,
      attendedAppointment,
      messageForChildren:
        messageForChildren.trim() || `All comfortable today; warm love to ${guardian.name}.`,
      loggedBy: 'Guardian Entry',
    });
    setMessageForChildren('');
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-[#0D6665]">
          Everyday Care Journal · {parent.name}
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#142524]">
          Daily Checkups Info
        </h1>
        <p className="text-[15px] text-[#4A615F] mt-1">
          Simple daily check-ins tracking tablets, overall comfort, appointments, and warm notes
          for the children.
        </p>
      </div>

      {/* Log Daily Checkup Form */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-[#0D6665]" />
            <h2 className="font-display text-xl font-semibold text-[#142524]">
              Log Today’s Daily Checkup
            </h2>
          </div>
          {savedFlag && (
            <span className="text-sm font-semibold text-[#0E6A52] inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Daily checkup saved</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
                Tablets taken?
              </label>
              <select
                value={tabletsTaken}
                onChange={(e) =>
                  setTabletsTaken(e.target.value as DailyCheckupEntry['tabletsTaken'])
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
              >
                <option value="Yes, all taken">Yes, all taken</option>
                <option value="Partially taken">Partially taken</option>
                <option value="Not yet">Not yet</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
                Feeling good?
              </label>
              <select
                value={feelingGood}
                onChange={(e) =>
                  setFeelingGood(e.target.value as DailyCheckupEntry['feelingGood'])
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
              >
                <option value="Cheerful & Active">Cheerful &amp; Active</option>
                <option value="Calm & Resting">Calm &amp; Resting</option>
                <option value="Mild Fatigue">Mild Fatigue</option>
                <option value="Needs Attention">Needs Attention</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
                Attended appointment?
              </label>
              <select
                value={attendedAppointment}
                onChange={(e) =>
                  setAttendedAppointment(
                    e.target.value as DailyCheckupEntry['attendedAppointment']
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
              >
                <option value="No appointment today">No appointment today</option>
                <option value="Yes">Yes</option>
                <option value="Rescheduled">Rescheduled</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-[#2A3F3D]">
                Anything to convey to children ({guardian.name})?
              </label>
              {isSpeechRecognitionSupported() && (
                <button
                  type="button"
                  onClick={handleDictateNote}
                  className="text-xs font-semibold text-[#0D6665] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{isDictating ? 'Listening...' : 'Speak Note'}</span>
                </button>
              )}
            </div>
            <textarea
              rows={2}
              value={messageForChildren}
              onChange={(e) => setMessageForChildren(e.target.value)}
              placeholder={`e.g. Tell ${guardian.name} I cooked rasam today and would love a video call on Sunday...`}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-white text-sm font-semibold cursor-pointer"
            >
              Save Daily Checkup
            </button>
          </div>
        </form>
      </section>

      {/* Daily Checkup History */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFE9DC]">
          <h2 className="font-display text-xl font-semibold text-[#142524]">
            Recent Daily Logs ({checkups.length})
          </h2>
        </div>

        <div className="divide-y divide-[#EFE9DC]">
          {checkups.map((entry) => (
            <article key={entry.id} className="p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B706E] tabular-nums">
                  <span className="font-semibold text-[#142524] text-sm">{entry.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>Logged via {entry.loggedBy}</span>
                </div>
                <span className="text-xs font-semibold text-[#0D6665]">{entry.feelingGood}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="bg-[#FBF8F3] border border-[#ECE5D5] rounded-xl px-4 py-2.5">
                  <p className="text-xs text-[#5C7270]">Tablets taken?</p>
                  <p className="font-semibold text-[#162625] mt-0.5">{entry.tabletsTaken}</p>
                </div>
                <div className="bg-[#FBF8F3] border border-[#ECE5D5] rounded-xl px-4 py-2.5">
                  <p className="text-xs text-[#5C7270]">Feeling good?</p>
                  <p className="font-semibold text-[#162625] mt-0.5">{entry.feelingGood}</p>
                </div>
                <div className="bg-[#FBF8F3] border border-[#ECE5D5] rounded-xl px-4 py-2.5">
                  <p className="text-xs text-[#5C7270]">Attended appointment?</p>
                  <p className="font-semibold text-[#162625] mt-0.5">{entry.attendedAppointment}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-sm text-[#2A3F3D] pt-1">
                <MessageSquareHeart className="w-4 h-4 text-[#0D6665] shrink-0 mt-0.5" />
                <p>
                  <span className="font-semibold text-[#142524]">Message for children: </span>
                  {entry.messageForChildren}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
