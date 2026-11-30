import React, { useState, useEffect } from 'react';
import {
  Mic,
  PhoneCall,
  Activity,
  Utensils,
  FileHeart,
  ClipboardCheck,
  Music,
  UserCog,
  Edit3,
  LogOut,
  Menu,
  X,
  AlertTriangle,
} from 'lucide-react';
import {
  AppointmentItem,
  CallRecord,
  CareAppState,
  DailyCheckupEntry,
  DietHabitItem,
  GuardianProfile,
  ParentProfile,
  PrescriptionRecord,
  SidebarSection,
} from './types';
import { IMAGE_ASSETS, INITIAL_APP_STATE } from './data/initialData';
import { BrandLogo } from './components/BrandLogo';
import { LandingPage } from './components/LandingPage';
import { ProfileSetup } from './components/ProfileSetup';
import { HomeVoiceSection } from './components/HomeVoiceSection';
import { AutomateCallSection } from './components/AutomateCallSection';
import { HealthDashboardSection } from './components/HealthDashboardSection';
import { DietHabitsSection } from './components/DietHabitsSection';
import { AppointmentsVaultSection } from './components/AppointmentsVaultSection';
import { DailyCheckupsSection } from './components/DailyCheckupsSection';
import { CompanionshipSection } from './components/CompanionshipSection';
import { CallSimulatorModal } from './components/CallSimulatorModal';

const STORAGE_KEY = 'aashavoice_family_state_v1';

interface ActiveCallConfig {
  phoneNumber: string;
  medicationName: string;
  timeSlot: string;
}

const NAV_ITEMS: { id: SidebarSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home / Voice Agent', icon: Mic },
  { id: 'automate-call', label: 'Automate Call', icon: PhoneCall },
  { id: 'health-dashboard', label: 'Parent Health Dashboard', icon: Activity },
  { id: 'diet-habits', label: 'Food & Diet Habits', icon: Utensils },
  { id: 'appointments', label: 'Appointments & Prescriptions', icon: FileHeart },
  { id: 'daily-checkups', label: 'Daily Checkups Info', icon: ClipboardCheck },
  { id: 'companionship', label: 'Learning & Companionship', icon: Music },
  { id: 'profile', label: 'Guardian & Parent Profile', icon: UserCog },
];

function loadInitialState(): CareAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<CareAppState>;
    return {
      ...INITIAL_APP_STATE,
      ...parsed,
      guardian: { ...INITIAL_APP_STATE.guardian, ...(parsed.guardian || {}) },
      parent: { ...INITIAL_APP_STATE.parent, ...(parsed.parent || {}) },
    };
  } catch {
    return INITIAL_APP_STATE;
  }
}

