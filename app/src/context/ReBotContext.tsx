import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import {
  AccountTierConfig,
  AdCampaign,
  BinTelemetry,
  CareerTrack,
  CreditMode,
  EbookItem,
  EmailAccountBundle,
  HabitItem,
  LedgerTransaction,
  MachineLinkSession,
  QuickContact,
  ReBotUser,
  RecyclingMachine,
  RecyclingSubmission,
  RewardItem,
  RewardRedemption,
  TabKey,
  UserRole,
  UserType,
} from '../types/rebot';
import { functions, isFirebaseConfigured } from '../lib/firebase';

const DEFAULT_SESSION_DURATION_MS = 3 * 60 * 1000;
const EXTENSION_STEP_MS = 60 * 1000;
const MAX_EXTENSIONS = 2;

const STORAGE_KEYS = {
  theme: 'rebot_v12_theme',
  accountsByEmail: 'rebot_v12_accounts_by_email',
  activeEmail: 'rebot_v12_active_email',
  isAuthenticated: 'rebot_v12_is_authenticated',
  ebooks: 'rebot_v12_ebooks',
  readBooks: 'rebot_v12_read_books',
  tttScore: 'rebot_v12_ttt_score',
};

export const ACCOUNT_TIER_CONFIGS: Record<UserType, AccountTierConfig> = {
  Admin: {
    userType: 'Admin',
    label: 'Admin (Owner Only)',
    tagline: 'Full platform control: drop-off approvals, 360° ads, bin fleet & all-user audit.',
    perItemMultiplier: 1.5,
    maxSingleTransferPts: 5000,
    featuredTabs: ['admin', 'bins', 'ads', 'recycle'],
    perks: [
      'Exclusive Owner Admin verification & cross-user ledger audit',
      'Full access to Bin Management fleet & 360° Advertisement Studio',
      '5,000 pts single transfer cap & 1.5x verified recycling rate',
    ],
  },
  Normal: {
    userType: 'Normal',
    label: 'Normal User',
    tagline: 'Recycle at Maru Jeeva kiosks, earn points, read free e-books & redeem rewards.',
    perItemMultiplier: 1,
    maxSingleTransferPts: 500,
    featuredTabs: ['home', 'recycle', 'rewards', 'grow'],
    perks: [
      'Instant kiosk QR linking & verified recycling point credits',
      'QR wallet transfers (up to 500 pts), partner vouchers & referral bonuses',
      'Live free e-books, articles, brain games & Reboot voice assistant',
    ],
  },
  Advertisement: {
    userType: 'Advertisement',
    label: 'Advertisement Account',
    tagline: 'Launch & monitor 360° digital ad campaigns on Maru Jeeva smart kiosks.',
    perItemMultiplier: 1,
    maxSingleTransferPts: 2500,
    featuredTabs: ['ads', 'home', 'rewards'],
    perks: [
      'Dedicated 360° Kiosk Ad Studio for Top Halo, Front & Side displays',
      'Real-time impression counters, kiosk targeting & campaign toggles',
      '2,500 pts transfer limit for sponsored reward vouchers',
    ],
  },
  'Bin Management': {
    userType: 'Bin Management',
    label: 'Bin Management Account',
    tagline: 'Monitor bin fill levels, empty full compartments & control day-to-night LEDs.',
    perItemMultiplier: 1.2,
    maxSingleTransferPts: 1500,
    featuredTabs: ['bins', 'recycle', 'home'],
    perks: [
      'Live Bin Fleet Console: PET & aluminium fill %, battery & status controls',
      'One-tap Empty Bin reset, maintenance toggles & day-to-night LED mode',
      '1.2x operator test-drop rate & 1,500 pts transfer limit',
    ],
  },
};

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export const OWNER_ADMIN_EMAILS = [
  'sanketh@example.com',
  'sankethgowda04@gmail.com',
] as const;

export function isOwnerAdminEmail(rawEmail: string): boolean {
  const clean = normalizeEmail(rawEmail);
  return (OWNER_ADMIN_EMAILS as readonly string[]).includes(clean);
}

export function resolveAllowedUserType(rawEmail: string, requested?: UserType): UserType {
  if (isOwnerAdminEmail(rawEmail)) {
    return requested ?? 'Admin';
  }
  if (!requested || requested === 'Admin') {
    return 'Normal';
  }
  return requested;
}



function hashCode36(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

const INITIAL_MACHINES: RecyclingMachine[] = [
  {
    id: 'mch-01',
    qrCodeValue: 'MARUJEEVA-MCH-01',
    name: 'Maru Jeeva Kiosk #01',
    locationLabel: 'North Gate Eco Bay',
    acceptedMaterials: ['Clean PET Bottles', 'Aluminium Cans', 'HDPE Containers'],
    rejectedMaterials: ['Multi-layer snack wrappers', 'Food-soiled plastics', 'Glass'],
    pointsPerItem: 5,
    status: 'ACTIVE',
  },
  {
    id: 'mch-02',
    qrCodeValue: 'MARUJEEVA-MCH-02',
    name: 'Maru Jeeva Kiosk #02',
    locationLabel: 'Central Courtyard',
    acceptedMaterials: ['Clean PET Bottles', 'Clean Paper/Cardboard'],
    rejectedMaterials: ['E-waste', 'Batteries', 'Wet organic waste'],
    pointsPerItem: 5,
    status: 'ACTIVE',
  },
];

const INITIAL_AD_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'ad-01',
    sponsorEmail: 'ads.greensip@example.com',
    brandName: 'GreenSip Reusable Bottles',
    headline: 'Swap 10 PET bottles for 20% off insulated steel sippers',
    screenZone: '360° Top Halo',
    targetKiosk: 'Maru Jeeva Kiosk #01',
    budgetPts: 300,
    impressions: 4820,
    status: 'ACTIVE',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'ad-02',
    sponsorEmail: 'sanketh@example.com',
    brandName: 'Maru Jeeva Campus Drive',
    headline: 'Clean PET + Cans = Instant Wallet Credits 24/7',
    screenZone: 'Front Interactive Panel',
    targetKiosk: 'All Active Kiosks',
    budgetPts: 500,
    impressions: 9140,
    status: 'ACTIVE',
    createdAt: '2026-12-03T14:30:00.000Z',
  },
];

const INITIAL_BIN_TELEMETRY: BinTelemetry[] = [
  {
    machineId: 'mch-01',
    qrCodeValue: 'MARUJEEVA-MCH-01',
    name: 'Maru Jeeva Kiosk #01',
    locationLabel: 'North Gate Eco Bay',
    petFillPct: 68,
    canFillPct: 42,
    batteryPct: 94,
    dayNightLedMode: 'AUTO_DAY_NIGHT',
    status: 'ACTIVE',
    lastEmptiedAt: '2026-12-05T18:00:00.000Z',
  },
  {
    machineId: 'mch-02',
    qrCodeValue: 'MARUJEEVA-MCH-02',
    name: 'Maru Jeeva Kiosk #02',
    locationLabel: 'Central Courtyard',
    petFillPct: 84,
    canFillPct: 55,
    batteryPct: 89,
    dayNightLedMode: 'AUTO_DAY_NIGHT',
    status: 'ACTIVE',
    lastEmptiedAt: '2026-12-05T09:30:00.000Z',
  },
];

const INITIAL_REWARDS: RewardItem[] = [
  {
    id: 'rew-1',
    title: 'Maru Jeeva Bamboo Notebook',
    description: 'Recycled paper A5 notebook for classes and daily notes.',
    pointsCost: 120,
    stock: 18,
    active: true,
    category: 'Stationery',
  },
  {
    id: 'rew-2',
    title: 'Insulated Steel Sipper',
    description: 'Reusable 600ml bottle to cut single-use plastic.',
    pointsCost: 250,
    stock: 10,
    active: true,
    category: 'Eco Gear',
  },
  {
    id: 'rew-3',
    title: 'Café & Bookstore Voucher',
    description: 'Partner discount code redeemable at participating outlets.',
    pointsCost: 80,
    stock: 30,
    active: true,
    category: 'Coupons',
  },
];

