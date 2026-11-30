export type RegionalLanguage =
  | 'Telugu'
  | 'Hindi'
  | 'Tamil'
  | 'Kannada'
  | 'Marathi'
  | 'Bengali'
  | 'English';

export type VoiceTone = 'Warm Indian Female' | 'Gentle Indian Male' | 'Custom Guardian Voice';

export type PhoneType = 'Keypad Feature Phone' | 'Smartphone';

export type RelationshipType =
  | 'Son'
  | 'Daughter'
  | 'Son-in-Law'
  | 'Daughter-in-Law'
  | 'Grandchild'
  | 'Caregiver';

export type EmergencyPreference =
  | 'SMS + Instant Phone Call'
  | 'WhatsApp + Instant Call'
  | 'Instant Phone Call Only'
  | 'Email + SMS Alert';

export type SidebarSection =
  | 'home'
  | 'automate-call'
  | 'health-dashboard'
  | 'diet-habits'
  | 'appointments'
  | 'daily-checkups'
  | 'companionship'
  | 'profile';

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  /** 24-hour clock format HH:mm for editable clock picker */
  time24: string;
  /** Human-readable meal relation e.g. "After Breakfast" */
  mealNote: string;
  /** Formatted timing string kept in sync e.g. "08:00 AM (After Breakfast)" */
  timing: string;
  purpose: string;
  takenToday?: boolean;
}

export interface MedicalReportMedia {
  id: string;
  title: string;
  fileName: string;
  fileType: string;
  uploadedAt: string;
  dataUrl?: string;
  aiAnalysis: string;
  cautions: string[];
}

export interface GuardianProfile {
  name: string;
  relationship: RelationshipType;
  phone: string;
  email: string;
  emergencyPreference: EmergencyPreference;
}

export interface ParentProfile {
  name: string;
  age: number;
  phone: string;
  phoneType: PhoneType;
  language: RegionalLanguage;
  voiceTone: VoiceTone;
  customVoiceFileName?: string;
  customVoiceDataUrl?: string;
  companionName: string;
  medications: MedicationItem[];
  foodsToAvoid: string[];
  allergies: string[];
  medicalHistory: string[];
  medicalReports: MedicalReportMedia[];
}

export interface TranscriptLine {
  speaker: 'ai' | 'parent';
  speakerName: string;
  text: string;
  translationHint?: string;
  timestamp: string;
}

export interface CallRecord {
  id: string;
  date: string;
  time: string;
  duration: string;
  phoneNumber: string;
  medicationFocused: string;
  timeSlot: string;
  language: RegionalLanguage;
  outcome: 'Medicine Confirmed' | 'Gentle Reminder Logged' | 'Emergency Escalated' | 'Wellness Check Completed';
  aiSummary: string;
  guardianNote: string;
  transcript: TranscriptLine[];
}

export interface MusicLaunchAction {
  query: string;
  youtubeUrl: string;
  youtubeMusicUrl: string;
  spotifyUrl: string;
  googleUrl: string;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  translationHint?: string;
  timestamp: string;
  isEmergency?: boolean;
  guardianQuietNote?: string;
  musicAction?: MusicLaunchAction;
  showFamilyCallCard?: boolean;
}

export interface AppointmentItem {
  id: string;
  doctorName: string;
  specialty: string;
  clinic: string;
  date: string;
  /** 24-hour clock HH:mm */
  time24: string;
  /** Formatted 12-hour clock display e.g. 10:30 AM */
  time: string;
  status: 'Upcoming' | 'Completed';
  notes?: string;
}

export interface PrescriptionRecord {
  id: string;
  date: string;
  time?: string;
  doctorName: string;
  consultationReason: string;
  doctorAdvice: string;
  aiSummary: string;
  photoDataUrl?: string;
  photoFileName?: string;
}

export interface DailyCheckupEntry {
  id: string;
  date: string;
  time?: string;
  tabletsTaken: 'Yes, all taken' | 'Partially taken' | 'Not yet';
  feelingGood: 'Cheerful & Active' | 'Calm & Resting' | 'Mild Fatigue' | 'Needs Attention';
  attendedAppointment: 'Yes' | 'No appointment today' | 'Rescheduled';
  messageForChildren: string;
  loggedBy: 'Voice Call' | 'Parent Check-in' | 'Guardian Entry';
}

export interface DietHabitItem {
  id: string;
  mealTime: 'Morning' | 'Lunch' | 'Evening Snack' | 'Dinner' | 'Daily Swap';
  title: string;
  description: string;
  benefit: string;
  completedToday: boolean;
  isCustom?: boolean;
}

export interface CareAppState {
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  guardian: GuardianProfile;
  parent: ParentProfile;
  callHistory: CallRecord[];
  appointments: AppointmentItem[];
  prescriptions: PrescriptionRecord[];
  dailyCheckups: DailyCheckupEntry[];
  dietHabits: DietHabitItem[];
  emergencyAlerts: { id: string; timestamp: string; message: string; resolved: boolean }[];
}