export default function App() {
  const [appState, setAppState] = useState<CareAppState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<SidebarSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCall, setActiveCall] = useState<ActiveCallConfig | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // Ignore storage quota errors
    }
  }, [appState]);

  const handleQuickDemoLogin = () => {
    setAppState((prev) => ({
      ...prev,
      isAuthenticated: true,
      hasCompletedOnboarding: true,
    }));
    setActiveSection('home');
  };

  const handleSignUpComplete = (guardianName: string, email: string, phone: string) => {
    setAppState((prev) => ({
      ...prev,
      isAuthenticated: true,
      hasCompletedOnboarding: false,
      guardian: {
        ...prev.guardian,
        name: guardianName,
        email,
        phone,
      },
    }));
  };

  const handleSaveProfiles = (guardian: GuardianProfile, parent: ParentProfile) => {
    setAppState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      guardian,
      parent,
    }));
    if (!appState.hasCompletedOnboarding) {
      setActiveSection('home');
    }
  };

  const handleSaveCallRecord = (record: CallRecord, emergencyAlertText?: string) => {
    setAppState((prev) => ({
      ...prev,
      callHistory: [record, ...prev.callHistory],
      emergencyAlerts: emergencyAlertText
        ? [
            {
              id: `emg-${Date.now()}`,
              timestamp: `${record.date} · ${record.time}`,
              message: emergencyAlertText,
              resolved: false,
            },
            ...prev.emergencyAlerts,
          ]
        : prev.emergencyAlerts,
    }));
  };

  const handleEmergencyDetected = (alertMessage: string) => {
    const now = new Date();
    setAppState((prev) => ({
      ...prev,
      emergencyAlerts: [
        {
          id: `emg-${Date.now()}`,
          timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          message: alertMessage,
          resolved: false,
        },
        ...prev.emergencyAlerts,
      ],
    }));
  };

  const handleResolveAlert = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      emergencyAlerts: prev.emergencyAlerts.map((a) =>
        a.id === id ? { ...a, resolved: true } : a
      ),
    }));
  };

  const handleToggleMedicationToday = (medId: string) => {
    setAppState((prev) => ({
      ...prev,
      parent: {
        ...prev.parent,
        medications: prev.parent.medications.map((m) =>
          m.id === medId ? { ...m, takenToday: !m.takenToday } : m
        ),
      },
    }));
  };

  const handleToggleDietHabit = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      dietHabits: prev.dietHabits.map((h) =>
        h.id === id ? { ...h, completedToday: !h.completedToday } : h
      ),
    }));
  };

  const handleAddDietHabit = (habit: DietHabitItem) => {
    setAppState((prev) => ({
      ...prev,
      dietHabits: [habit, ...prev.dietHabits],
    }));
  };

  const handleAddAppointment = (apt: AppointmentItem) => {
    setAppState((prev) => ({
      ...prev,
      appointments: [apt, ...prev.appointments],
    }));
  };

  const handleToggleAppointmentStatus = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === id
          ? { ...apt, status: apt.status === 'Completed' ? 'Upcoming' : 'Completed' }
          : apt
      ),
    }));
  };

  const handleAddPrescription = (rx: PrescriptionRecord) => {
    setAppState((prev) => ({
      ...prev,
      prescriptions: [rx, ...prev.prescriptions],
    }));
  };

  const handleAddDailyCheckup = (entry: DailyCheckupEntry) => {
    setAppState((prev) => ({
      ...prev,
      dailyCheckups: [entry, ...prev.dailyCheckups],
    }));
  };

  const handleSignOut = () => {
    setAppState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
    setMobileMenuOpen(false);
  };

  // Screen 1: Default Opening Landing Page
  if (!appState.isAuthenticated) {
    return (
      <LandingPage
        sampleParent={appState.parent}
        sampleGuardian={appState.guardian}
        onQuickDemoLogin={handleQuickDemoLogin}
        onSignUpComplete={handleSignUpComplete}
      />
    );
  }

  // Screen 2: Post-Login Dual Profile Onboarding
  if (!appState.hasCompletedOnboarding) {
    return (
      <ProfileSetup
        guardian={appState.guardian}
        parent={appState.parent}
        isOnboarding
        onSave={handleSaveProfiles}
      />
    );
  }

  const activeAlerts = appState.emergencyAlerts.filter((a) => !a.resolved);

  // Screen 3: Main Authenticated Left-Sidebar Workspace
  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-[#E5DEC9]">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-[#EFE9DC] flex items-center justify-between">
        <BrandLogo size="md" />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#4B615F] hover:bg-[#F5F0E6] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Live Synced Parent & Guardian Profile Card */}
      <div className="p-4 border-b border-[#EFE9DC]">
        <div className="bg-[#FBF8F3] border border-[#E5DEC9] rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center gap-3">
            {!avatarFailed ? (
              <img
                src={IMAGE_ASSETS.parentAvatar}
                alt={appState.parent.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-11 h-11 rounded-full object-cover border border-[#DFD7C4] shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-[#0D6665] text-white flex items-center justify-center font-display font-semibold shrink-0">
                {appState.parent.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#142524] truncate">
                {appState.parent.name}
              </p>
              <p className="text-xs text-[#546A68] truncate">
                {appState.parent.age} yrs · {appState.parent.language}
              </p>
              <p className="text-[11px] text-[#0D6665] font-medium truncate">
                AI: {appState.parent.companionName} · {appState.parent.phoneType.split(' ')[0]}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#EAE2D1] text-xs">
            <span className="text-[#596F6D] truncate">
              Guardian: <strong className="text-[#162625]">{appState.guardian.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveSection('profile');
                setMobileMenuOpen(false);
              }}
              className="text-[#0D6665] hover:underline font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Workspace sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveSection(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-[#0D6665] text-[#FBF8F3]'
                  : 'text-[#314745] hover:bg-[#F5F0E6] hover:text-[#142524]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Offline Voice Demo Notice + Sign Out */}
      <div className="p-4 border-t border-[#EFE9DC] space-y-3">
        <p className="text-[11px] leading-relaxed text-[#5C7270]">
          Running in Offline Voice Demo Mode — Add API key in .env for Cloud Telephony
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full px-3.5 py-2 rounded-xl border border-[#DFD7C4] bg-[#FBF8F3] hover:bg-[#F2EBE0] text-xs font-semibold text-[#314745] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Return to Landing Page</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#162625] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-[276px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[290px] max-w-[85vw] h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-[#12201F]/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#FBF8F3]/95 backdrop-blur-sm border-b border-[#E5DEC9] px-4 h-15 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded-lg border border-[#DFD7C4] bg-white text-[#162625] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={() =>
              setActiveCall({
                phoneNumber: appState.parent.phone,
                medicationName: appState.parent.medications[0]
                  ? `${appState.parent.medications[0].name} ${appState.parent.medications[0].dosage}`
                  : 'Daily Wellness Check',
                timeSlot: 'Instant Check-in',
              })
            }
            className="px-3 py-1.5 rounded-lg bg-[#0D6665] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            AI Call
          </button>
        </header>

        {/* Active Emergency Escalation Banner (Only shown when triggered) */}
        {activeAlerts.length > 0 && (
          <div className="bg-[#9E2A2B] text-white px-5 sm:px-8 py-3.5">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-sm">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Emergency Guardian Escalation ({activeAlerts[0].timestamp})
                  </p>
                  <p className="text-xs text-[#FCE7E7] mt-0.5">{activeAlerts[0].message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleResolveAlert(activeAlerts[0].id)}
                className="self-start sm:self-center px-3.5 py-1.5 rounded-lg bg-white text-[#9E2A2B] text-xs font-semibold shrink-0 cursor-pointer"
              >
                Acknowledge Alert
              </button>
            </div>
          </div>
        )}

        {/* Section Content Viewport */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 py-7 lg:py-9">
          {activeSection === 'home' && (
            <HomeVoiceSection
              parent={appState.parent}
              guardian={appState.guardian}
              onTriggerSimulatedCall={(phoneNumber, medicationName, timeSlot) =>
                setActiveCall({ phoneNumber, medicationName, timeSlot })
              }
              onEmergencyDetected={handleEmergencyDetected}
            />
          )}

          {activeSection === 'automate-call' && (
            <AutomateCallSection
              calls={appState.callHistory}
              parent={appState.parent}
              onTriggerQuickCall={() =>
                setActiveCall({
                  phoneNumber: appState.parent.phone,
                  medicationName: appState.parent.medications[0]
                    ? `${appState.parent.medications[0].name} ${appState.parent.medications[0].dosage}`
                    : 'Daily Wellness Check',
                  timeSlot: 'Scheduled Check-in',
                })
              }
            />
          )}

          {activeSection === 'health-dashboard' && (
            <HealthDashboardSection
              parent={appState.parent}
              calls={appState.callHistory}
              checkups={appState.dailyCheckups}
              onToggleMedicationToday={handleToggleMedicationToday}
            />
          )}

          {activeSection === 'diet-habits' && (
            <DietHabitsSection
              parent={appState.parent}
              habits={appState.dietHabits}
              onToggleHabit={handleToggleDietHabit}
              onAddHabit={handleAddDietHabit}
            />
          )}

          {activeSection === 'appointments' && (
            <AppointmentsVaultSection
              parent={appState.parent}
              appointments={appState.appointments}
              prescriptions={appState.prescriptions}
              onAddAppointment={handleAddAppointment}
              onToggleAppointmentStatus={handleToggleAppointmentStatus}
              onAddPrescription={handleAddPrescription}
            />
          )}

          {activeSection === 'daily-checkups' && (
            <DailyCheckupsSection
              parent={appState.parent}
              guardian={appState.guardian}
              checkups={appState.dailyCheckups}
              onAddCheckup={handleAddDailyCheckup}
            />
          )}

          {activeSection === 'companionship' && (
            <CompanionshipSection parent={appState.parent} guardian={appState.guardian} />
          )}

          {activeSection === 'profile' && (
            <ProfileSetup
              guardian={appState.guardian}
              parent={appState.parent}
              onSave={handleSaveProfiles}
            />
          )}
        </main>
      </div>

      {/* Live Keypad Phone Call Simulator Modal */}
      {activeCall && (
        <CallSimulatorModal
          phoneNumber={activeCall.phoneNumber}
          medicationName={activeCall.medicationName}
          timeSlot={activeCall.timeSlot}
          parent={appState.parent}
          guardian={appState.guardian}
          onClose={() => setActiveCall(null)}
          onSaveCallRecord={(record, emergencyMsg) => {
            handleSaveCallRecord(record, emergencyMsg);
          }}
          onViewCallHistory={() => {
            setActiveCall(null);
            setActiveSection('automate-call');
          }}
        />
      )}
    </div>
  );
}