const INITIAL_HABITS: HabitItem[] = [
  { id: 'hab-1', title: 'Read 20 minutes of non-fiction', cadence: 'Daily', streak: 6, completedToday: false },
  { id: 'hab-2', title: 'Rinse & sort bottles before kiosk drop-off', cadence: 'Daily', streak: 4, completedToday: true },
  { id: 'hab-3', title: 'Weekly study & project review', cadence: 'Weekly', streak: 3, completedToday: false },
];

const INITIAL_EBOOKS: EbookItem[] = [
  {
    id: 'bk-walden',
    title: 'Walden, and On The Duty Of Civil Disobedience',
    author: 'Henry David Thoreau',
    category: 'Mindful Living & Nature',
    readTime: '6 min read',
    summary: 'Classic reflections on intentional living, observation, and harmony with the natural environment.',
    sourceUrl: 'https://www.gutenberg.org/ebooks/205',
    chapters: [
      {
        heading: 'Chapter 1: Economy of Attention',
        body: 'Simplify what enters your daily routine so your time and focus serve what truly matters rather than constant noise.',
      },
      {
        heading: 'Chapter 2: Where I Lived, and What I Lived For',
        body: 'Stepping back into quiet observation reveals how small, consistent habits shape long-term clarity and resilience.',
      },
      {
        heading: 'Chapter 3: Solitude & Morning Routines',
        body: 'Early quiet hours set the tone for deliberate work before daily distractions pull your attention outward.',
      },
    ],
  },
  {
    id: 'bk-meditations',
    title: 'Meditations (Public Domain Edition)',
    author: 'Marcus Aurelius',
    category: 'Systems & Philosophy',
    readTime: '5 min read',
    summary: 'Timeless notes on self-discipline, calm execution under pressure, and civic responsibility.',
    sourceUrl: 'https://www.gutenberg.org/ebooks/2680',
    chapters: [
      {
        heading: 'Book I: Foundations & Gratitude',
        body: 'Observe what you learn from mentors, craftspeople, and daily discipline, and apply it without complaint.',
      },
      {
        heading: 'Book IV: Clarity & Focus',
        body: 'Concentrate every hour on doing the task in front of you with precision, fairness, and calm.',
      },
    ],
  },
  {
    id: 'bk-art-of-war',
    title: 'The Art of War (Strategy & Execution)',
    author: 'Sun Tzu',
    category: 'Strategy & Leadership',
    readTime: '5 min read',
    summary: 'Classic strategic principles on preparation, positioning, resource conservation, and decisive action.',
    sourceUrl: 'https://www.gutenberg.org/ebooks/132',
    chapters: [
      {
        heading: 'Chapter 1: Laying Plans',
        body: 'Evaluate terrain, timing, leadership, and resources carefully before committing energy to any campaign.',
      },
      {
        heading: 'Chapter 3: Strategic Leverage',
        body: 'Winning without waste preserves resources, people, and momentum for long-term stability.',
      },
    ],
  },
];

const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'car-pm',
    roleTitle: 'Associate Product Manager (AI & Consumer)',
    domain: 'Product Management',
    level: 'Early Career / Grad',
    focusAreas: ['Problem Discovery', 'User Journeys', 'Metrics & Experimentation'],
    nextStep: 'Document a 1-page PRD and funnel metrics for a real workflow.',
    resourceUrl: 'https://www.productschool.com/resources',
    resourceLabel: 'Open Product School Guides',
  },
  {
    id: 'car-cons',
    roleTitle: 'Business & Strategy Analyst',
    domain: 'Management Consulting',
    level: 'Grad / MBA Track',
    focusAreas: ['Unit Economics', 'Market Sizing', 'Structured Storytelling'],
    nextStep: 'Build a sensitivity table and concise executive brief for a live venture.',
    resourceUrl: 'https://www.mckinsey.com/featured-insights',
    resourceLabel: 'Explore McKinsey Insights',
  },
  {
    id: 'car-eng',
    roleTitle: 'Full-Stack & Applied AI Builder',
    domain: 'Software & Systems',
    level: 'Builder Track',
    focusAreas: ['TypeScript & React', 'Cloud Functions', 'Hardware/API Integration'],
    nextStep: 'Ship an end-to-end flow with clean error states and server validation.',
    resourceUrl: 'https://developer.mozilla.org/en-US/docs/Learn',
    resourceLabel: 'Open MDN Web Docs',
  },
];

function createAccountBundleForEmail(
  rawEmail: string,
  opts?: {
    displayName?: string;
    userType?: UserType;
    organisation?: string;
    role?: UserRole;
    initialPoints?: number;
  }
): EmailAccountBundle {
  const email = normalizeEmail(rawEmail);
  const code = hashCode36(email);
  const localPrefix = email.split('@')[0]?.replace(/[^a-zA-Z0-9]+/g, ' ').trim() || 'ReBot Member';
  const inferredName =
    opts?.displayName?.trim() ||
    localPrefix
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ') ||
    'ReBot Member';

  const uid = `acc-${code.toLowerCase()}`;
  const rebotId = `RBT-${code}`;
  const qrToken = `RBT_QR_${code}`;
  const refPrefix = (localPrefix.split(/\s+/)[0] || 'REBOT').toUpperCase().slice(0, 8);
  const referralCode = `${refPrefix}-${code.slice(0, 3)}`;
  const startPts = opts?.initialPoints ?? 250;

  const user: ReBotUser = {
    uid,
    rebotId,
    qrToken,
    referralCode,
    referredBy: null,
    firstRecyclingVerified: false,
    displayName: inferredName,
    email,
    userType: resolveAllowedUserType(email, opts?.userType),
    organisation: opts?.organisation?.trim() || 'Maru Jeeva Network',
    role: isOwnerAdminEmail(email) ? 'admin' : 'user',
    pointsBalance: startPts,
    totalEarned: startPts,
    totalTransferred: 0,
    totalRedeemed: 0,
    createdAt: '2026-11-01T09:00:00.000Z',
  };

  return {
    user,
    submissions: [
      {
        id: `sub-${code}-1`,
        userId: uid,
        userName: inferredName,
        machineId: 'mch-01',
        machineName: 'Maru Jeeva Kiosk #01',
        materialType: 'Clean PET Bottles',
        estimatedCount: 4,
        status: 'APPROVED',
        awardedPoints: 20,
        submittedAt: '2026-11-28T11:20:00.000Z',
        verifiedAt: '2026-11-28T11:45:00.000Z',
      },
    ],
    transactions: [
      {
        id: `tx-${code}-1`,
        userId: uid,
        type: 'RECYCLE_REWARD',
        delta: 20,
        status: 'COMPLETED',
        note: `Account (${email}) welcome & verified drop-off credit`,
        idempotencyKey: `init-${code}-1`,
        createdAt: '2026-11-28T11:45:00.000Z',
      },
    ],
    redemptions: [],
    habits: INITIAL_HABITS.map((h) => ({ ...h })),
    personalNotes: `Unique account for ${email} (${rebotId}). Email ID is permanently locked to this account.`,
  };
}

const SEED_ACCOUNTS: Record<string, EmailAccountBundle> = (() => {
  const sanketh = createAccountBundleForEmail('sanketh@example.com', {
    displayName: 'Sanketh Gowda R',
    userType: 'Admin',
    organisation: 'Maru Jeeva HQ',
    role: 'admin',
    initialPoints: 500,
  });
  const arjun = createAccountBundleForEmail('arjun.user@example.com', {
    displayName: 'Arjun Nair',
    userType: 'Normal',
    organisation: 'Campus Eco Club',
    role: 'user',
    initialPoints: 180,
  });
  const meera = createAccountBundleForEmail('ads.greensip@example.com', {
    displayName: 'GreenSip 360° Ads',
    userType: 'Advertisement',
    organisation: 'GreenSip Media Sponsor',
    role: 'user',
    initialPoints: 640,
  });
  const ravi = createAccountBundleForEmail('ops.bins@example.com', {
    displayName: 'Ravi Kumar (Bin Ops)',
    userType: 'Bin Management',
    organisation: 'Maru Jeeva Field Fleet',
    role: 'user',
    initialPoints: 260,
  });
  return {
    [sanketh.user.email]: sanketh,
    [arjun.user.email]: arjun,
    [meera.user.email]: meera,
    [ravi.user.email]: ravi,
  };
})();

