import React, { useState, useEffect } from 'react';
import {
  User,
  Heart,
  Phone,
  Upload,
  Plus,
  Trash2,
  Check,
  Volume2,
  ArrowRight,
  Clock,
  FileText,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  GuardianProfile,
  ParentProfile,
  RelationshipType,
  EmergencyPreference,
  PhoneType,
  RegionalLanguage,
  VoiceTone,
  MedicationItem,
  MedicalReportMedia,
} from '../types';
import {
  SUPPORTED_LANGUAGES,
  COMPANION_PRESETS,
  IMAGE_ASSETS,
  formatTime24To12,
} from '../data/initialData';
import {
  speakText,
  getLocalizedGreetingBlock,
  analyzeMedicalReport,
  findBestVoiceForLocale,
  subscribeVoicesChanged,
} from '../utils/voiceEngine';

interface ProfileSetupProps {
  guardian: GuardianProfile;
  parent: ParentProfile;
  isOnboarding?: boolean;
  onSave: (guardian: GuardianProfile, parent: ParentProfile) => void;
  onCancel?: () => void;
}

const RELATIONSHIPS: RelationshipType[] = [
  'Son',
  'Daughter',
  'Son-in-Law',
  'Daughter-in-Law',
  'Grandchild',
  'Caregiver',
];

const EMERGENCY_PREFS: EmergencyPreference[] = [
  'SMS + Instant Phone Call',
  'WhatsApp + Instant Call',
  'Instant Phone Call Only',
  'Email + SMS Alert',
];

const VOICE_TONES: VoiceTone[] = [
  'Warm Indian Female',
  'Gentle Indian Male',
  'Custom Guardian Voice',
];

