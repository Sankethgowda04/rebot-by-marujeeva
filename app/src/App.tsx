import React, { useState } from 'react';
import { Leaf, Mic, Moon, Sun, LogOut, Lock, Database, Sparkles } from 'lucide-react';
import { isOwnerAdminEmail, ReBotProvider, useReBot } from './context/ReBotContext';
import { LoginPage } from './pages/LoginPage';
import { SessionTimerBanner } from './components/SessionTimerBanner';
import { VoiceAssistantDrawer } from './components/VoiceAssistantDrawer';
import { QrScannerModal } from './components/QrScannerModal';
import { UserStorageVaultModal } from './components/UserStorageVaultModal';
import { HomeAndWallet } from './pages/HomeAndWallet';
import { RecyclePage } from './pages/RecyclePage';
import { RewardsPage } from './pages/RewardsPage';
import { GrowPage } from './pages/GrowPage';
import { CareerPage } from './pages/CareerPage';
import { AccountPage } from './pages/AccountPage';
import { MePage } from './pages/MePage';
import { AdminPage } from './pages/AdminPage';
import { AdsStudioPage } from './pages/AdsStudioPage';
import { BinManagementPage } from './pages/BinManagementPage';
import { TabKey } from './types/rebot';

const TAB_TITLES: Record<TabKey, { title: string; subtitle: string }> = {
  home: { title: 'Wallet & Home', subtitle: 'Eco points, instant QR transfers & daily rewards' },
  recycle: { title: 'Smart Recycle', subtitle: 'Link a Maru Jeeva kiosk & earn verified credits' },
  rewards: { title: 'Rewards', subtitle: 'Redeem points for eco gear & partner vouchers' },
  grow: { title: 'Grow', subtitle: 'Live free e-books, focus timer, habits & brain games' },
  career: { title: 'Career', subtitle: 'Product, consulting & engineering skill milestones' },
  ads: { title: '360° Ads Studio', subtitle: 'Manage digital kiosk screen campaigns & impressions' },
  bins: { title: 'Bin Management', subtitle: 'Monitor bin fill levels, empty sensors & day-night LEDs' },
  account: { title: 'Account', subtitle: 'Identity, tier privileges, PIN & biometric security' },
  me: { title: 'My Impact', subtitle: 'Digital eco-tree growth & personal reflections' },
  admin: { title: 'Admin Console', subtitle: 'Kiosk drop-off verification & system audit' },
};