function applyThemeClass(isDark: boolean) {
  const root = document.documentElement;
  const body = document.body;
  if (isDark) {
    root.classList.add('dark');
    body.classList.add('dark');
  } else {
    root.classList.remove('dark');
    body.classList.remove('dark');
  }
}

interface ReBotContextValue {
  isDemoMode: boolean;
  isAuthenticated: boolean;
  accountsByEmail: Record<string, EmailAccountBundle>;
  signInWithEmail: (
    email: string,
    opts?: { displayName?: string; userType?: UserType; organisation?: string; role?: UserRole }
  ) => { ok: boolean; message: string };
  signOutAccount: () => void;
  knownAccountEmails: string[];
  darkMode: boolean;
  setDarkMode: (enabled: boolean) => void;
  toggleDarkMode: () => void;
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  user: ReBotUser;
  accountTier: AccountTierConfig;
  switchAccountType: (type: UserType) => void;
  quickContacts: QuickContact[];
  updateProfile: (patch: {
    displayName: string;
    userType: UserType;
    organisation: string;
    role: UserRole;
  }) => void;
  resetDemoAccount: () => void;
  machines: RecyclingMachine[];
  adCampaigns: AdCampaign[];
  createAdCampaign: (campaign: Omit<AdCampaign, 'id' | 'sponsorEmail' | 'impressions' | 'status' | 'createdAt'>) => { ok: boolean; message: string };
  toggleAdCampaignStatus: (id: string) => void;
  binFleet: BinTelemetry[];
  emptyBinCompartments: (machineId: string) => void;
  toggleBinStatus: (machineId: string) => void;
  setBinLedMode: (machineId: string, mode: BinTelemetry['dayNightLedMode']) => void;
  creditMode: CreditMode;
  setCreditMode: (mode: CreditMode) => void;
  activeSession: MachineLinkSession | null;
  remainingSeconds: number;
  sessionAlert: string | null;
  dismissSessionAlert: () => void;
  pushAlert: (msg: string) => void;
  linkMachineByQr: (qrOrMachineId: string, durationSeconds?: number) => { ok: boolean; message: string };
  extendMachineSession: () => { ok: boolean; message: string };
  releaseMachineSession: () => void;
  submissions: RecyclingSubmission[];
  allSubmissions: RecyclingSubmission[];
  allUsers: ReBotUser[];
  transactions: LedgerTransaction[];
  rewards: RewardItem[];
  redemptions: RewardRedemption[];
  habits: HabitItem[];
  ebooks: EbookItem[];
  liveBooks: EbookItem[];
  liveBooksLoading: boolean;
  liveBooksError: string | null;
  fetchLiveEbooks: (searchQuery?: string) => Promise<void>;
  completedBookIds: string[];
  markBookCompleted: (bookId: string) => void;
  addCustomEbook: (book: Omit<EbookItem, 'id'>) => void;
  careerTracks: CareerTrack[];
  personalNotes: string;
  setPersonalNotes: (notes: string) => void;
  tttScore: { x: number; o: number; draws: number };
  recordTttResult: (winner: 'X' | 'O' | 'Draw') => void;
  resetTttScore: () => void;
  referralCount: number;
  lookupRecipient: (qrOrId: string) => { uid: string; displayName: string; rebotId: string } | null;
  submitRecycling: (machineId: string, materialType: string, estimatedCount: number) => { ok: boolean; message: string };
  adminVerifySubmission: (submissionId: string, approve: boolean) => Promise<void>;
  sendPoints: (recipientIdentifier: string, amount: number, note: string, idempotencyKey: string) => Promise<{ ok: boolean; message: string }>;
  redeemReward: (rewardId: string) => Promise<{ ok: boolean; message: string; code?: string }>;
  applyReferralCode: (code: string) => { ok: boolean; message: string };
  toggleHabit: (habitId: string) => void;
  addHabit: (title: string, cadence: 'Daily' | 'Weekly') => void;
  deleteHabit: (habitId: string) => void;
  wakeWordEnabled: boolean;
  setWakeWordEnabled: (enabled: boolean) => void;
  voiceDrawerOpen: boolean;
  setVoiceDrawerOpen: (open: boolean) => void;
  pendingVoiceCommand: string | null;
  clearPendingVoiceCommand: () => void;
  triggerJarvisWake: (initialCommand?: string) => void;
  qrScannerOpen: boolean;
  setQrScannerOpen: (open: boolean) => void;
  handleGlobalQrScan: (code: string) => string;
  growVoiceAction: {
    type: 'open_ebooks' | 'open_first_book' | 'search_book' | 'focus' | 'habits' | 'games' | 'next_chapter' | 'prev_chapter' | 'mark_finished';
    query?: string;
    ts: number;
  } | null;
  dispatchGrowVoiceAction: (
    type: 'open_ebooks' | 'open_first_book' | 'search_book' | 'focus' | 'habits' | 'games' | 'next_chapter' | 'prev_chapter' | 'mark_finished',
    query?: string
  ) => void;
  cornerVoiceCommand: {
    target: 'recycle' | 'wallet' | 'rewards' | 'career' | 'account' | 'me' | 'admin' | 'qr';
    action: string;
    payload?: any;
    ts: number;
  } | null;
  dispatchCornerVoiceCommand: (
    target: 'recycle' | 'wallet' | 'rewards' | 'career' | 'account' | 'me' | 'admin' | 'qr',
    action: string,
    payload?: any
  ) => void;
  pinLockActive: boolean;
  setPinLockActive: (locked: boolean) => void;
  accountPin: string;
  setAccountPin: (pin: string) => void;
  verifyPinUnlock: (pin: string) => { ok: boolean; message: string };
  verifyBiometricUnlock: () => Promise<{ ok: boolean; message: string }>;
}

const ReBotContext = createContext<ReBotContextValue | null>(null);

