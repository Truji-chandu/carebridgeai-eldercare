import { CareAppState, RegionalLanguage } from '../types';

export const IMAGE_ASSETS = {
  hero: '/src/assets/images/hero_eldercare_family_1796029651110.jpg',
  parentAvatar: '/src/assets/images/avatar_parent_lakshmi_1796029651048.jpg',
  guardianAvatar: '/src/assets/images/avatar_guardian_arjun_1796029652076.jpg',
  dietMeal: '/src/assets/images/diet_indian_meal_1796029651052.jpg',
} as const;

export function formatTime24To12(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24 || '08:00 AM';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${period}`;
}

export const SUPPORTED_LANGUAGES: {
  name: RegionalLanguage;
  nativeLabel: string;
  greetingSample: string;
  phoneticSample: string;
  bcp47: string;
}[] = [
  {
    name: 'Telugu',
    nativeLabel: 'తెలుగు',
    greetingSample: 'నమస్కారం అమ్మగారు! ఉదయం మందులు వేసుకున్నారా?',
    phoneticSample: 'Namaskaram Ammagaru! Udayam mandulu vesukunnara?',
    bcp47: 'te-IN',
  },
  {
    name: 'Hindi',
    nativeLabel: 'हिन्दी',
    greetingSample: 'नमस्ते माता जी! क्या आपने सुबह की दवाई ले ली?',
    phoneticSample: 'Namaste Mata ji! Kya aapne subah ki dawai le li?',
    bcp47: 'hi-IN',
  },
  {
    name: 'Tamil',
    nativeLabel: 'தமிழ்',
    greetingSample: 'வணக்கம் அம்மா! காலை மாத்திரை போட்டுக்கொண்டீர்களா?',
    phoneticSample: 'Vanakkam Amma! Kaalai maathirai pottu kondeergala?',
    bcp47: 'ta-IN',
  },
  {
    name: 'Kannada',
    nativeLabel: 'ಕನ್ನಡ',
    greetingSample: 'ನಮಸ್ಕಾರ ಅಮ್ಮ! ಬೆಳಗಿನ ಮಾತ್ರೆ ತೆಗೆದುಕೊಂಡಿರಾ?',
    phoneticSample: 'Namaskara Amma! Belagina maatre tegedukondira?',
    bcp47: 'kn-IN',
  },
  {
    name: 'Marathi',
    nativeLabel: 'मराठी',
    greetingSample: 'नमस्कार आई! सकाळची गोळी घेतलीत का?',
    phoneticSample: 'Namaskar Aai! Sakalchi goli ghetlit ka?',
    bcp47: 'mr-IN',
  },
  {
    name: 'Bengali',
    nativeLabel: 'বাংলা',
    greetingSample: 'নমস্কার মা! সকালের ওষুধটা কি খেয়েছেন?',
    phoneticSample: 'Nomoshkar Ma! Shokaler oshudhta ki kheyechen?',
    bcp47: 'bn-IN',
  },
  {
    name: 'English',
    nativeLabel: 'Indian English',
    greetingSample:
      'Namaste Amma! Hope your morning started peacefully. Have you taken your morning tablet?',
    phoneticSample:
      'Namaste Amma! Hope your morning started peacefully. Have you taken your morning tablet?',
    bcp47: 'en-IN',
  },
];

export const COMPANION_PRESETS = [
  { name: 'CareBridge', trait: 'Default calm eldercare companion' },
  { name: 'Aasha', trait: 'Warm, gentle mother-tongue voice' },
  { name: 'Ananya', trait: 'Cheerful daily check-in companion' },
  { name: 'Karthik', trait: 'Respectful, reassuring son-like voice' },
];

export const INITIAL_APP_STATE: CareAppState = {
  isAuthenticated: false,
  hasCompletedOnboarding: true,
  guardian: {
    name: 'Arjun Rao',
    relationship: 'Son',
    phone: '+91 98480 41290',
    email: 'arjun.rao@carebridge.in',
    emergencyPreference: 'SMS + Instant Phone Call',
  },
  parent: {
    name: 'Lakshmi Devi',
    age: 68,
    phone: '+91 94401 77823',
    phoneType: 'Keypad Feature Phone',
    language: 'Telugu',
    voiceTone: 'Warm Indian Female',
    customVoiceFileName: '',
    companionName: 'CareBridge',
    medications: [
      {
        id: 'med-1',
        name: 'Telmisartan',
        dosage: '40 mg',
        time24: '08:00',
        mealNote: 'After Breakfast',
        timing: '08:00 AM (After Breakfast)',
        purpose: 'Blood Pressure Support',
        takenToday: true,
      },
      {
        id: 'med-2',
        name: 'Metformin',
        dosage: '500 mg',
        time24: '13:30',
        mealNote: 'After Lunch',
        timing: '01:30 PM (After Lunch)',
        purpose: 'Blood Sugar Balance',
        takenToday: true,
      },
      {
        id: 'med-3',
        name: 'Calcium + Vitamin D3',
        dosage: '500 mg',
        time24: '21:00',
        mealNote: 'After Dinner',
        timing: '09:00 PM (After Dinner)',
        purpose: 'Bone & Joint Strength',
        takenToday: false,
      },
    ],
    foodsToAvoid: [
      'Pickles & high-salt papads',
      'Deep-fried evening snacks',
      'Refined white sugar sweets',
    ],
    allergies: ['Peanuts', 'Penicillin'],
    medicalHistory: [
      'Mild Hypertension (managed 6 yrs)',
      'Type-2 Diabetes (borderline)',
      'Mild knee osteoarthritis',
    ],
    medicalReports: [
      {
        id: 'rep-1',
        title: 'Quarterly HbA1c & Lipid Profile Report',
        fileName: 'lakshmi_lab_report_nov2026.pdf',
        fileType: 'application/pdf',
        uploadedAt: '2026-11-04',
        aiAnalysis:
          'HbA1c at 6.6% (borderline controlled) and resting BP 128/80 mmHg. AI remembers to encourage low-sodium home food, gentle post-meal walks, and strictly avoid peanut or high-sugar snack suggestions.',
        cautions: [
          'Avoid high-sodium pickles and papads due to mild hypertension',
          'Keep evening snacks low-glycemic and strictly peanut-free',
          'Encourage warm knee compress rather than strenuous stairs',
        ],
      },
    ],
  },
  callHistory: [
    {
      id: 'call-101',
      date: '2026-11-30',
      time: '08:05 AM',
      duration: '01m 48s',
      phoneNumber: '+91 94401 77823',
      medicationFocused: 'Telmisartan 40 mg',
      timeSlot: '08:00 AM',
      language: 'Telugu',
      outcome: 'Medicine Confirmed',
      aiSummary:
        'Lakshmi garu answered on the second ring in cheerful spirits. Confirmed she had two steamed idlis and took Telmisartan 40 mg with warm water.',
      guardianNote: 'Morning BP dose confirmed on schedule. No concerns noted.',
      transcript: [
        {
          speaker: 'ai',
          speakerName: 'CareBridge',
          text: 'నమస్కారం లక్ష్మి అమ్మగారు! శుభోదయం. నేను CareBridge మాట్లాడుతున్నాను. ఈరోజు ఉదయం మీకు ఎలా ఉంది? టిఫిన్ చేశారా?',
          translationHint:
            'Namaskaram Lakshmi Ammagaru! Good morning, this is CareBridge speaking. How are you feeling this morning? Did you have breakfast?',
          timestamp: '08:05:04',
        },
        {
          speaker: 'parent',
          speakerName: 'Lakshmi Devi',
          text: 'బాగున్నాను. ఇప్పుడే రెండు ఇడ్లీలు తిన్నాను, టీ కూడా తాగాను.',
          timestamp: '08:05:22',
        },
        {
          speaker: 'ai',
          speakerName: 'CareBridge',
          text: 'చాలా సంతోషం అమ్మగారు! భోజనం తర్వాత ఉదయం బీపీ టాబ్లెట్ (Telmisartan 40mg) వేసుకున్నారా?',
          translationHint:
            'Very happy to hear that! Did you take your morning BP tablet (Telmisartan 40mg) after breakfast?',
          timestamp: '08:05:35',
        },
        {
          speaker: 'parent',
          speakerName: 'Lakshmi Devi',
          text: 'అవును, గోరువెచ్చని నీళ్లతో వేసుకున్నాను.',
          timestamp: '08:06:02',
        },
        {
          speaker: 'ai',
          speakerName: 'CareBridge',
          text: 'చాలా మంచిది అమ్మగారు. కొంచెం విశ్రాంతి తీసుకోండి, నీళ్లు తాగుతూ ఉండండి. మధ్యాహ్నం మళ్ళీ మాట్లాడదాం!',
          translationHint:
            'Very good! Please take some rest and keep sipping warm water. Let us speak again in the afternoon!',
          timestamp: '08:06:34',
        },
      ],
    },
    {
      id: 'call-100',
      date: '2026-11-29',
      time: '09:08 PM',
      duration: '02m 12s',
      phoneNumber: '+91 94401 77823',
      medicationFocused: 'Calcium + Vitamin D3',
      timeSlot: '09:00 PM',
      language: 'Telugu',
      outcome: 'Gentle Reminder Logged',
      aiSummary:
        'Lakshmi garu had dinner early and forgot her night Calcium tablet while watching TV. Warmly reminded without pressure; she agreed to take it with warm milk.',
      guardianNote:
        'Gentle update: Night Calcium tablet was initially missed; politely reminded and confirmed she would take it before sleep.',
      transcript: [
        {
          speaker: 'ai',
          speakerName: 'CareBridge',
          text: 'శుభరాత్రి లక్ష్మి అమ్మగారు! రాత్రి భోజనం అయిందా? ఈరోజు మోకాళ్ల నొప్పి కొంచెం తగ్గిందా?',
          translationHint:
            'Good evening Lakshmi Ammagaru! Did you have dinner? Is your knee stiffness feeling better today?',
          timestamp: '21:08:05',
        },
        {
          speaker: 'parent',
          speakerName: 'Lakshmi Devi',
          text: 'భోజనం ఎప్పుడో అయిపోయింది. టీవీ చూస్తూ రాత్రి టాబ్లెట్ మర్చిపోయాను.',
          timestamp: '21:08:28',
        },
        {
          speaker: 'ai',
          speakerName: 'CareBridge',
          text: 'పర్వాలేదు అమ్మగారు, అలా మర్చిపోవడం సహజమే. వీలు చూసుకుని పడుకునే ముందు కొంచెం గోరువెచ్చని పాలతో క్యాల్షియం టాబ్లెట్ వేసుకోండి.',
          translationHint:
            'That is completely fine, forgetting happens to all of us. Whenever comfortable before sleep, please take your Calcium tablet with warm milk.',
          timestamp: '21:08:49',
        },
        {
          speaker: 'parent',
          speakerName: 'Lakshmi Devi',
          text: 'సరే, ఇప్పుడే వేసుకుంటాను. మంచిగా గుర్తు చేశావు.',
          timestamp: '21:09:30',
        },
      ],
    },
    {
      id: 'call-099',
      date: '2026-11-29',
      time: '01:35 PM',
      duration: '01m 32s',
      phoneNumber: '+91 94401 77823',
      medicationFocused: 'Metformin 500 mg',
      timeSlot: '01:30 PM',
      language: 'Telugu',
      outcome: 'Medicine Confirmed',
      aiSummary:
        'Afternoon check-in completed smoothly. Confirmed Metformin 500 mg taken after moong dal and lauki lunch. Mentioned feeling rested.',
      guardianNote: 'Afternoon diabetes tablet confirmed. Good appetite reported.',
      transcript: [
        {
          speaker: 'ai',
          speakerName: 'CareBridge',
          text: 'నమస్కారం అమ్మగారు! మధ్యాహ్నం భోజనం చేశారా? మెల్ఫార్మిన్ టాబ్లెట్ వేసుకున్నారా?',
          translationHint: 'Namaskaram! Did you finish lunch and take your Metformin tablet?',
          timestamp: '13:35:08',
        },
        {
          speaker: 'parent',
          speakerName: 'Lakshmi Devi',
          text: 'పెసరపప్పు, సొరకాయ కూరతో భోజనం చేసి టాబ్లెట్ వేసుకున్నాను.',
          timestamp: '13:35:40',
        },
        {
          speaker: 'ai',
          speakerName: 'CareBridge',
          text: 'చాలా మంచిది అమ్మగారు! సొరకాయ ఆరోగ్యానికి చాలా మంచిది. మధ్యాహ్నం కాసేపు విశ్రాంతి తీసుకోండి.',
          translationHint: 'Very good! Bottle gourd is very gentle and healthy. Rest well this afternoon.',
          timestamp: '13:36:12',
        },
      ],
    },
  ],
  appointments: [
    {
      id: 'apt-1',
      doctorName: 'Dr. Padmavathi Reddy',
      specialty: 'Internal Medicine & Geriatrics',
      clinic: 'KIMS Heart & Care Clinic, Secunderabad',
      date: '2026-12-05',
      time24: '10:30',
      time: '10:30 AM',
      status: 'Upcoming',
      notes: 'Quarterly HbA1c, fasting blood sugar, and blood pressure review. Carry old reports.',
    },
    {
      id: 'apt-2',
      doctorName: 'Dr. Raghavendra Rao',
      specialty: 'Orthopaedics',
      clinic: 'Apollo Health City, Jubilee Hills',
      date: '2026-12-14',
      time24: '16:00',
      time: '04:00 PM',
      status: 'Upcoming',
      notes: 'Follow-up for gentle knee physiotherapy exercises and Vitamin D levels.',
    },
    {
      id: 'apt-3',
      doctorName: 'Dr. Padmavathi Reddy',
      specialty: 'Internal Medicine & Geriatrics',
      clinic: 'KIMS Heart & Care Clinic, Secunderabad',
      date: '2026-11-04',
      time24: '11:00',
      time: '11:00 AM',
      status: 'Completed',
      notes: 'BP steady at 128/80 mmHg. Continued Telmisartan 40 mg and added light walking.',
    },
  ],
  prescriptions: [
    {
      id: 'rx-1',
      date: '2026-11-04',
      time: '11:30 AM',
      doctorName: 'Dr. Padmavathi Reddy',
      consultationReason: 'Routine Blood Pressure & Sugar Follow-up',
      doctorAdvice:
        'Continue Telmisartan 40 mg every morning after breakfast and Metformin 500 mg after lunch. Reduce salt in pickles and walk slowly for 15 minutes in morning sun.',
      aiSummary:
        'Stable vitals (BP 128/80). Core regimen unchanged: Telmisartan 40 mg (Morning), Metformin 500 mg (Afternoon), Calcium + D3 (Night). Lifestyle focus: low-sodium home meals & 15-min morning walk.',
      photoFileName: 'dr_padmavathi_nov2026_rx.jpg',
    },
    {
      id: 'rx-2',
      date: '2026-09-18',
      time: '04:45 PM',
      doctorName: 'Dr. Raghavendra Rao',
      consultationReason: 'Mild Right Knee Stiffness During Monsoon',
      doctorAdvice:
        'Warm water compress for 10 minutes before sleep, avoid squatting on the floor, and continue daily Calcium + Vitamin D3.',
      aiSummary:
        'Age-related mild knee osteoarthritis. Non-invasive management advised: warm evening compress, gentle seated leg stretches, and Calcium + D3 supplementation.',
      photoFileName: 'ortho_care_notes_sep2026.jpg',
    },
  ],
  dailyCheckups: [
    {
      id: 'chk-1',
      date: '2026-11-30',
      time: '08:15 AM',
      tabletsTaken: 'Yes, all taken',
      feelingGood: 'Cheerful & Active',
      attendedAppointment: 'No appointment today',
      messageForChildren:
        'Ask Arjun to call after office around 7:30 PM; want to hear about Anvi’s school day.',
      loggedBy: 'Voice Call',
    },
    {
      id: 'chk-2',
      date: '2026-11-29',
      time: '09:15 PM',
      tabletsTaken: 'Yes, all taken',
      feelingGood: 'Calm & Resting',
      attendedAppointment: 'No appointment today',
      messageForChildren: 'Knee felt better after warm compress. Neighbour Savitri visited for evening tea.',
      loggedBy: 'Voice Call',
    },
    {
      id: 'chk-3',
      date: '2026-11-28',
      time: '02:00 PM',
      tabletsTaken: 'Partially taken',
      feelingGood: 'Mild Fatigue',
      attendedAppointment: 'No appointment today',
      messageForChildren: 'Took afternoon nap longer than usual; all fine by evening.',
      loggedBy: 'Parent Check-in',
    },
    {
      id: 'chk-4',
      date: '2026-11-27',
      time: '11:45 AM',
      tabletsTaken: 'Yes, all taken',
      feelingGood: 'Cheerful & Active',
      attendedAppointment: 'Yes',
      messageForChildren: 'Completed morning veranda walk and spoke with sister in Vijayawada.',
      loggedBy: 'Guardian Entry',
    },
  ],
  dietHabits: [
    {
      id: 'diet-1',
      mealTime: 'Morning',
      title: '2 Soft Steamed Idlis with Coriander-Mint Chutney',
      description:
        'Light fermented batter aids digestion and keeps blood sugar steady without peanut chutney.',
      benefit: 'Peanut-free & gentle on blood sugar',
      completedToday: true,
    },
    {
      id: 'diet-2',
      mealTime: 'Lunch',
      title: 'Yellow Moong Dal Khichdi, Lauki Sabzi & Spiced Buttermilk',
      description:
        'Easy-to-digest protein paired with hydrating bottle gourd and roasted jeera chaas (no added salt).',
      benefit: 'Low-sodium heart & BP friendly',
      completedToday: true,
    },
    {
      id: 'diet-3',
      mealTime: 'Evening Snack',
      title: 'Roasted Makhana & Warm Ginger-Tulsi Tea (Unsweetened)',
      description:
        'Replaces deep-fried murukku or biscuits with crunchy calcium-rich fox nuts.',
      benefit: 'Supports joint strength & avoids fried oils',
      completedToday: false,
    },
    {
      id: 'diet-4',
      mealTime: 'Dinner',
      title: '2 Soft Phulkas with Ridge Gourd (Beerakaya) Curry & Warm Haldi Milk',
      description:
        'Early light dinner before 8:00 PM followed by a pinch of turmeric in warm low-fat milk.',
      benefit: 'Soothes knee stiffness & promotes deep sleep',
      completedToday: false,
    },
    {
      id: 'diet-5',
      mealTime: 'Daily Swap',
      title: 'Swap Mango Pickle for Fresh Lemon & Roasted Jeera',
      description:
        'Adds bright traditional tang to dal and rice without excess sodium that elevates BP.',
      benefit: 'Reduces hidden daily sodium naturally',
      completedToday: true,
    },
  ],
  emergencyAlerts: [],
};

export interface CompanionshipModule {
  id: string;
  category: 'Bhajans & Devotional' | 'Storytelling' | 'Cooking Ideas' | 'General Q&A';
  title: string;
  subtitle: string;
  duration: string;
  spokenScript: string;
  searchQuery: string;
  lyricsOrSteps: string[];
}

export const COMPANIONSHIP_MODULES: CompanionshipModule[] = [
  {
    id: 'comp-bhajan-1',
    category: 'Bhajans & Devotional',
    title: 'Morning Venkateswara Suprabhatam & Shanti Chants',
    subtitle: 'Peaceful devotional verses with soft temple tanpura ambiance',
    duration: '3 min listen',
    searchQuery: 'MS Subbulakshmi Venkateswara Suprabhatam full',
    spokenScript:
      'Kausalya Supraja Rama Purva Sandhya Pravartate. Om Shanti, Shanti, Shantihi. May your home be filled with calm, warmth, and good health today.',
    lyricsOrSteps: [
      'Kausalya Supraja Rama Purva Sandhya Pravartate — Uthishta Narasardula Kartavyam Daivamahnikam.',
      'Asato Ma Sadgamaya, Tamaso Ma Jyotirgamaya, Mrityor Ma Amritam Gamaya.',
      'Om Sarve Bhavantu Sukhinah, Sarve Santu Niramayah — May all beings be peaceful and healthy.',
    ],
  },
  {
    id: 'comp-bhajan-2',
    category: 'Bhajans & Devotional',
    title: 'Evening Raghupati Raghav & Tulsi Prayer',
    subtitle: 'Gentle evening devotion for quiet twilight hours',
    duration: '2 min listen',
    searchQuery: 'Raghupati Raghav Raja Ram peaceful bhajan',
    spokenScript:
      'Raghupati Raghav Raja Ram, Patita Pavan Sita Ram. Ishwar Allah Tero Naam, Sabko Sanmati De Bhagwan. Wishing you a serene and restful evening.',
    lyricsOrSteps: [
      'Raghupati Raghav Raja Ram, Patita Pavan Sita Ram.',
      'Sita Ram, Sita Ram, Bhaj Pyare Tu Sita Ram.',
      'Ishwar Allah Tero Naam, Sabko Sanmati De Bhagwan.',
    ],
  },
  {
    id: 'comp-story-1',
    category: 'Storytelling',
    title: 'Tenali Rama & The Golden Mangoes',
    subtitle: 'Light-hearted Telugu folklore full of wit and gentle smiles',
    duration: '4 min story',
    searchQuery: 'Tenali Rama golden mangoes story audio',
    spokenScript:
      'Once upon a time in the grand court of Emperor Krishnadevaraya, wise Tenali Rama used gentle humour to show greedy courtiers that true devotion to elders lives in daily kindness rather than expensive show.',
    lyricsOrSteps: [
      'Setting: The royal court of Vijayanagara under Emperor Krishnadevaraya.',
      'Twist: Tenali Rama uses gentle humour to expose greed without harsh words.',
      'Reflection: True devotion to elders lives in kindness, not expensive show.',
    ],
  },
  {
    id: 'comp-story-2',
    category: 'Storytelling',
    title: 'The Banyan Tree of River Godavari',
    subtitle: 'A nostalgic short tale of courtyard evenings and jasmine breeze',
    duration: '3 min story',
    searchQuery: 'peaceful Indian grandmother courtyard folk stories',
    spokenScript:
      'Beside a quiet bend of the Godavari stood an old banyan tree whose shade sheltered three generations of a family, filling every summer veranda with laughter, jasmine fragrance, and timeless stories.',
    lyricsOrSteps: [
      'Theme: Warmth of multigenerational Indian courtyards and shared stories.',
      'Gentle prompt: Enjoy remembering your favourite peaceful veranda moments.',
    ],
  },
  {
    id: 'comp-cook-1',
    category: 'Cooking Ideas',
    title: 'Soft Pesara Pesarattu & Ginger-Jeera Tempering',
    subtitle: 'Protein-rich, oil-light homestyle recipe easy on digestion',
    duration: '15 min prep',
    searchQuery: 'soft healthy moong dal pesarattu recipe low oil',
    spokenScript:
      'Soak green moong dal with fresh ginger and two spoons of rice overnight. Grind smoothly with cumin seeds and make soft dosas with just a few drops of sesame oil and coriander chutney.',
    lyricsOrSteps: [
      'Soak 1 cup whole green moong dal + 2 tbsp raw rice for 6 hours.',
      'Grind with 1 inch fresh ginger, 1 tsp jeera, and minimal rock salt.',
      'Cook covered on medium-low heat with 2 drops oil so the dosa stays soft.',
    ],
  },
  {
    id: 'comp-cook-2',
    category: 'Cooking Ideas',
    title: 'Comforting Drumstick-Tomato Rasam for Joint Warmth',
    subtitle: 'Aromatic pepper-jeera broth perfect for cool evenings',
    duration: '20 min prep',
    searchQuery: 'traditional South Indian tomato pepper rasam recipe',
    spokenScript:
      'Simmer ripe tomatoes with crushed black pepper, cumin, garlic, curry leaves, and a pinch of turmeric. Sip a small warm cup before dinner to aid digestion and keep joints cozy.',
    lyricsOrSteps: [
      'Crush 1 tsp cumin, 1/2 tsp black pepper, and 2 garlic cloves coarsely.',
      'Simmer with 2 mashed tomatoes, turmeric, curry leaves, and 2 cups water.',
      'Temper with mustard seeds and hing in 1/2 tsp pure ghee.',
    ],
  },
  {
    id: 'comp-qa-1',
    category: 'General Q&A',
    title: 'Everyday Questions, Music & Gentle Conversations',
    subtitle: 'Ask about Tulsi plant care, festivals, breathing exercises, or request any song',
    duration: 'Interactive Q&A',
    searchQuery: 'classical Indian flute peaceful evening music',
    spokenScript:
      'You can ask me anything you are curious about — winter Tulsi plant care, gentle evening breathing exercises, or simply say Play MS Subbulakshmi songs or Play old Hindi melodies!',
    lyricsOrSteps: [
      'Try saying: "Play Venkateswara Suprabhatam on YouTube"',
      'Try asking: "How do I keep my Tulsi plant healthy in winter?"',
      'Try asking: "What simple breathing exercise helps me sleep peacefully?"',
    ],
  },
];
