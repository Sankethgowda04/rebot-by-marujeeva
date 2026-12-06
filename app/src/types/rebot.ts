export type UserRole = 'user' | 'admin';
export type UserType = 'Admin' | 'Normal' | 'Advertisement' | 'Bin Management';
export type CreditMode = 'INSTANT_BOTTLE_CREDIT' | 'ADMIN_VERIFICATION';
export type TabKey = 'home' | 'recycle' | 'rewards' | 'grow' | 'career' | 'ads' | 'bins' | 'account' | 'me' | 'admin';

export interface AccountTierConfig {
  userType: UserType;
  label: string;
  tagline: string;
  perItemMultiplier: number;
  maxSingleTransferPts: number;
  featuredTabs: TabKey[];
  perks: string[];
}

export interface ReBotUser {
  uid: string;
  rebotId: string;
  qrToken: string;
  referralCode: string;
  referredBy?: string | null;
  firstRecyclingVerified: boolean;
  displayName: string;
  email: string; // Permanent / locked per account
  photoURL?: string;
  userType: UserType;
  organisation?: string;
  role: UserRole;
  pointsBalance: number;
  totalEarned: number;
  totalTransferred: number;
  totalRedeemed: number;
  createdAt: string;
}

export type TransactionType =
  | 'RECYCLE_REWARD'
  | 'TRANSFER_SENT'
  | 'TRANSFER_RECEIVED'
  | 'REFERRAL_BONUS'
  | 'REWARD_REDEMPTION';

export interface LedgerTransaction {
  id: string;
  userId: string;
  counterpartyId?: string;
  counterpartyName?: string;
  type: TransactionType;
  delta: number;
  status: 'COMPLETED' | 'PENDING' | 'REJECTED';
  note: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface RecyclingMachine {
  id: string;
  qrCodeValue: string;
  name: string;
  locationLabel: string;
  acceptedMaterials: string[];
  rejectedMaterials: string[];
  pointsPerItem: number;
  status: 'ACTIVE' | 'MAINTENANCE';
}

export interface MachineLinkSession {
  sessionId: string;
  machineId: string;
  machineName: string;
  qrCodeValue: string;
  expiresAt: number;
  extensionsUsed: number;
  maxExtensions: number;
  warningShown: boolean;
  status: 'ACTIVE' | 'EXPIRED' | 'SUBMITTED' | 'RELEASED';
}

export interface RecyclingSubmission {
  id: string;
  userId: string;
  userName: string;
  machineId: string;
  machineName: string;
  sessionId?: string;
  materialType: string;
  estimatedCount: number;
  status: 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED';
  awardedPoints: number;
  submittedAt: string;
  verifiedAt?: string;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  stock: number;
  active: boolean;
  category: 'Stationery' | 'Eco Gear' | 'Coupons' | 'Campus';
}

export interface RewardRedemption {
  id: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  pointsSpent: number;
  redemptionCode: string;
  redeemedAt: string;
}

export interface HabitItem {
  id: string;
  title: string;
  cadence: 'Daily' | 'Weekly';
  streak: number;
  completedToday: boolean;
}

export interface EbookItem {
  id: string;
  title: string;
  author: string;
  category: string;
  readTime: string;
  summary: string;
  sourceUrl?: string;
  chapters: { heading: string; body: string }[];
}

export interface CareerTrack {
  id: string;
  roleTitle: string;
  domain: string;
  level: string;
  focusAreas: string[];
  nextStep: string;
  resourceUrl: string;
  resourceLabel: string;
}

export interface QuickContact {
  uid: string;
  displayName: string;
  rebotId: string;
  qrToken: string;
  accountType: UserType;
}

export interface EmailAccountBundle {
  user: ReBotUser;
  submissions: RecyclingSubmission[];
  transactions: LedgerTransaction[];
  redemptions: RewardRedemption[];
  habits: HabitItem[];
  personalNotes: string;
}

export interface AdCampaign {
  id: string;
  sponsorEmail: string;
  brandName: string;
  headline: string;
  screenZone: '360° Top Halo' | 'Front Interactive Panel' | 'Side Portrait Display';
  targetKiosk: string;
  budgetPts: number;
  impressions: number;
  status: 'ACTIVE' | 'PAUSED';
  createdAt: string;
}

export interface BinTelemetry {
  machineId: string;
  qrCodeValue: string;
  name: string;
  locationLabel: string;
  petFillPct: number;
  canFillPct: number;
  batteryPct: number;
  dayNightLedMode: 'AUTO_DAY_NIGHT' | 'NIGHT_GLOW' | 'ECO_STANDBY';
  status: 'ACTIVE' | 'MAINTENANCE';
  lastEmptiedAt: string;
}