const Shell: React.FC = () => {
  const [storageVaultOpen, setStorageVaultOpen] = useState(false);

  const {
    isDemoMode,
    isAuthenticated,
    signOutAccount,
    setPinLockActive,
    darkMode,
    toggleDarkMode,
    activeTab,
    setActiveTab,
    user,
    triggerJarvisWake,
    qrScannerOpen,
    setQrScannerOpen,
    handleGlobalQrScan,
  } = useReBot();

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <VoiceAssistantDrawer />
        <button
          type="button"
          onClick={() => triggerJarvisWake()}
          aria-label="Reboot Full Voice Assistant"
          title='Say "Reboot" or tap to talk'
          className="ios-pill-btn fixed bottom-6 left-1/2 -translate-x-1/2 z-40 rounded-full bg-[#1C1C1E]/92 backdrop-blur-2xl text-white border border-white/15 px-5 py-3 shadow-[0_14px_40px_rgba(0,0,0,0.38)] inline-flex items-center gap-2.5 text-xs font-semibold tracking-tight"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#64D2FF] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#30D158]" />
          </span>
          <Mic className="w-3.5 h-3.5 text-[#64D2FF]" />
          <span>Reboot Voice</span>
        </button>

        <QrScannerModal
          isOpen={qrScannerOpen}
          onClose={() => setQrScannerOpen(false)}
          onScanSuccess={handleGlobalQrScan}
          title="Scan ReBot / Kiosk QR"
        />
      </>
    );
  }

  const navItems: [TabKey, string][] = [
    ['home', 'Home'],
    ['recycle', 'Recycle'],
    ['rewards', 'Rewards'],
    ['grow', 'Grow'],
    ['career', 'Career'],
    ['ads', 'Ads'],
    ['bins', 'Bins'],
    ['account', 'Account'],
    ['me', 'Me'],
    ...(user.role === 'admin' && isOwnerAdminEmail(user.email) ? ([['admin', 'Admin']] as [TabKey, string][]) : []),
  ];

  const activeMeta = TAB_TITLES[activeTab] ?? TAB_TITLES.home;

  return (
    <div
      className={
        darkMode
          ? 'dark min-h-screen bg-[#000000] text-[#F5F5F7] transition-colors duration-300'
          : 'min-h-screen bg-[#F2F2F7] text-[#1C1C1E] transition-colors duration-300'
      }
    >
      {isDemoMode && (
        <div className="bg-[#1C1C1E]/95 text-[#E5E5EA] border-b border-white/[0.08] px-4 py-1.5 text-center text-[11px] font-medium tracking-tight">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[#30D158]" />
            <span>
              {user.email} · iOS Spatial Edition · Local + SQL Vault Ready
            </span>
          </span>
        </div>
      )}

      {/* iOS Frosted Glass Navigation Bar */}
      <header className="sticky top-0 z-20 apple-glass border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-[13px] bg-gradient-to-b from-[#34C759] to-[#248A3D] text-white shadow-sm flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="font-semibold tracking-tight text-[15px]">ReBot</span>
              <span className="block text-[10px] font-medium text-[#6E6E73] dark:text-[#98989D]">
                Maru Jeeva
              </span>
            </div>
          </div>

          {/* iOS Segmented Control */}
          <nav className="flex items-center gap-1 p-1 rounded-[15px] bg-black/[0.05] dark:bg-white/[0.08] overflow-x-auto no-scrollbar text-xs font-medium">
            {navItems.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3.5 py-1.5 rounded-[11px] whitespace-nowrap transition-all duration-200 ${
                  activeTab === key
                    ? 'bg-white dark:bg-[#2C2C2E] text-[#1C1C1E] dark:text-white shadow-[0_1px_4px_rgba(0,0,0,0.12)] font-semibold'
                    : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#1C1C1E] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setStorageVaultOpen(true)}
              aria-label="Open all-users data storage vault"
              title="All-Users Data Vault"
              className="ios-pill-btn rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-white/80 dark:bg-[#2C2C2E]/80 px-3 py-1.5 text-xs font-medium text-[#1C1C1E] dark:text-[#F5F5F7] inline-flex items-center gap-1.5"
            >
              <Database className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#0A84FF]" />
              <span className="hidden sm:inline">Vault</span>
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle appearance"
              className="ios-pill-btn w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-white/80 dark:bg-[#2C2C2E]/80 flex items-center justify-center text-[#1C1C1E] dark:text-[#F5F5F7]"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-[#FFD60A]" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setPinLockActive(true);
                signOutAccount();
              }}
              aria-label="Lock screen"
              title="PIN / Face ID Lock"
              className="ios-pill-btn w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-white/80 dark:bg-[#2C2C2E]/80 flex items-center justify-center text-[#1C1C1E] dark:text-[#F5F5F7]"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={signOutAccount}
              aria-label="Sign out"
              title="Sign out"
              className="ios-pill-btn w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-white/80 dark:bg-[#2C2C2E]/80 flex items-center justify-center text-[#1C1C1E] dark:text-[#F5F5F7] hover:text-[#FF3B30]"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <SessionTimerBanner />
      <VoiceAssistantDrawer />
      <QrScannerModal
        isOpen={qrScannerOpen}
        onClose={() => setQrScannerOpen(false)}
        onScanSuccess={handleGlobalQrScan}
        title="Scan ReBot / Kiosk QR"
      />
      <UserStorageVaultModal open={storageVaultOpen} onClose={() => setStorageVaultOpen(false)} />

      {/* iOS Large Title Header + Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#007AFF] dark:text-[#0A84FF]">
              ReBot · {user.userType}
            </p>
            <h1 className="ios-large-title text-2xl sm:text-3xl text-[#1C1C1E] dark:text-white mt-0.5">
              {activeMeta.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#98989D] mt-0.5">
              {activeMeta.subtitle}
            </p>
          </div>
          <div className="rounded-full bg-white/85 dark:bg-[#1C1C1E] border border-black/[0.07] dark:border-white/[0.1] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#34C759] dark:bg-[#30D158]" />
            <span>{user.pointsBalance} pts</span>
          </div>
        </div>

        {activeTab === 'home' && <HomeAndWallet onNavigate={(t) => setActiveTab(t)} />}
        {activeTab === 'recycle' && <RecyclePage />}
        {activeTab === 'rewards' && <RewardsPage />}
        {activeTab === 'grow' && <GrowPage />}
        {activeTab === 'career' && <CareerPage />}
        {activeTab === 'ads' && <AdsStudioPage />}
        {activeTab === 'bins' && <BinManagementPage />}
        {activeTab === 'account' && <AccountPage />}
        {activeTab === 'me' && <MePage />}
        {activeTab === 'admin' && <AdminPage />}
      </main>

      {/* Apple Dynamic Island Style Floating Reboot Pill */}
      <button
        type="button"
        onClick={() => triggerJarvisWake()}
        aria-label="Reboot Full Voice Assistant"
        title='Say "Reboot" or tap to open spatial voice HUD'
        className="ios-pill-btn fixed bottom-6 left-1/2 -translate-x-1/2 z-40 rounded-full bg-[#1C1C1E]/92 backdrop-blur-2xl text-white border border-white/15 px-5 py-3 shadow-[0_14px_42px_rgba(0,0,0,0.45)] inline-flex items-center gap-2.5 text-xs font-semibold tracking-tight"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#64D2FF] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#30D158]" />
        </span>
        <Mic className="w-3.5 h-3.5 text-[#64D2FF]" />
        <span>Reboot</span>
        <span className="text-[10px] font-normal text-[#98989D] hidden sm:inline">· Full Voice</span>
      </button>
    </div>
  );
};

export default function App() {
  return (
    <ReBotProvider>
      <Shell />
    </ReBotProvider>
  );
}
