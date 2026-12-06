import React, { useState } from 'react';
import {
  Leaf,
  Lock,
  Mail,
  Moon,
  Sun,
  UserPlus,
  ArrowRight,
  Fingerprint,
  ScanFace,
  KeyRound,
  Mic,
} from 'lucide-react';
import { ACCOUNT_TIER_CONFIGS, isOwnerAdminEmail, useReBot } from '../context/ReBotContext';
import { isSqlDatabaseConfigured } from '../lib/sqlDatabase';
import { UserType } from '../types/rebot';

export const LoginPage: React.FC = () => {
  const {
    signInWithEmail,
    knownAccountEmails,
    darkMode,
    toggleDarkMode,
    accountPin,
    setAccountPin,
    verifyPinUnlock,
    verifyBiometricUnlock,
    triggerJarvisWake,
  } = useReBot();

  const [email, setEmail] = useState('sanketh@example.com');
  const [displayName, setDisplayName] = useState('');
  const [userType, setUserType] = useState<UserType>('Normal');
  const [organisation, setOrganisation] = useState('Maru Jeeva Network');
  const [pinInput, setPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState(accountPin);
  const [authMode, setAuthMode] = useState<'email' | 'pin' | 'biometric'>('email');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bioStatus, setBioStatus] = useState<string | null>(null);

  const normalized = email.trim().toLowerCase();
  const isExistingAccount = Boolean(normalized && knownAccountEmails.includes(normalized));

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() && pinInput.trim() !== accountPin) {
      setErrorMsg(`PIN mismatch. Default PIN is ${accountPin} (or update it below).`);
      return;
    }
    const res = signInWithEmail(email, {
      displayName: displayName.trim() || undefined,
      userType,
      organisation,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
    } else {
      setErrorMsg(null);
    }
  };

  const handlePinKey = (digit: string) => {
    setErrorMsg(null);
    if (digit === 'C') {
      setPinInput('');
      return;
    }
    if (digit === '⌫') {
      setPinInput((p) => p.slice(0, -1));
      return;
    }
    const next = (pinInput + digit).slice(0, 6);
    setPinInput(next);
    if (next.length === accountPin.length) {
      const res = verifyPinUnlock(next);
      if (!res.ok) {
        setErrorMsg(res.message);
        setPinInput('');
      }
    }
  };

  const handleBiometric = async (method: 'Fingerprint' | 'Face Recognition') => {
    setBioStatus(`Scanning ${method}...`);
    const res = await verifyBiometricUnlock();
    if (res.ok) {
      setBioStatus(`${method} verified.`);
      setErrorMsg(null);
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div
      className={
        darkMode
          ? 'dark min-h-screen bg-[#000000] text-[#F6F7F5] flex flex-col justify-between transition-colors'
          : 'min-h-screen bg-[#F2F2F7] text-[#1C1C1E] flex flex-col justify-between transition-colors'
      }
    >
      <header className="max-w-6xl w-full mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[18px] bg-[#34C759] text-white flex items-center justify-center">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-base">ReBot</span>
            <span className="block text-[10px] uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">
              by Maru Jeeva
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => triggerJarvisWake()}
            className="rounded-xl bg-[#34C759]/12 dark:bg-[#30D158]/16 text-[#248A3D] dark:text-[#30D158] border border-[#34C759]/30 px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Mic className="w-3.5 h-3.5" />
            Hey ReBot
          </button>
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle dark mode"
            className="rounded-xl border border-black/[0.12] dark:border-white/15 px-3 py-2 text-xs font-medium text-[#6E6E73] dark:text-[#98989D] hover:text-[#1C1C1E] dark:hover:text-white inline-flex items-center gap-1.5"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{darkMode ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <section className="lg:col-span-6 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3 py-1 text-xs font-medium text-[#248A3D] dark:text-[#30D158]">
            <Lock className="w-3.5 h-3.5" /> PIN · Fingerprint · Face ID · Hands-Free Voice
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Sign in with Email, PIN, or Biometrics—then run ReBot hands-free.
          </h1>
          <p className="text-sm text-[#6E6E73] dark:text-[#98989D] leading-relaxed">
            Unlock with your account email, a quick PIN lock, or Fingerprint / Face ID. Once inside, say{' '}
            <strong>&ldquo;Hey ReBot&rdquo;</strong> or <strong>&ldquo;Hey Robot&rdquo;</strong> to open QR scanner,
            read books in Grow, or play mood songs like Alexa.
          </p>

          <div className="rounded-[18px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#248A3D] dark:text-[#30D158]">
              {ACCOUNT_TIER_CONFIGS[userType].label}
            </p>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">{ACCOUNT_TIER_CONFIGS[userType].tagline}</p>
            <ul className="space-y-1 text-xs pt-1">
              {ACCOUNT_TIER_CONFIGS[userType].perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2">
                  <span className="text-[#248A3D] dark:text-[#30D158] font-bold">•</span>
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 sm:p-7 shadow-sm space-y-5">
          <div className="grid grid-cols-3 gap-1.5 rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setAuthMode('email')}
              className={`py-2 rounded-xl inline-flex items-center justify-center gap-1.5 ${
                authMode === 'email' ? 'bg-[#34C759] text-white' : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" /> Email
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('pin')}
              className={`py-2 rounded-xl inline-flex items-center justify-center gap-1.5 ${
                authMode === 'pin' ? 'bg-[#34C759] text-white' : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" /> PIN Lock
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('biometric')}
              className={`py-2 rounded-xl inline-flex items-center justify-center gap-1.5 ${
                authMode === 'biometric' ? 'bg-[#34C759] text-white' : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <Fingerprint className="w-3.5 h-3.5" /> Biometric
            </button>
          </div>

          {authMode === 'email' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Email Account Sign-In</h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    isExistingAccount
                      ? 'bg-[#34C759]/12 text-[#248A3D] dark:bg-[#30D158]/16 dark:text-[#30D158]'
                      : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  <UserPlus className="w-3 h-3" />
                  {isExistingAccount ? 'Existing Email' : 'New Email Account'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6E6E73] dark:text-[#98989D] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent pl-10 pr-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Display Name {isExistingAccount ? '(Optional)' : ''}
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={isExistingAccount ? 'Keep saved name' : 'Your full name'}
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Account Type</label>
                  <select
                    value={isOwnerAdminEmail(normalized) ? userType : userType === 'Admin' ? 'Normal' : userType}
                    onChange={(e) => setUserType(e.target.value as UserType)}
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl px-3.5 py-2.5 text-sm"
                  >
                    {isOwnerAdminEmail(normalized) && <option value="Admin">Admin (Owner Only)</option>}
                    <option value="Normal">Normal</option>
                    <option value="Advertisement">Advertisement</option>
                    <option value="Bin Management">Bin Management</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Optional PIN Lock</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder={`Default: ${accountPin}`}
                    className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Access Role (System Locked)</label>
                  <div className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-[#F2F2F7] dark:bg-white/5 px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between">
                    <span>{isOwnerAdminEmail(normalized) ? 'Owner Admin (Sanketh)' : 'Standard User'}</span>
                    <Lock className="w-3.5 h-3.5 text-[#6E6E73]" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Organisation / Campus</label>
                <input
                  type="text"
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#34C759] hover:bg-[#2DB84D] text-white font-semibold py-3 text-sm inline-flex items-center justify-center gap-2 transition"
              >
                <span>{isExistingAccount ? 'Continue with Email' : 'Create & Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {authMode === 'pin' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">PIN Lock Unlock</h2>
                <span className="text-xs text-[#6E6E73] dark:text-[#98989D]">Active PIN: {accountPin.replace(/./g, '•')}</span>
              </div>

              <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-3 text-center tracking-[0.45em] font-mono text-lg font-bold min-h-[46px] flex items-center justify-center">
                {pinInput ? pinInput.replace(/./g, '•') : 'ENTER PIN'}
              </div>

              <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handlePinKey(k)}
                    className="h-12 rounded-xl border border-black/[0.12] dark:border-white/15 bg-[#F2F2F7] dark:bg-white/5 font-semibold text-sm hover:border-[#176B45]"
                  >
                    {k}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-black/[0.08] dark:border-white/10 flex items-center gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="New 4-6 digit PIN"
                  className="flex-1 rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setAccountPin(newPinInput)}
                  className="rounded-xl bg-[#202822] dark:bg-[#34C759] text-white px-3 py-2 text-xs font-medium"
                >
                  Save PIN
                </button>
              </div>
            </div>
          )}

          {authMode === 'biometric' && (
            <div className="space-y-4 text-center">
              <h2 className="text-lg font-bold">Fingerprint &amp; Face Recognition</h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                Authenticate with your device passkey / fingerprint sensor or face recognition to enter ReBot immediately.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleBiometric('Fingerprint')}
                  className="rounded-[18px] border border-[#176B45]/30 bg-[#34C759]/12 dark:bg-[#30D158]/16 text-[#248A3D] dark:text-[#30D158] p-4 flex flex-col items-center gap-2 hover:border-[#176B45] transition"
                >
                  <Fingerprint className="w-8 h-8" />
                  <span className="text-xs font-bold">Unlock with Fingerprint</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleBiometric('Face Recognition')}
                  className="rounded-[18px] border border-[#176B45]/30 bg-[#34C759]/12 dark:bg-[#30D158]/16 text-[#248A3D] dark:text-[#30D158] p-4 flex flex-col items-center gap-2 hover:border-[#176B45] transition"
                >
                  <ScanFace className="w-8 h-8" />
                  <span className="text-xs font-bold">Unlock with Face ID</span>
                </button>
              </div>

              {bioStatus && (
                <p className="text-xs font-medium text-[#248A3D] dark:text-[#30D158]">{bioStatus}</p>
              )}
            </div>
          )}

          {errorMsg && (
            <p className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {errorMsg}
            </p>
          )}
        </section>
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 py-4 text-center text-xs text-[#6E6E73] dark:text-[#98989D]">
        ReBot by Maru Jeeva · Hands-Free Voice, PIN Lock, Biometrics &amp; Smart Kiosk Network
      </footer>
    </div>
  );
};
