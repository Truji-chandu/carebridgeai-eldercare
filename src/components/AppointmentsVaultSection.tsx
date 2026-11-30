import React, { useState } from 'react';
import {
  Calendar,
  FileText,
  Upload,
  CheckCircle2,
  Plus,
  Stethoscope,
  Image as ImageIcon,
} from 'lucide-react';
import { AppointmentItem, ParentProfile, PrescriptionRecord } from '../types';
import { summarizePrescription } from '../utils/voiceEngine';

interface AppointmentsVaultSectionProps {
  parent: ParentProfile;
  appointments: AppointmentItem[];
  prescriptions: PrescriptionRecord[];
  onAddAppointment: (apt: AppointmentItem) => void;
  onToggleAppointmentStatus: (id: string) => void;
  onAddPrescription: (rx: PrescriptionRecord) => void;
}

export function AppointmentsVaultSection({
  parent,
  appointments,
  prescriptions,
  onAddAppointment,
  onToggleAppointmentStatus,
  onAddPrescription,
}: AppointmentsVaultSectionProps) {
  // Upcoming appointment form
  const [showAddApt, setShowAddApt] = useState(false);
  const [aptDoctor, setAptDoctor] = useState('');
  const [aptSpecialty, setAptSpecialty] = useState('');
  const [aptClinic, setAptClinic] = useState('');
  const [aptDate, setAptDate] = useState('');
  const [aptTime, setAptTime] = useState('10:30 AM');
  const [aptNotes, setAptNotes] = useState('');

  // Log Post-Checkup Details & Prescription Upload form
  const [rxDoctor, setRxDoctor] = useState('Dr. Padmavathi Reddy');
  const [rxDate, setRxDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [rxReason, setRxReason] = useState('');
  const [rxAdvice, setRxAdvice] = useState('');
  const [rxPhotoDataUrl, setRxPhotoDataUrl] = useState<string | undefined>(undefined);
  const [rxPhotoName, setRxPhotoName] = useState<string | undefined>(undefined);
  const [rxSavedMsg, setRxSavedMsg] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRxPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRxPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptDoctor.trim() || !aptDate) return;
    const timeMatch = aptTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    let computedTime24 = '10:30';
    if (timeMatch) {
      let hours = parseInt(timeMatch[1], 10);
      const mins = timeMatch[2];
      const period = timeMatch[3]?.toUpperCase();
      if (period === 'PM' && hours < 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
      computedTime24 = `${hours.toString().padStart(2, '0')}:${mins}`;
    }
    onAddAppointment({
      id: `apt-${Date.now()}`,
      doctorName: aptDoctor.trim(),
      specialty: aptSpecialty.trim() || 'General Consultation',
      clinic: aptClinic.trim() || 'Family Clinic',
      date: aptDate,
      time24: computedTime24,
      time: aptTime,
      status: 'Upcoming',
      notes: aptNotes.trim() || undefined,
    });
    setAptDoctor('');
    setAptSpecialty('');
    setAptClinic('');
    setAptDate('');
    setAptNotes('');
    setShowAddApt(false);
  };

  const handleSavePostCheckup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rxReason.trim() || !rxAdvice.trim()) return;

    const aiSummary = summarizePrescription(
      rxDoctor.trim() || 'Doctor',
      rxReason.trim(),
      rxAdvice.trim(),
      parent.name
    );

    onAddPrescription({
      id: `rx-${Date.now()}`,
      date: rxDate,
      doctorName: rxDoctor.trim() || 'Doctor',
      consultationReason: rxReason.trim(),
      doctorAdvice: rxAdvice.trim(),
      aiSummary,
      photoDataUrl: rxPhotoDataUrl,
      photoFileName: rxPhotoName,
    });

    setRxReason('');
    setRxAdvice('');
    setRxPhotoDataUrl(undefined);
    setRxPhotoName(undefined);
    setRxSavedMsg(true);
    setTimeout(() => setRxSavedMsg(false), 3200);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#0D6665]">
            Digital Health Vault · {parent.name}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#142524]">
            Appointments &amp; Prescriptions
          </h1>
          <p className="text-[15px] text-[#4A615F] mt-1">
            Track upcoming doctor visits and log post-checkup advice with prescription photos and
            structured AI summaries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddApt(!showAddApt)}
          className="px-4 py-2.5 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddApt ? 'Close Reminder Form' : 'Add Checkup Reminder'}</span>
        </button>
      </div>

      {/* Add Upcoming Checkup Form */}
      {showAddApt && (
        <form
          onSubmit={handleCreateAppointment}
          className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#142524]">
            Schedule New Checkup Reminder
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={aptDoctor}
              onChange={(e) => setAptDoctor(e.target.value)}
              placeholder="Doctor name (e.g. Dr. Srinivas Rao)"
              className="px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
            <input
              type="text"
              value={aptSpecialty}
              onChange={(e) => setAptSpecialty(e.target.value)}
              placeholder="Specialty (e.g. Cardiology)"
              className="px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
            <input
              type="text"
              value={aptClinic}
              onChange={(e) => setAptClinic(e.target.value)}
              placeholder="Hospital / Clinic name"
              className="px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
            <input
              type="date"
              required
              value={aptDate}
              onChange={(e) => setAptDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm tabular-nums"
            />
            <input
              type="text"
              value={aptTime}
              onChange={(e) => setAptTime(e.target.value)}
              placeholder="Time (e.g. 10:30 AM)"
              className="px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
            <input
              type="text"
              value={aptNotes}
              onChange={(e) => setAptNotes(e.target.value)}
              placeholder="Reminder notes (e.g. Fasting blood test)"
              className="px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-white text-sm font-semibold cursor-pointer"
            >
              Save Checkup Reminder
            </button>
          </div>
        </form>
      )}

      {/* Upcoming Checkup Reminders */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-5 h-5 text-[#0D6665]" />
          <h2 className="font-display text-xl font-semibold text-[#142524]">
            Upcoming &amp; Recent Checkup Reminders
          </h2>
        </div>

        <div className="divide-y divide-[#EFE9DC]">
          {appointments.map((apt) => (
            <div
              key={apt.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#586E6C] tabular-nums">
                  {apt.date} · {apt.time} · {apt.clinic}
                </p>
                <p className="text-base font-semibold text-[#142524]">
                  {apt.doctorName}{' '}
                  <span className="font-normal text-[#506664]">— {apt.specialty}</span>
                </p>
                {apt.notes && <p className="text-sm text-[#4A605E]">{apt.notes}</p>}
              </div>

              <button
                type="button"
                onClick={() => onToggleAppointmentStatus(apt.id)}
                className={`self-start sm:self-center px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                  apt.status === 'Completed'
                    ? 'border-[#C2DFD7] bg-[#EDF7F4] text-[#0E6A52]'
                    : 'border-[#DFD7C4] bg-[#FBF8F3] hover:bg-[#F1EAE0] text-[#162625]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{apt.status === 'Completed' ? 'Completed' : 'Mark Attended'}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Log Post-Checkup Details & Prescription Photo Upload */}
      <section className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="w-5 h-5 text-[#0D6665]" />
            <div>
              <h2 className="font-display text-xl font-semibold text-[#142524]">
                Log Post-Checkup Details
              </h2>
              <p className="text-sm text-[#4F6563]">
                Record doctor’s advice and upload a prescription photo to generate an AI summary in
                your digital health vault.
              </p>
            </div>
          </div>
          {rxSavedMsg && (
            <span className="text-sm font-semibold text-[#0E6A52] inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Saved to Digital Health Vault</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSavePostCheckup} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
                Doctor Name
              </label>
              <input
                type="text"
                required
                value={rxDoctor}
                onChange={(e) => setRxDoctor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
                Visit Date
              </label>
              <input
                type="date"
                required
                value={rxDate}
                onChange={(e) => setRxDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
                Consultation Reason
              </label>
              <input
                type="text"
                required
                value={rxReason}
                onChange={(e) => setRxReason(e.target.value)}
                placeholder="e.g. Quarterly BP & Sugar Review"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-7">
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
                Doctor’s Advice &amp; Medication Changes
              </label>
              <textarea
                rows={4}
                required
                value={rxAdvice}
                onChange={(e) => setRxAdvice(e.target.value)}
                placeholder="e.g. Continue Telmisartan 40 mg morning, add 15 min evening walk, recheck HbA1c in 3 months..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#FBF8F3] text-sm"
              />
            </div>

            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-[#2A3F3D] mb-1.5">
                Upload Prescription Photo (with live preview)
              </label>
              <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-[#C7BDA6] bg-[#FBF8F3] hover:bg-[#F4EFE4] rounded-xl p-4 min-h-[112px] cursor-pointer text-center transition-colors">
                {rxPhotoDataUrl ? (
                  <div className="w-full space-y-2">
                    <img
                      src={rxPhotoDataUrl}
                      alt="Uploaded prescription preview"
                      className="w-full h-28 object-cover rounded-lg border border-[#DDD4C1]"
                    />
                    <p className="text-xs font-medium text-[#0D6665] truncate">{rxPhotoName}</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-[#0D6665]" />
                    <span className="text-xs font-semibold text-[#162625]">
                      Click to upload prescription image
                    </span>
                    <span className="text-[11px] text-[#5D7371]">PNG, JPG or photo from phone</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#0D6665] hover:bg-[#094F4E] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Save &amp; Generate AI Summary</span>
            </button>
          </div>
        </form>
      </section>

      {/* Digital Health Vault Records */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#142524]">
          Digital Prescription Vault ({prescriptions.length})
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {prescriptions.map((rx) => (
            <article
              key={rx.id}
              className="bg-white border border-[#E5DEC9] rounded-2xl p-6 space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#5A706E] tabular-nums">
                  {rx.date} · {rx.doctorName}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#142524]">
                  {rx.consultationReason}
                </h3>
              </div>

              <div className="bg-[#EEF5F4] border border-[#CFE3E1] rounded-xl p-4 space-y-1">
                <p className="text-xs font-semibold text-[#0B504F]">AI Vault Summary</p>
                <p className="text-sm leading-relaxed text-[#1A3F3E]">{rx.aiSummary}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#4B615F]">Doctor’s Advice</p>
                <p className="text-sm leading-relaxed text-[#354B49]">{rx.doctorAdvice}</p>
              </div>

              {rx.photoDataUrl ? (
                <div className="pt-2">
                  <img
                    src={rx.photoDataUrl}
                    alt={`Prescription from ${rx.doctorName}`}
                    className="w-full h-44 object-cover rounded-xl border border-[#DFD7C4]"
                  />
                  <p className="text-xs text-[#5D7371] mt-1.5">{rx.photoFileName}</p>
                </div>
              ) : (
                rx.photoFileName && (
                  <div className="pt-2 flex items-center gap-2 text-xs text-[#546A68]">
                    <ImageIcon className="w-4 h-4 text-[#0D6665]" />
                    <span>Archived file: {rx.photoFileName}</span>
                  </div>
                )
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