export function ProfileSetup({
  guardian,
  parent,
  isOnboarding = false,
  onSave,
  onCancel,
}: ProfileSetupProps) {
  const [activeTab, setActiveTab] = useState<'guardian' | 'parent'>('guardian');
  const [guardianForm, setGuardianForm] = useState<GuardianProfile>({ ...guardian });
  const [parentForm, setParentForm] = useState<ParentProfile>({
    ...parent,
    medications: [...parent.medications],
    foodsToAvoid: [...parent.foodsToAvoid],
    allergies: [...parent.allergies],
    medicalHistory: [...parent.medicalHistory],
    medicalReports: [...(parent.medicalReports || [])],
  });

  const [foodsText, setFoodsText] = useState(parent.foodsToAvoid.join(', '));
  const [allergiesText, setAllergiesText] = useState(parent.allergies.join(', '));
  const [historyText, setHistoryText] = useState(parent.medicalHistory.join(', '));

  // New medication state with real clock picker
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedTime24, setNewMedTime24] = useState('08:00');
  const [newMedMealNote, setNewMedMealNote] = useState('After Breakfast');
  const [newMedPurpose, setNewMedPurpose] = useState('');

  // Medical report / scan media upload state
  const [reportTitle, setReportTitle] = useState('');

  // Track browser speechSynthesis voice list updates dynamically
  const [, setVoicesVersion] = useState(0);

  useEffect(() => {
    return subscribeVoicesChanged(() => {
      setVoicesVersion((v) => v + 1);
    });
  }, []);

  const matchedBrowserVoice = findBestVoiceForLocale(
    parentForm.language,
    parentForm.voiceTone
  );

  useEffect(() => {
    setGuardianForm({ ...guardian });
    setParentForm({
      ...parent,
      medications: [...parent.medications],
      foodsToAvoid: [...parent.foodsToAvoid],
      allergies: [...parent.allergies],
      medicalHistory: [...parent.medicalHistory],
      medicalReports: [...(parent.medicalReports || [])],
    });
    setFoodsText(parent.foodsToAvoid.join(', '));
    setAllergiesText(parent.allergies.join(', '));
    setHistoryText(parent.medicalHistory.join(', '));
  }, [guardian, parent]);

  const handleVoiceFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setParentForm((prev) => ({
        ...prev,
        voiceTone: 'Custom Guardian Voice',
        customVoiceFileName: file.name,
        customVoiceDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleMedicalMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const currentParentSnapshot: ParentProfile = {
        ...parentForm,
        allergies: splitCleanList(allergiesText),
        foodsToAvoid: splitCleanList(foodsText),
        medicalHistory: splitCleanList(historyText),
      };
      const analyzed = analyzeMedicalReport(reportTitle, file.name, currentParentSnapshot);
      const newReport: MedicalReportMedia = {
        id: `rep-${Date.now()}`,
        title: analyzed.title,
        fileName: analyzed.fileName,
        fileType: file.type || 'application/octet-stream',
        uploadedAt: new Date().toISOString().split('T')[0],
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        aiAnalysis: analyzed.aiAnalysis,
        cautions: analyzed.cautions,
      };
      setParentForm((prev) => ({
        ...prev,
        medicalReports: [newReport, ...prev.medicalReports],
      }));
      setReportTitle('');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveReport = (id: string) => {
    setParentForm((prev) => ({
      ...prev,
      medicalReports: prev.medicalReports.filter((r) => r.id !== id),
    }));
  };

  const handleUpdateMedicationTime = (id: string, time24: string) => {
    setParentForm((prev) => ({
      ...prev,
      medications: prev.medications.map((m) =>
        m.id === id
          ? {
              ...m,
              time24,
              timing: `${formatTime24To12(time24)} (${m.mealNote || 'Daily'})`,
            }
          : m
      ),
    }));
  };

  const handleAddMedication = () => {
    if (!newMedName.trim()) return;
    const formattedTime = formatTime24To12(newMedTime24);
    const mealNote = newMedMealNote.trim() || 'After Meal';
    const med: MedicationItem = {
      id: `med-${Date.now()}`,
      name: newMedName.trim(),
      dosage: newMedDosage.trim() || '1 tablet',
      time24: newMedTime24,
      mealNote,
      timing: `${formattedTime} (${mealNote})`,
      purpose: newMedPurpose.trim() || 'Daily Wellness',
      takenToday: false,
    };
    setParentForm((prev) => ({
      ...prev,
      medications: [...prev.medications, med],
    }));
    setNewMedName('');
    setNewMedDosage('');
    setNewMedPurpose('');
  };

  const handleRemoveMedication = (id: string) => {
    setParentForm((prev) => ({
      ...prev,
      medications: prev.medications.filter((m) => m.id !== id),
    }));
  };

  const splitCleanList = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedParent: ParentProfile = {
      ...parentForm,
      companionName: parentForm.companionName.trim() || 'CareBridge',
      foodsToAvoid: splitCleanList(foodsText),
      allergies: splitCleanList(allergiesText),
      medicalHistory: splitCleanList(historyText),
    };
    onSave(guardianForm, updatedParent);
  };

  const handlePreviewVoice = () => {
    const block = getLocalizedGreetingBlock(
      parentForm.name,
      parentForm.companionName || 'CareBridge',
      parentForm.language,
      parentForm.medications[0]?.name
    );
    speakText(block.text, parentForm.language, parentForm.voiceTone, undefined, block.phonetic);
  };

  return (
    <div className={isOnboarding ? 'min-h-screen carebridge-canvas py-10 px-5 sm:px-8' : 'space-y-6'}>
      <div className={isOnboarding ? 'max-w-4xl mx-auto space-y-6' : 'space-y-6'}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-[#0B5D5B]">
              {isOnboarding ? 'Post-Login Onboarding · 2 Simple Steps' : 'Edit Family Profile'}
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#122221]">
              {isOnboarding ? 'Set up Guardian & Parent Profiles' : 'Guardian & Parent Profile'}
            </h1>
            <p className="text-[15px] text-[#4A615F]">
              All edits automatically sync across CareBridgeAI — phone numbers, custom AI name,
              language, voice model, medication clock times, and medical scan cautions.
            </p>
          </div>
          {!isOnboarding && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="self-start sm:self-center px-3.5 py-2 rounded-xl border border-[#D8CEBA] bg-white hover:bg-[#F5F0E6] text-xs font-semibold text-[#304745] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close Panel</span>
            </button>
          )}
        </div>

        {/* Step / Tab Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 bg-[#ECE5D6] rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('guardian')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors cursor-pointer ${
              activeTab === 'guardian'
                ? 'bg-white text-[#122221] shadow-xs'
                : 'text-[#4B615F] hover:text-[#122221]'
            }`}
          >
            <span className="w-8 h-8 rounded-lg bg-[#0B5D5B]/10 text-[#0B5D5B] flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs text-[#5B706E]">Step 1</p>
              <p className="text-sm font-semibold">Guardian Profile ({guardianForm.name || 'You'})</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('parent')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors cursor-pointer ${
              activeTab === 'parent'
                ? 'bg-white text-[#122221] shadow-xs'
                : 'text-[#4B615F] hover:text-[#122221]'
            }`}
          >
            <span className="w-8 h-8 rounded-lg bg-[#0B5D5B]/10 text-[#0B5D5B] flex items-center justify-center shrink-0">
              <Heart className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs text-[#5B706E]">Step 2</p>
              <p className="text-sm font-semibold">
                Parent Profile ({parentForm.name || 'Parent'})
              </p>
            </div>
          </button>
        </div>

        <form onSubmit={handleSaveAll} className="carebridge-card rounded-2xl p-6 sm:p-8 space-y-8">
          {activeTab === 'guardian' ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4 pb-5 border-b border-[#EFE9DC]">
                <img
                  src={IMAGE_ASSETS.guardianAvatar}
                  alt={guardianForm.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border border-[#DFD7C4]"
                />
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#122221]">
                    Guardian Contact &amp; Alert Preferences
                  </h2>
                  <p className="text-sm text-[#4F6563]">
                    Updating your name or phone number updates all family call shortcuts &amp;
                    alerts automatically.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Guardian Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guardianForm.name}
                    onChange={(e) => setGuardianForm({ ...guardianForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Relationship to Parent
                  </label>
                  <select
                    value={guardianForm.relationship}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        relationship: e.target.value as RelationshipType,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423]"
                  >
                    {RELATIONSHIPS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Guardian Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={guardianForm.phone}
                    onChange={(e) => setGuardianForm({ ...guardianForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423] tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Emergency Notification Preference
                  </label>
                  <select
                    value={guardianForm.emergencyPreference}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        emergencyPreference: e.target.value as EmergencyPreference,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423]"
                  >
                    {EMERGENCY_PREFS.map((pref) => (
                      <option key={pref} value={pref}>
                        {pref}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#EFE9DC]">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl border border-[#0B5D5B] text-[#0B5D5B] hover:bg-[#EAF4F3] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save &amp; Close</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('parent')}
                  className="px-5 py-2.5 rounded-xl bg-[#0B5D5B] hover:bg-[#084645] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Next: Parent Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Parent Basic Info */}
              <div className="flex items-center gap-4 pb-5 border-b border-[#EFE9DC]">
                <img
                  src={IMAGE_ASSETS.parentAvatar}
                  alt={parentForm.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border border-[#DFD7C4]"
                />
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#122221]">
                    Parent Care, Regional Voice &amp; Medical History
                  </h2>
                  <p className="text-sm text-[#4F6563]">
                    The AI speaks by default in your parent’s preferred language using the exact AI
                    name and voice model you choose here.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Parent Name
                  </label>
                  <input
                    type="text"
                    required
                    value={parentForm.name}
                    onChange={(e) => setParentForm({ ...parentForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">Age</label>
                  <input
                    type="number"
                    min={45}
                    max={110}
                    required
                    value={parentForm.age}
                    onChange={(e) =>
                      setParentForm({ ...parentForm, age: Number(e.target.value) || 68 })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Parent Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#5D7371] absolute left-3.5 top-3.5" />
                    <input
                      type="tel"
                      required
                      value={parentForm.phone}
                      onChange={(e) => setParentForm({ ...parentForm, phone: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423] tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Phone Type
                  </label>
                  <select
                    value={parentForm.phoneType}
                    onChange={(e) =>
                      setParentForm({ ...parentForm, phoneType: e.target.value as PhoneType })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423]"
                  >
                    <option value="Keypad Feature Phone">Keypad Feature Phone (Basic)</option>
                    <option value="Smartphone">Smartphone</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Default Spoken Language
                  </label>
                  <select
                    value={parentForm.language}
                    onChange={(e) =>
                      setParentForm({
                        ...parentForm,
                        language: e.target.value as RegionalLanguage,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-[15px] text-[#142423]"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.name} value={l.name}>
                        {l.name} ({l.nativeLabel})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Voice Model & Custom AI Companion Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EFE9DC]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-semibold text-[#1D312F]">
                      Voice Model &amp; Accent
                    </label>
                    <button
                      type="button"
                      onClick={handlePreviewVoice}
                      className="text-xs font-semibold text-[#0B5D5B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Hear in {parentForm.language}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {VOICE_TONES.map((tone) => (
                      <label
                        key={tone}
                        className={`flex items-center justify-between px-4 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                          parentForm.voiceTone === tone
                            ? 'border-[#0B5D5B] bg-[#EAF4F3] text-[#0A3E3D]'
                            : 'border-[#E4DCCB] bg-[#F8F5EE] text-[#354B49]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-sm font-medium">
                          <input
                            type="radio"
                            name="voiceTone"
                            checked={parentForm.voiceTone === tone}
                            onChange={() => setParentForm({ ...parentForm, voiceTone: tone })}
                            className="accent-[#0B5D5B]"
                          />
                          {tone}
                        </span>
                      </label>
                    ))}
                  </div>

                  {/* Active Browser Locale Voice Match Info */}
                  <div className="bg-[#EAF4F3] border border-[#CBE0DE] rounded-xl px-4 py-3 text-xs text-[#194746] space-y-1">
                    <p className="font-semibold text-[#0B5D5B]">
                      Web Speech Voice for {parentForm.language} ({matchedBrowserVoice.locale})
                    </p>
                    <p>
                      {matchedBrowserVoice.voice
                        ? `${matchedBrowserVoice.voice.name} · ${matchedBrowserVoice.qualityTier}${
                            matchedBrowserVoice.availableLocaleVoices.length > 1
                              ? ` (${matchedBrowserVoice.availableLocaleVoices.length} locale voices available)`
                              : ''
                          }`
                        : `Browser default speech voice (${matchedBrowserVoice.locale})`}
                    </p>
                  </div>

                  {/* Custom Guardian Voice Upload */}
                  <div className="bg-[#F8F5EE] border border-dashed border-[#C9BFA9] rounded-xl p-4 space-y-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-[#1D312F] cursor-pointer">
                      <Upload className="w-4 h-4 text-[#0B5D5B]" />
                      <span>Upload Custom Guardian Voice Clip</span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleVoiceFileUpload}
                        className="sr-only"
                      />
                    </label>
                    <p className="text-xs text-[#596F6D]">
                      Uploading a clip switches the Home Voice Agent and calls to your custom voice
                      profile immediately upon saving.
                    </p>
                    {parentForm.customVoiceFileName && (
                      <div className="pt-2 space-y-2">
                        <p className="text-xs font-semibold text-[#0B5D5B]">
                          Active voice file: {parentForm.customVoiceFileName}
                        </p>
                        {parentForm.customVoiceDataUrl && (
                          <audio
                            controls
                            src={parentForm.customVoiceDataUrl}
                            className="w-full h-9"
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Custom AI Companion Name */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-semibold text-[#1D312F]">
                      Custom AI Companion Name
                    </label>
                    <p className="text-xs text-[#566C6A] mt-0.5">
                      Your parent will call the AI by this name only across home voice &amp; calls.
                    </p>
                  </div>
                  <input
                    type="text"
                    required
                    value={parentForm.companionName}
                    onChange={(e) =>
                      setParentForm({ ...parentForm, companionName: e.target.value })
                    }
                    placeholder="Type any name (e.g. CareBridge, Chinnu, Radha, Karthik)"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#0B5D5B]/50 bg-white text-[15px] font-semibold text-[#122221]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {COMPANION_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setParentForm({ ...parentForm, companionName: preset.name })
                        }
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          parentForm.companionName === preset.name
                            ? 'border-[#0B5D5B] bg-[#EAF4F3]'
                            : 'border-[#E4DCCB] bg-[#F8F5EE] hover:bg-[#F2ECE0]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#122221]">{preset.name}</p>
                        <p className="text-xs text-[#566C6A] mt-0.5">{preset.trait}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Current Medications & Editable Clock Timings */}
              <div className="space-y-4 pt-4 border-t border-[#EFE9DC]">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#122221]">
                    Current Medications &amp; Clock Timings
                  </h3>
                  <p className="text-sm text-[#4F6563]">
                    Pick any exact clock time below — every change updates call schedules and
                    displays automatically.
                  </p>
                </div>

                <div className="divide-y divide-[#EFE9DC] border border-[#E4DCCB] rounded-xl overflow-hidden">
                  {parentForm.medications.map((med) => (
                    <div
                      key={med.id}
                      className="px-4 py-3 bg-[#F8F5EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#122221]">
                          {med.name}{' '}
                          <span className="font-normal text-[#4F6563]">({med.dosage})</span>
                        </p>
                        <p className="text-xs text-[#556B69] tabular-nums">
                          {med.timing} · {med.purpose}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 text-xs text-[#374F4D]">
                          <Clock className="w-3.5 h-3.5 text-[#0B5D5B]" />
                          <input
                            type="time"
                            value={med.time24 || '08:00'}
                            onChange={(e) => handleUpdateMedicationTime(med.id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#D8CEBA] bg-white text-xs font-mono tabular-nums text-[#142423]"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleRemoveMedication(med.id)}
                          className="text-xs font-medium text-[#9D3B2C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    placeholder="Medicine name"
                    className="sm:col-span-3 px-3.5 py-2 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm"
                  />
                  <input
                    type="text"
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    placeholder="Dosage (5 mg)"
                    className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm"
                  />
                  <input
                    type="time"
                    value={newMedTime24}
                    onChange={(e) => setNewMedTime24(e.target.value)}
                    aria-label="Medication clock time"
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm font-mono tabular-nums"
                  />
                  <input
                    type="text"
                    value={newMedMealNote}
                    onChange={(e) => setNewMedMealNote(e.target.value)}
                    placeholder="After Breakfast"
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm"
                  />
                  <input
                    type="text"
                    value={newMedPurpose}
                    onChange={(e) => setNewMedPurpose(e.target.value)}
                    placeholder="Purpose"
                    className="sm:col-span-1 px-2.5 py-2 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddMedication}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#142423] hover:bg-[#233A38] text-white text-sm font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Foods to Avoid, Allergies, Medical History */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-[#EFE9DC]">
                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Foods to Avoid (comma separated)
                  </label>
                  <textarea
                    rows={3}
                    value={foodsText}
                    onChange={(e) => setFoodsText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm text-[#142423]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Known Allergies
                  </label>
                  <textarea
                    rows={3}
                    value={allergiesText}
                    onChange={(e) => setAllergiesText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm text-[#142423]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1D312F] mb-1.5">
                    Medical History
                  </label>
                  <textarea
                    rows={3}
                    value={historyText}
                    onChange={(e) => setHistoryText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-[#F8F5EE] text-sm text-[#142423]"
                  />
                </div>
              </div>

              {/* Medical History Media Upload (Reports & Scans) with AI Analysis */}
              <div className="space-y-4 pt-4 border-t border-[#EFE9DC]">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#122221]">
                    Medical Reports &amp; Scans (Media Upload + AI Caution Memory)
                  </h3>
                  <p className="text-sm text-[#4F6563]">
                    Upload lab reports, X-rays, or scans. {parentForm.companionName || 'CareBridge'}{' '}
                    analyzes them automatically and stays cautious about your parent’s health
                    preferences in every conversation.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-[#F8F5EE] border border-dashed border-[#C7BDA6] rounded-xl p-4">
                  <input
                    type="text"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    placeholder="Report label (e.g. Knee X-Ray, HbA1c Lab Report, ECG)"
                    className="md:col-span-7 px-3.5 py-2.5 rounded-xl border border-[#D8CEBA] bg-white text-sm"
                  />
                  <label className="md:col-span-5 px-4 py-2.5 rounded-xl bg-[#0B5D5B] hover:bg-[#084645] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>Upload Report / Scan Media</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleMedicalMediaUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {parentForm.medicalReports.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {parentForm.medicalReports.map((rep) => (
                      <div
                        key={rep.id}
                        className="bg-[#F8F5EE] border border-[#E4DCCB] rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-[#0B5D5B] shrink-0 mt-1" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#122221] truncate">
                                {rep.title}
                              </p>
                              <p className="text-xs text-[#596F6D] truncate tabular-nums">
                                {rep.fileName} · {rep.uploadedAt}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveReport(rep.id)}
                            aria-label="Remove report"
                            className="p-1 text-[#9D3B2C] hover:bg-[#FCEEEE] rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {rep.dataUrl && rep.fileType.startsWith('image/') && (
                          <img
                            src={rep.dataUrl}
                            alt={rep.title}
                            className="w-full h-32 object-cover rounded-lg border border-[#DDD4C1]"
                          />
                        )}

                        <p className="text-xs leading-relaxed text-[#2C4240] bg-white border border-[#EAE2D1] rounded-lg p-3">
                          <strong className="text-[#0B5D5B]">AI Analysis: </strong>
                          {rep.aiAnalysis}
                        </p>

                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-[#8A5A10] flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Remembered Cautions</span>
                          </p>
                          <ul className="space-y-1 text-xs text-[#3C5250]">
                            {rep.cautions.map((c, idx) => (
                              <li key={idx}>• {c}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#EFE9DC]">
                <button
                  type="button"
                  onClick={() => setActiveTab('guardian')}
                  className="px-4 py-2.5 rounded-xl border border-[#D4CBB7] text-sm font-semibold text-[#1F3432] hover:bg-[#F5F0E6] cursor-pointer"
                >
                  Back to Guardian Tab
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#0B5D5B] hover:bg-[#084645] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isOnboarding
                      ? 'Save & Launch CareBridgeAI'
                      : 'Save Profile & Close'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