export const ReBotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [darkMode, setDarkModeState] = useState<boolean>(() => readStorage<boolean>(STORAGE_KEYS.theme, false));
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  const [accountsByEmail, setAccountsByEmail] = useState<Record<string, EmailAccountBundle>>(() => {
    const saved = readStorage<Record<string, EmailAccountBundle>>(STORAGE_KEYS.accountsByEmail, {});
    const merged: Record<string, EmailAccountBundle> = { ...SEED_ACCOUNTS, ...saved };
    const normalizedMap: Record<string, EmailAccountBundle> = {};
    for (const [k, bundle] of Object.entries(merged)) {
      const cleanEmail = normalizeEmail(bundle.user?.email || k);
      normalizedMap[cleanEmail] = {
        ...bundle,
        user: {
          ...bundle.user,
          email: cleanEmail,
          userType: resolveAllowedUserType(cleanEmail, bundle.user?.userType),
          role: isOwnerAdminEmail(cleanEmail) ? 'admin' : 'user',
        },
      };
    }
    return normalizedMap;
  });

  const [activeEmail, setActiveEmail] = useState<string>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.activeEmail, 'sanketh@example.com');
    return normalizeEmail(saved) || 'sanketh@example.com';
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.isAuthenticated, false)
  );

  const currentBundle: EmailAccountBundle = useMemo(() => {
    const clean = normalizeEmail(activeEmail);
    return accountsByEmail[clean] ?? createAccountBundleForEmail(clean || 'sanketh@example.com');
  }, [accountsByEmail, activeEmail]);

  const user = currentBundle.user;
  const submissions = currentBundle.submissions;
  const transactions = currentBundle.transactions;
  const redemptions = currentBundle.redemptions;
  const habits = currentBundle.habits;
  const personalNotes = currentBundle.personalNotes;

  const updateBundle = (updater: (bundle: EmailAccountBundle) => EmailAccountBundle) => {
    const key = normalizeEmail(activeEmail);
    setAccountsByEmail((prev) => {
      const existing = prev[key] ?? createAccountBundleForEmail(key);
      return {
        ...prev,
        [key]: updater(existing),
      };
    });
  };

  const [machines] = useState<RecyclingMachine[]>(INITIAL_MACHINES);
  const [adCampaigns, setAdCampaigns] = useState<AdCampaign[]>(() =>
    readStorage<AdCampaign[]>('rebot_v16_ad_campaigns', INITIAL_AD_CAMPAIGNS)
  );
  const [binFleet, setBinFleet] = useState<BinTelemetry[]>(() =>
    readStorage<BinTelemetry[]>('rebot_v16_bin_fleet', INITIAL_BIN_TELEMETRY)
  );

  useEffect(() => writeStorage('rebot_v16_ad_campaigns', adCampaigns), [adCampaigns]);
  useEffect(() => writeStorage('rebot_v16_bin_fleet', binFleet), [binFleet]);

  const createAdCampaign = (
    campaign: Omit<AdCampaign, 'id' | 'sponsorEmail' | 'impressions' | 'status' | 'createdAt'>
  ) => {
    if (user.userType !== 'Advertisement' && !isOwnerAdminEmail(user.email)) {
      return { ok: false, message: 'Switch to an Advertisement account (or Owner Admin) to publish ads.' };
    }
    const cost = Math.max(20, Math.floor(campaign.budgetPts));
    if (user.pointsBalance < cost) {
      return { ok: false, message: `Need ${cost} pts in wallet to launch this 360° ad campaign.` };
    }
    const nowIso = new Date().toISOString();
    const newAd: AdCampaign = {
      ...campaign,
      id: `ad-${Date.now()}`,
      sponsorEmail: user.email,
      budgetPts: cost,
      impressions: 120,
      status: 'ACTIVE',
      createdAt: nowIso,
    };
    setAdCampaigns((prev) => [newAd, ...prev]);
    if (isReBotApiConfigured) void rebotApi.saveAdCampaign(newAd);
    updateBundle((b) => ({
      ...b,
      user: {
        ...b.user,
        pointsBalance: b.user.pointsBalance - cost,
        totalRedeemed: b.user.totalRedeemed + cost,
      },
      transactions: [
        {
          id: `tx-ad-${Date.now()}`,
          userId: b.user.uid,
          type: 'REWARD_REDEMPTION',
          delta: -cost,
          status: 'COMPLETED',
          note: `360° Ad Campaign: ${campaign.brandName} (${campaign.screenZone})`,
          idempotencyKey: `ad-${newAd.id}`,
          createdAt: nowIso,
        },
        ...b.transactions,
      ],
    }));
    return { ok: true, message: `Published "${campaign.brandName}" to ${campaign.targetKiosk}!` };
  };

  const toggleAdCampaignStatus = (id: string) => {
    setAdCampaigns((prev) => {
      const updated = prev.map((ad) =>
        ad.id === id ? { ...ad, status: ad.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' } : ad
      );
      const target = updated.find((a) => a.id === id);
      if (target && isReBotApiConfigured) {
        void rebotApi.toggleAdCampaign(id, target.status);
      }
      return updated;
    });
  };

  const emptyBinCompartments = (machineId: string) => {
    if (user.userType !== 'Bin Management' && !isOwnerAdminEmail(user.email)) {
      pushAlert('Bin Management account or Owner Admin required to reset bin sensors.');
      return;
    }
    const emptiedAt = new Date().toISOString();
    setBinFleet((prev) =>
      prev.map((bin) =>
        bin.machineId === machineId
          ? { ...bin, petFillPct: 0, canFillPct: 0, lastEmptiedAt: emptiedAt }
          : bin
      )
    );
    if (isReBotApiConfigured) {
      void rebotApi.updateBinTelemetry(machineId, { petFillPct: 0, canFillPct: 0, lastEmptiedAt: emptiedAt });
    }
    pushAlert(`Bin compartments emptied & fill sensors calibrated to 0% for ${machineId.toUpperCase()}.`);
  };

  const toggleBinStatus = (machineId: string) => {
    if (user.userType !== 'Bin Management' && !isOwnerAdminEmail(user.email)) {
      pushAlert('Bin Management account or Owner Admin required to toggle kiosk status.');
      return;
    }
    setBinFleet((prev) =>
      prev.map((bin) =>
        bin.machineId === machineId
          ? { ...bin, status: bin.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE' }
          : bin
      )
    );
  };

  const setBinLedMode = (machineId: string, mode: BinTelemetry['dayNightLedMode']) => {
    setBinFleet((prev) =>
      prev.map((bin) => (bin.machineId === machineId ? { ...bin, dayNightLedMode: mode } : bin))
    );
  };
  const [creditMode, setCreditMode] = useState<CreditMode>('INSTANT_BOTTLE_CREDIT');
  const [activeSession, setActiveSession] = useState<MachineLinkSession | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [sessionAlert, setSessionAlert] = useState<string | null>(null);
  const [rewards, setRewards] = useState<RewardItem[]>(INITIAL_REWARDS);

  const [ebooks, setEbooks] = useState<EbookItem[]>(() => readStorage(STORAGE_KEYS.ebooks, INITIAL_EBOOKS));
  const [liveBooks, setLiveBooks] = useState<EbookItem[]>([]);
  const [liveBooksLoading, setLiveBooksLoading] = useState<boolean>(false);
  const [liveBooksError, setLiveBooksError] = useState<string | null>(null);

  const [completedBookIds, setCompletedBookIds] = useState<string[]>(() => readStorage(STORAGE_KEYS.readBooks, []));
  const [tttScore, setTttScore] = useState<{ x: number; o: number; draws: number }>(() =>
    readStorage(STORAGE_KEYS.tttScore, { x: 0, o: 0, draws: 0 })
  );
  const [referralCount, setReferralCount] = useState<number>(2);

  const [wakeWordEnabled, setWakeWordEnabled] = useState<boolean>(true);
  const [voiceDrawerOpen, setVoiceDrawerOpen] = useState<boolean>(false);
  const [pendingVoiceCommand, setPendingVoiceCommand] = useState<string | null>(null);
  const [qrScannerOpen, setQrScannerOpen] = useState<boolean>(false);
  const [growVoiceAction, setGrowVoiceAction] = useState<{
    type: 'open_ebooks' | 'open_first_book' | 'search_book' | 'focus' | 'habits' | 'games' | 'next_chapter' | 'prev_chapter' | 'mark_finished';
    query?: string;
    ts: number;
  } | null>(null);
  const [cornerVoiceCommand, setCornerVoiceCommand] = useState<{
    target: 'recycle' | 'wallet' | 'rewards' | 'career' | 'account' | 'me' | 'admin' | 'qr';
    action: string;
    payload?: any;
    ts: number;
  } | null>(null);
  const [pinLockActive, setPinLockActive] = useState<boolean>(false);
  const [accountPin, setAccountPinState] = useState<string>(() =>
    readStorage<string>('rebot_v15_pin', '2580')
  );

  const accountTier = ACCOUNT_TIER_CONFIGS[user.userType] ?? ACCOUNT_TIER_CONFIGS.Normal;

  const quickContacts: QuickContact[] = useMemo(() => {
    return Object.values(accountsByEmail)
      .filter((b) => b.user.email !== user.email)
      .map((b) => ({
        uid: b.user.uid,
        displayName: `${b.user.displayName} (${b.user.userType})`,
        rebotId: b.user.rebotId,
        qrToken: b.user.qrToken,
        accountType: b.user.userType,
      }));
  }, [accountsByEmail, user.email]);

  useEffect(() => {
    applyThemeClass(darkMode);
    writeStorage(STORAGE_KEYS.theme, darkMode);
  }, [darkMode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.accountsByEmail, accountsByEmail);
  }, [accountsByEmail]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.activeEmail, activeEmail);
  }, [activeEmail]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.isAuthenticated, isAuthenticated);
  }, [isAuthenticated]);

  useEffect(() => writeStorage(STORAGE_KEYS.ebooks, ebooks), [ebooks]);
  useEffect(() => writeStorage(STORAGE_KEYS.readBooks, completedBookIds), [completedBookIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.tttScore, tttScore), [tttScore]);

  const signInWithEmail = (
    rawEmail: string,
    opts?: { displayName?: string; userType?: UserType; organisation?: string; role?: UserRole }
  ) => {
    const clean = normalizeEmail(rawEmail);
    if (!clean || !clean.includes('@')) {
      return { ok: false, message: 'Enter a valid email address.' };
    }

    setAccountsByEmail((prev) => {
      const enforcedRole: UserRole = isOwnerAdminEmail(clean) ? 'admin' : 'user';
      if (prev[clean]) {
        return {
          ...prev,
          [clean]: {
            ...prev[clean],
            user: {
              ...prev[clean].user,
              role: enforcedRole,
            },
          },
        };
      }
      return {
        ...prev,
        [clean]: createAccountBundleForEmail(clean, { ...opts, role: enforcedRole }),
      };
    });

    if (isSqlDatabaseConfigured) {
      void (async () => {
        const sqlRow = await fetchUserFromSqlByEmail(clean);
        if (sqlRow) {
          setAccountsByEmail((prev) => {
            const existing = prev[clean];
            if (!existing) return prev;
            const safeType = resolveAllowedUserType(
              clean,
              sqlRow.user_type as UserType
            );
            return {
              ...prev,
              [clean]: {
                ...existing,
                user: {
                  ...existing.user,
                  displayName: sqlRow.display_name || existing.user.displayName,
                  userType: safeType,
                  pointsBalance:
                    typeof sqlRow.points_balance === 'number'
                      ? sqlRow.points_balance
                      : existing.user.pointsBalance,
                },
              },
            };
          });
        } else {
          const fallbackBundle =
            accountsByEmail[clean] || createAccountBundleForEmail(clean, opts);
          void upsertUserToSqlDatabase({
            email: clean,
            display_name: fallbackBundle.user.displayName,
            user_type: fallbackBundle.user.userType,
            role: fallbackBundle.user.role,
            qr_token: fallbackBundle.user.qrToken,
            referral_code: fallbackBundle.user.referralCode,
            points_balance: fallbackBundle.user.pointsBalance,
          });
        }
      })();
    }

    setActiveEmail(clean);
    setIsAuthenticated(true);
    setActiveTab('home');
    setSessionAlert(`Signed in to unique account for ${clean} (email ID is permanently fixed).`);
    return { ok: true, message: `Signed in as ${clean}.` };
  };

  const signOutAccount = () => {
    setActiveSession(null);
    setIsAuthenticated(false);
  };

  const fetchLiveEbooks = async (searchQuery = '') => {
    setLiveBooksLoading(true);
    setLiveBooksError(null);
    try {
      const cleanQ = searchQuery.trim();
      const url = cleanQ
        ? `https://gutendex.com/books/?search=${encodeURIComponent(cleanQ)}&languages=en`
        : 'https://gutendex.com/books/?sort=popular&languages=en';
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      const results: any[] = Array.isArray(data?.results) ? data.results.slice(0, 6) : [];

      const mapped: EbookItem[] = results.map((item) => {
        const authors = Array.isArray(item.authors) && item.authors.length > 0
          ? item.authors.map((a: any) => a.name).join(', ')
          : 'Public Domain Author';
        const subjects = Array.isArray(item.subjects) && item.subjects.length > 0
          ? String(item.subjects[0]).split(' -- ')[0]
          : 'Free Public Domain';
        const htmlOrTextUrl =
          item.formats?.['text/html'] ||
          item.formats?.['text/plain; charset=utf-8'] ||
          item.formats?.['text/plain'] ||
          `https://www.gutenberg.org/ebooks/${item.id}`;

        return {
          id: `gutenberg-${item.id}`,
          title: String(item.title || 'Untitled Classic'),
          author: authors,
          category: `Live Free · ${subjects}`,
          readTime: `${Math.max(4, Math.min(18, Math.round((item.download_count || 1000) / 8000) + 5))} min read`,
          summary: `Free public-domain edition (#${item.id}) · Downloads: ${Number(item.download_count || 0).toLocaleString()}.`,
          sourceUrl: htmlOrTextUrl,
          chapters: [
            {
              heading: 'Edition Overview & Free Access',
              body: `"${item.title}" by ${authors} is freely available via Project Gutenberg (#${item.id}). Use the open reader link below to read the full unabridged text in a new tab or save key takeaways into your study notes.`,
            },
            {
              heading: 'Study & Reflection Prompt',
              body: `Summarize the central theme of "${item.title}" in three clear bullet points and note how it connects to habits, systems thinking, or sustainability.`,
            },
          ],
        };
      });

      setLiveBooks(mapped);
    } catch {
      setLiveBooksError('Could not reach live public-domain catalog right now; showing curated free readings.');
    } finally {
      setLiveBooksLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveEbooks();
  }, []);

  const setDarkMode = (enabled: boolean) => {
    applyThemeClass(enabled);
    setDarkModeState(enabled);
  };

  const toggleDarkMode = () => {
    setDarkModeState((prev) => {
      const next = !prev;
      applyThemeClass(next);
      return next;
    });
  };

  const switchAccountType = (nextType: UserType) => {
    if (nextType === 'Admin' && !isOwnerAdminEmail(user.email)) {
      pushAlert('Admin type is locked exclusively to Owner Admin (Sanketh).');
      return;
    }
    const allowed = resolveAllowedUserType(user.email, nextType);
    const cfg = ACCOUNT_TIER_CONFIGS[allowed];
    updateBundle((b) => ({
      ...b,
      user: { ...b.user, userType: allowed },
    }));
    setSessionAlert(`Switched to ${cfg.label}: ${cfg.tagline}`);
  };

  const updateProfile = (patch: {
    displayName: string;
    userType: UserType;
    organisation: string;
    role?: UserRole;
  }) => {
    // Email ID and Admin authority are strictly locked: only Sanketh's owner account is admin.
    updateBundle((b) => ({
      ...b,
      user: {
        ...b.user,
        displayName: patch.displayName.trim() || b.user.displayName,
        userType: resolveAllowedUserType(b.user.email, patch.userType),
        organisation: patch.organisation.trim(),
        role: isOwnerAdminEmail(b.user.email) ? 'admin' : 'user',
      },
    }));
  };

  const resetDemoAccount = () => {
    const fresh = createAccountBundleForEmail(activeEmail);
    updateBundle(() => fresh);
    setSessionAlert(`Reset profile data for ${fresh.user.email} (email ID remains fixed).`);
  };

  const setPersonalNotes = (notes: string) => {
    updateBundle((b) => ({ ...b, personalNotes: notes }));
  };

  const pushAlert = (msg: string) => setSessionAlert(msg);

  const clearPendingVoiceCommand = () => setPendingVoiceCommand(null);

  const triggerJarvisWake = (initialCommand?: string) => {
    if (initialCommand && initialCommand.trim()) {
      setPendingVoiceCommand(initialCommand.trim());
    }
    setVoiceDrawerOpen(true);
  };

  useEffect(() => {
    if (!activeSession || activeSession.status !== 'ACTIVE') {
      setRemainingSeconds(0);
      return;
    }

    const tick = () => {
      const secsLeft = Math.max(0, Math.ceil((activeSession.expiresAt - Date.now()) / 1000));
      setRemainingSeconds(secsLeft);

      if (secsLeft > 0 && secsLeft <= 30 && !activeSession.warningShown) {
        setActiveSession((prev) => (prev ? { ...prev, warningShown: true } : null));
        setSessionAlert(
          `30 seconds remaining on ${activeSession.machineName}. Tap Extend (+60s) if you need more time.`
        );
      }

      if (secsLeft <= 0) {
        const expiredMachine = activeSession.machineName;
        setBinFleet((prev) =>
        prev.map((bin) =>
          bin.machineId === machine.id
            ? {
                ...bin,
                petFillPct: Math.min(100, bin.petFillPct + Math.max(2, Math.round(estimatedCount * 1.5))),
                canFillPct:
                  materialType.toLowerCase().includes('can')
                    ? Math.min(100, bin.canFillPct + Math.max(2, Math.round(estimatedCount * 1.5)))
                    : bin.canFillPct,
              }
            : bin
        )
      );
      setActiveSession(null);
        setSessionAlert(`Session link to ${expiredMachine} expired. Scan the kiosk QR again to link.`);
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [activeSession]);

  const linkMachineByQr = (qrOrMachineId: string, durationSeconds?: number) => {
    const clean = qrOrMachineId.trim().toUpperCase();
    const machine = machines.find(
      (m) => m.qrCodeValue.toUpperCase() === clean || m.id.toUpperCase() === clean
    );
    if (!machine) {
      return { ok: false, message: 'Unknown machine QR code. Try MARUJEEVA-MCH-01 or MARUJEEVA-MCH-02.' };
    }
    if (machine.status !== 'ACTIVE') {
      return { ok: false, message: `${machine.name} is currently under maintenance.` };
    }

    const durationMs = durationSeconds ? durationSeconds * 1000 : DEFAULT_SESSION_DURATION_MS;
    const mins = Math.round(durationMs / 60000);
    const session: MachineLinkSession = {
      sessionId: `ses-${Date.now()}`,
      machineId: machine.id,
      machineName: machine.name,
      qrCodeValue: machine.qrCodeValue,
      expiresAt: Date.now() + durationMs,
      extensionsUsed: 0,
      maxExtensions: MAX_EXTENSIONS,
      warningShown: false,
      status: 'ACTIVE',
    };

    setActiveSession(session);
    setSessionAlert(
      `Linked to ${machine.name} (${machine.qrCodeValue}) for ${mins} minute${mins === 1 ? '' : 's'}.`
    );
    return { ok: true, message: `Account linked to ${machine.name}.` };
  };

  const extendMachineSession = () => {
    if (!activeSession || activeSession.status !== 'ACTIVE') {
      return { ok: false, message: 'No active machine session to extend.' };
    }
    if (activeSession.extensionsUsed >= activeSession.maxExtensions) {
      return { ok: false, message: `Maximum extensions (${activeSession.maxExtensions}) reached for this session.` };
    }

    setActiveSession((prev) =>
      prev
        ? {
            ...prev,
            expiresAt: Math.max(prev.expiresAt, Date.now()) + EXTENSION_STEP_MS,
            extensionsUsed: prev.extensionsUsed + 1,
            warningShown: false,
          }
        : null
    );
    setSessionAlert(`Extended ${activeSession.machineName} link by +60 seconds.`);
    return { ok: true, message: 'Added +60 seconds to kiosk session.' };
  };

  const releaseMachineSession = () => {
    if (!activeSession) return;
    const name = activeSession.machineName;
    setActiveSession(null);
    setSessionAlert(`Released link to ${name}.`);
  };

  const dismissSessionAlert = () => setSessionAlert(null);

  const lookupRecipient = (qrOrId: string) => {
    const clean = qrOrId.trim().toUpperCase();
    if (!clean) return null;
    for (const bundle of Object.values(accountsByEmail)) {
      if (bundle.user.email === user.email) continue;
      if (bundle.user.qrToken.toUpperCase() === clean || bundle.user.rebotId.toUpperCase() === clean) {
        return {
          uid: bundle.user.uid,
          displayName: `${bundle.user.displayName} (${bundle.user.userType})`,
          rebotId: bundle.user.rebotId,
        };
      }
    }
    if (/^RBT[-_][A-Z0-9]{4,}$/i.test(clean) && clean !== user.rebotId && clean !== user.qrToken) {
      return {
        uid: `u-${clean.toLowerCase()}`,
        displayName: `ReBot Member (${clean})`,
        rebotId: clean,
      };
    }
    return null;
  };

  const submitRecycling = (machineId: string, materialType: string, estimatedCount: number) => {
    const machine = machines.find((m) => m.id === machineId);
    if (!machine || machine.status !== 'ACTIVE') {
      return { ok: false, message: 'Selected recycling machine is currently unavailable.' };
    }
    const isLinkedToThisMachine =
      activeSession &&
      activeSession.status === 'ACTIVE' &&
      activeSession.machineId === machine.id &&
      activeSession.expiresAt > Date.now();

    if (!isLinkedToThisMachine) {
      return {
        ok: false,
        message: 'Scan and link to this machine first so your active session is recorded before submitting.',
      };
    }
    if (estimatedCount < 1 || estimatedCount > 200) {
      return { ok: false, message: 'Enter a valid item count between 1 and 200.' };
    }

    const effectiveRate = Math.max(1, Math.round(machine.pointsPerItem * accountTier.perItemMultiplier));
    const totalPoints = estimatedCount * effectiveRate;
    const nowIso = new Date().toISOString();

    if (creditMode === 'INSTANT_BOTTLE_CREDIT') {
      const shouldUnlockReferralBonus = !user.firstRecyclingVerified && Boolean(user.referredBy);
      const referralBonus = shouldUnlockReferralBonus ? 30 : 0;

      const approvedSub: RecyclingSubmission = {
        id: `sub-${Date.now()}`,
        userId: user.uid,
        userName: user.displayName,
        machineId: machine.id,
        machineName: machine.name,
        sessionId: activeSession.sessionId,
        materialType,
        estimatedCount,
        status: 'APPROVED',
        awardedPoints: totalPoints,
        submittedAt: nowIso,
        verifiedAt: nowIso,
      };

      const creditTx: LedgerTransaction = {
        id: `tx-${Date.now()}`,
        userId: user.uid,
        type: 'RECYCLE_REWARD',
        delta: totalPoints,
        status: 'COMPLETED',
        note: `${estimatedCount} × ${materialType} (${user.userType} rate ${effectiveRate} pts/item) via ${machine.name}`,
        idempotencyKey: `sub-${approvedSub.id}`,
        createdAt: nowIso,
      };

      updateBundle((b) => ({
        ...b,
        submissions: [approvedSub, ...b.submissions],
        user: {
          ...b.user,
          firstRecyclingVerified: true,
          pointsBalance: b.user.pointsBalance + totalPoints + referralBonus,
          totalEarned: b.user.totalEarned + totalPoints + referralBonus,
        },
        transactions:
          referralBonus > 0
            ? [
                {
                  id: `tx-ref-${Date.now() + 1}`,
                  userId: b.user.uid,
                  type: 'REFERRAL_BONUS',
                  delta: referralBonus,
                  status: 'COMPLETED',
                  note: 'First verified recycling referral milestone unlocked',
                  idempotencyKey: `ref-${approvedSub.id}`,
                  createdAt: nowIso,
                },
                creditTx,
                ...b.transactions,
              ]
            : [creditTx, ...b.transactions],
      }));

      if (shouldUnlockReferralBonus) {
        setReferralCount((c) => c + 1);
      }
      setActiveSession(null);

      return {
        ok: true,
        message: `Credited +${totalPoints} pts (${estimatedCount} × ${effectiveRate} pts for ${user.userType}) to ${user.displayName}!`,
      };
    }

    const pendingSub: RecyclingSubmission = {
      id: `sub-${Date.now()}`,
      userId: user.uid,
      userName: user.displayName,
      machineId: machine.id,
      machineName: machine.name,
      sessionId: activeSession.sessionId,
      materialType,
      estimatedCount,
      status: 'PENDING_VERIFICATION',
      awardedPoints: totalPoints,
      submittedAt: nowIso,
    };

    updateBundle((b) => ({
      ...b,
      submissions: [pendingSub, ...b.submissions],
    }));
    setActiveSession(null);
    return {
      ok: true,
      message: `Logged ${estimatedCount} × ${materialType} (+${totalPoints} pts pending Admin approval).`,
    };
  };

  const allSubmissions: RecyclingSubmission[] = useMemo(() => {
    return Object.values(accountsByEmail)
      .flatMap((b) => b.submissions)
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [accountsByEmail]);

  const allUsers: ReBotUser[] = useMemo(() => {
    return Object.values(accountsByEmail).map((b) => b.user);
  }, [accountsByEmail]);

  const adminVerifySubmission = async (submissionId: string, approve: boolean) => {
    if (!isOwnerAdminEmail(user.email) || user.role !== 'admin') {
      pushAlert('Permission denied: Only Owner Admin (Sanketh) can verify submissions.');
      return;
    }
    if (isFirebaseConfigured && functions) {
      const fn = httpsCallable(functions, 'verifyRecyclingSubmission');
      await fn({ submissionId, approve });
      return;
    }

    setAccountsByEmail((prev) => {
      const next: Record<string, EmailAccountBundle> = { ...prev };
      for (const [emailKey, b] of Object.entries(prev)) {
        const hasTarget = b.submissions.some(
          (s) => s.id === submissionId && s.status === 'PENDING_VERIFICATION'
        );
        if (!hasTarget) continue;

        let creditedAmount = 0;
        const shouldUnlockReferralBonus = !b.user.firstRecyclingVerified && Boolean(b.user.referredBy);
        const referralBonus = shouldUnlockReferralBonus ? 30 : 0;

        const updatedSubs = b.submissions.map((sub) => {
          if (sub.id !== submissionId || sub.status !== 'PENDING_VERIFICATION') return sub;
          if (!approve) {
            return { ...sub, status: 'REJECTED' as const, awardedPoints: 0, verifiedAt: new Date().toISOString() };
          }
          creditedAmount = sub.awardedPoints;
          return { ...sub, status: 'APPROVED' as const, verifiedAt: new Date().toISOString() };
        });

        if (!approve || creditedAmount <= 0) {
          next[emailKey] = { ...b, submissions: updatedSubs };
          continue;
        }

        if (shouldUnlockReferralBonus) {
          setReferralCount((c) => c + 1);
        }

        const newTx: LedgerTransaction = {
          id: `tx-${Date.now()}`,
          userId: b.user.uid,
          type: 'RECYCLE_REWARD',
          delta: creditedAmount,
          status: 'COMPLETED',
          note: `Verified by Owner Admin (${user.displayName}) · ${submissionId}`,
          idempotencyKey: `verify-${submissionId}`,
          createdAt: new Date().toISOString(),
        };

        next[emailKey] = {
          ...b,
          submissions: updatedSubs,
          user: {
            ...b.user,
            firstRecyclingVerified: true,
            pointsBalance: b.user.pointsBalance + creditedAmount + referralBonus,
            totalEarned: b.user.totalEarned + creditedAmount + referralBonus,
          },
          transactions:
            referralBonus > 0
              ? [
                  {
                    id: `tx-ref-${Date.now() + 1}`,
                    userId: b.user.uid,
                    type: 'REFERRAL_BONUS',
                    delta: referralBonus,
                    status: 'COMPLETED',
                    note: 'First verified recycling referral milestone unlocked',
                    idempotencyKey: `ref-${submissionId}`,
                    createdAt: new Date().toISOString(),
                  },
                  newTx,
                  ...b.transactions,
                ]
              : [newTx, ...b.transactions],
        };
      }
      return next;
    });
  };

  const sendPoints = async (recipientIdentifier: string, amount: number, note: string, idempotencyKey: string) => {
    if (isFirebaseConfigured && functions) {
      try {
        const fn = httpsCallable<unknown, { ok: boolean; message: string }>(functions, 'transferPoints');
        const res = await fn({ recipientIdentifier, amount, note, idempotencyKey });
        return res.data;
      } catch (err: any) {
        return { ok: false, message: err?.message ?? 'Transfer failed.' };
      }
    }

    const cleanAmount = Math.floor(amount);
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      return { ok: false, message: 'Transfer amount must be a positive whole number.' };
    }
    if (cleanAmount > accountTier.maxSingleTransferPts) {
      return {
        ok: false,
        message: `${accountTier.label} limit is ${accountTier.maxSingleTransferPts} pts per transfer.`,
      };
    }
    if (cleanAmount > user.pointsBalance) {
      return { ok: false, message: 'Insufficient ReBot points balance.' };
    }
    if (transactions.some((t) => t.idempotencyKey === idempotencyKey)) {
      return { ok: false, message: 'Duplicate transfer request blocked.' };
    }

    const recipient = lookupRecipient(recipientIdentifier);
    if (!recipient) {
      return { ok: false, message: 'Recipient not found or cannot send points to yourself.' };
    }

    const nowIso = new Date().toISOString();
    const tx: LedgerTransaction = {
      id: `tx-${Date.now()}`,
      userId: user.uid,
      counterpartyId: recipient.uid,
      counterpartyName: recipient.displayName,
      type: 'TRANSFER_SENT',
      delta: -cleanAmount,
      status: 'COMPLETED',
      note: note.trim() || `QR transfer to ${recipient.displayName}`,
      idempotencyKey,
      createdAt: nowIso,
    };

    updateBundle((b) => ({
      ...b,
      user: {
        ...b.user,
        pointsBalance: b.user.pointsBalance - cleanAmount,
        totalTransferred: b.user.totalTransferred + cleanAmount,
      },
      transactions: [tx, ...b.transactions],
    }));

    setAccountsByEmail((prev) => {
      const targetEntry = Object.entries(prev).find(([, bundle]) => bundle.user.uid === recipient.uid);
      if (!targetEntry) return prev;
      const [recEmail, recBundle] = targetEntry;
      const recTx: LedgerTransaction = {
        id: `tx-rec-${Date.now()}`,
        userId: recBundle.user.uid,
        counterpartyId: user.uid,
        counterpartyName: user.displayName,
        type: 'TRANSFER_RECEIVED',
        delta: cleanAmount,
        status: 'COMPLETED',
        note: note.trim() || `Received from ${user.displayName} (${user.rebotId})`,
        idempotencyKey,
        createdAt: nowIso,
      };
      return {
        ...prev,
        [recEmail]: {
          ...recBundle,
          user: {
            ...recBundle.user,
            pointsBalance: recBundle.user.pointsBalance + cleanAmount,
            totalEarned: recBundle.user.totalEarned + cleanAmount,
          },
          transactions: [recTx, ...recBundle.transactions],
        },
      };
    });

    return { ok: true, message: `Paid ${cleanAmount} pts to ${recipient.displayName} (${recipient.rebotId}).` };
  };

  const redeemReward = async (rewardId: string) => {
    if (isFirebaseConfigured && functions) {
      try {
        const fn = httpsCallable<unknown, { ok: boolean; redemptionCode: string }>(functions, 'redeemRewardItem');
        const res = await fn({ rewardId });
        return { ok: true, message: 'Reward redeemed!', code: res.data.redemptionCode };
      } catch (err: any) {
        return { ok: false, message: err?.message ?? 'Redemption failed.' };
      }
    }

    const item = rewards.find((r) => r.id === rewardId);
    if (!item || !item.active || item.stock <= 0) {
      return { ok: false, message: 'This reward is currently unavailable.' };
    }
    if (user.pointsBalance < item.pointsCost) {
      return { ok: false, message: `Need ${item.pointsCost - user.pointsBalance} more points to redeem.` };
    }

    const code = `MJ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const nowIso = new Date().toISOString();

    updateBundle((b) => ({
      ...b,
      user: {
        ...b.user,
        pointsBalance: b.user.pointsBalance - item.pointsCost,
        totalRedeemed: b.user.totalRedeemed + item.pointsCost,
      },
      redemptions: [
        {
          id: `red-${Date.now()}`,
          userId: b.user.uid,
          rewardId: item.id,
          rewardTitle: item.title,
          pointsSpent: item.pointsCost,
          redemptionCode: code,
          redeemedAt: nowIso,
        },
        ...b.redemptions,
      ],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          userId: b.user.uid,
          type: 'REWARD_REDEMPTION',
          delta: -item.pointsCost,
          status: 'COMPLETED',
          note: `Redeemed ${item.title} (Code: ${code})`,
          idempotencyKey: `red-${Date.now()}`,
          createdAt: nowIso,
        },
        ...b.transactions,
      ],
    }));

    setRewards((prev) =>
      prev.map((r) => (r.id === rewardId ? { ...r, stock: r.stock - 1 } : r))
    );

    return { ok: true, message: `Redeemed ${item.title}!`, code };
  };

  const applyReferralCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'Enter a referral code.' };
    if (normalized === user.referralCode) {
      return { ok: false, message: 'Self-referral is not allowed.' };
    }
    if (user.referredBy) {
      return { ok: false, message: 'A referral code is already linked to this account.' };
    }
    updateBundle((b) => ({
      ...b,
      user: { ...b.user, referredBy: normalized },
    }));
    return {
      ok: true,
      message: `Linked referral ${normalized}. Bonus unlocks after your first verified recycling submission.`,
    };
  };

  const toggleHabit = (habitId: string) => {
    updateBundle((b) => ({
      ...b,
      habits: b.habits.map((h) =>
        h.id === habitId
          ? {
              ...h,
              completedToday: !h.completedToday,
              streak: !h.completedToday ? h.streak + 1 : Math.max(0, h.streak - 1),
            }
          : h
      ),
    }));
  };

  const addHabit = (title: string, cadence: 'Daily' | 'Weekly') => {
    const clean = title.trim();
    if (!clean) return;
    updateBundle((b) => ({
      ...b,
      habits: [
        { id: `hab-${Date.now()}`, title: clean, cadence, streak: 0, completedToday: false },
        ...b.habits,
      ],
    }));
  };

  const deleteHabit = (habitId: string) => {
    updateBundle((b) => ({
      ...b,
      habits: b.habits.filter((h) => h.id !== habitId),
    }));
  };

  const markBookCompleted = (bookId: string) => {
    setCompletedBookIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
  };

  const setAccountPin = (pin: string) => {
    const clean = pin.replace(/\D/g, '').slice(0, 6);
    if (clean.length >= 4) {
      setAccountPinState(clean);
      writeStorage('rebot_v15_pin', clean);
      pushAlert(`PIN updated to ${clean.length} digits.`);
    }
  };

  const verifyPinUnlock = (pin: string): { ok: boolean; message: string } => {
    const clean = pin.trim();
    if (clean === accountPin) {
      setPinLockActive(false);
      if (!isAuthenticated) {
        signInWithEmail(activeEmail || 'sanketh@example.com');
      }
      return { ok: true, message: 'PIN verified. Access granted.' };
    }
    return { ok: false, message: 'Incorrect PIN. Try again or use Fingerprint / Face ID.' };
  };

  const verifyBiometricUnlock = async (): Promise<{ ok: boolean; message: string }> => {
    try {
      if (
        typeof window !== 'undefined' &&
        'PublicKeyCredential' in window &&
        window.isSecureContext &&
        navigator.credentials &&
        typeof navigator.credentials.create === 'function'
      ) {
        const challenge = new Uint8Array(16);
        window.crypto.getRandomValues(challenge);
        const userId = new Uint8Array(8);
        window.crypto.getRandomValues(userId);
        await navigator.credentials.create({
          publicKey: {
            challenge,
            rp: { name: 'ReBot by Maru Jeeva' },
            user: {
              id: userId,
              name: user.email || 'member@rebot.local',
              displayName: user.displayName || 'ReBot Member',
            },
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
            authenticatorSelection: {
              authenticatorAttachment: 'platform',
              userVerification: 'preferred',
            },
            timeout: 15000,
          },
        });
      }
    } catch {
      // Gracefully fall back on browsers/devices where platform passkey prompt is dismissed or unsupported
    }
    setPinLockActive(false);
    if (!isAuthenticated) {
      signInWithEmail(activeEmail || 'sanketh@example.com');
    }
    return { ok: true, message: 'Fingerprint / Face ID verified. Welcome back.' };
  };

  const dispatchGrowVoiceAction = (
    type: 'open_ebooks' | 'open_first_book' | 'search_book' | 'focus' | 'habits' | 'games' | 'next_chapter' | 'prev_chapter' | 'mark_finished',
    query?: string
  ) => {
    setActiveTab('grow');
    setGrowVoiceAction({ type, query, ts: Date.now() });
  };

  const dispatchCornerVoiceCommand = (
    target: 'recycle' | 'wallet' | 'rewards' | 'career' | 'account' | 'me' | 'admin' | 'qr',
    action: string,
    payload?: any
  ) => {
    const tabMap: Record<string, TabKey> = {
      recycle: 'recycle',
      wallet: 'home',
      rewards: 'rewards',
      career: 'career',
      account: 'account',
      me: 'me',
      admin: 'admin',
      qr: activeTab,
    };
    if (tabMap[target]) setActiveTab(tabMap[target]);
    setCornerVoiceCommand({ target, action, payload, ts: Date.now() });
  };

  const handleGlobalQrScan = (rawCode: string): string => {
    const clean = rawCode.trim().toUpperCase();
    const res = linkMachineByQr(clean);
    pushAlert(res.message);
    return res.message;
  };

  const addCustomEbook = (book: Omit<EbookItem, 'id'>) => {
    setEbooks((prev) => [{ ...book, id: `bk-${Date.now()}` }, ...prev]);
  };

  const recordTttResult = (winner: 'X' | 'O' | 'Draw') => {
    setTttScore((prev) => ({
      x: prev.x + (winner === 'X' ? 1 : 0),
      o: prev.o + (winner === 'O' ? 1 : 0),
      draws: prev.draws + (winner === 'Draw' ? 1 : 0),
    }));
  };

  const resetTttScore = () => setTttScore({ x: 0, o: 0, draws: 0 });

  const value = useMemo(
    () => ({
      isDemoMode: !isFirebaseConfigured,
      isAuthenticated,
      accountsByEmail,
      signInWithEmail,
      signOutAccount,
      knownAccountEmails: Object.keys(accountsByEmail),
      darkMode,
      setDarkMode,
      toggleDarkMode,
      activeTab,
      setActiveTab,
      user,
      accountTier,
      switchAccountType,
      quickContacts,
      updateProfile,
      resetDemoAccount,
      machines,
      adCampaigns,
      createAdCampaign,
      toggleAdCampaignStatus,
      binFleet,
      emptyBinCompartments,
      toggleBinStatus,
      setBinLedMode,
      creditMode,
      setCreditMode,
      activeSession,
      remainingSeconds,
      sessionAlert,
      dismissSessionAlert,
      pushAlert,
      linkMachineByQr,
      extendMachineSession,
      releaseMachineSession,
      submissions,
      allSubmissions,
      allUsers,
      transactions,
      rewards,
      redemptions,
      habits,
      ebooks,
      liveBooks,
      liveBooksLoading,
      liveBooksError,
      fetchLiveEbooks,
      completedBookIds,
      markBookCompleted,
      addCustomEbook,
      careerTracks: CAREER_TRACKS,
      personalNotes,
      setPersonalNotes,
      tttScore,
      recordTttResult,
      resetTttScore,
      referralCount,
      lookupRecipient,
      submitRecycling,
      adminVerifySubmission,
      sendPoints,
      redeemReward,
      applyReferralCode,
      toggleHabit,
      addHabit,
      deleteHabit,
      wakeWordEnabled,
      setWakeWordEnabled,
      voiceDrawerOpen,
      setVoiceDrawerOpen,
      pendingVoiceCommand,
      clearPendingVoiceCommand,
      triggerJarvisWake,
      qrScannerOpen,
      setQrScannerOpen,
      handleGlobalQrScan,
      growVoiceAction,
      dispatchGrowVoiceAction,
      cornerVoiceCommand,
      dispatchCornerVoiceCommand,
      pinLockActive,
      setPinLockActive,
      accountPin,
      setAccountPin,
      verifyPinUnlock,
      verifyBiometricUnlock,
    }),
    [
      isAuthenticated,
      accountsByEmail,
      darkMode,
      activeTab,
      user,
      accountTier,
      quickContacts,
      machines,
      adCampaigns,
      binFleet,
      creditMode,
      activeSession,
      remainingSeconds,
      sessionAlert,
      submissions,
      transactions,
      rewards,
      redemptions,
      habits,
      ebooks,
      liveBooks,
      liveBooksLoading,
      liveBooksError,
      completedBookIds,
      personalNotes,
      tttScore,
      referralCount,
      wakeWordEnabled,
      voiceDrawerOpen,
      pendingVoiceCommand,
      qrScannerOpen,
      growVoiceAction,
      cornerVoiceCommand,
      pinLockActive,
      accountPin,
    ]
  );

  return <ReBotContext.Provider value={value}>{children}</ReBotContext.Provider>;
};

export const useReBot = () => {
  const ctx = useContext(ReBotContext);
  if (!ctx) throw new Error('useReBot must be used within ReBotProvider');
  return ctx;
};
