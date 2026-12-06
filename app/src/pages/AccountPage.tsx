import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { UserCheck, RotateCcw, Sun, Moon, Shield, Lock, LogOut } from 'lucide-react';
import { ACCOUNT_TIER_CONFIGS, isOwnerAdminEmail, useReBot } from '../context/ReBotContext';
import { UserType } from '../types/rebot';

export const AccountPage: React.FC = () => {
  const {
    user,
    accountTier,
    updateProfile,
    resetDemoAccount,
    signOutAccount,
    darkMode,
    setDarkMode,
    submissions,
    transactions,
    redemptions,
  } = useReBot();

  const [displayName, setDisplayName] = useState(user.displayName);
  const [userType, setUserType] = useState<UserType>(user.userType);
  const [organisation, setOrganisation] = useState(user.organisation ?? '');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(user.displayName);
    setUserType(user.userType);
    setOrganisation(user.organisation ?? '');
  }, [user]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ displayName, userType, organisation });
    setSavedMsg('Account profile saved (Email ID remains permanently fixed).');
  };

  const activePreviewConfig = ACCOUNT_TIER_CONFIGS[userType] ?? accountTier;

  return (
    <div className="space-y-6">
      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3 py-1 text-xs font-medium text-[#248A3D] dark:text-[#30D158]">
              <Shield className="w-3.5 h-3.5" /> {user.email} · {user.rebotId} · {accountTier.label}
            </span>
            <h1 className="mt-2 text-2xl font-semibold">My Account & Preferences</h1>
            <p className="text-sm text-[#6E6E73] dark:text-[#98989D]">
              Manage your account type, tailored features, theme mode, identifiers, and activity summary.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode(false)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium border transition ${
                !darkMode
                  ? 'bg-[#34C759] text-white border-[#176B45]'
                  : 'border-black/[0.12] dark:border-white/15 text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light Mode
            </button>
            <button
              type="button"
              onClick={() => setDarkMode(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium border transition ${
                darkMode
                  ? 'bg-[#34C759] text-white border-[#176B45]'
                  : 'border-black/[0.12] dark:border-white/15 text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark Mode
            </button>
            <button
              type="button"
              onClick={signOutAccount}
              className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.12] dark:border-white/15 px-3.5 py-2 text-xs font-medium text-[#6E6E73] dark:text-[#98989D] hover:text-red-600"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4">
            <span className="block text-xs text-[#6E6E73] dark:text-[#98989D]">Current Balance</span>
            <span className="text-xl font-bold text-[#248A3D]">{user.pointsBalance} pts</span>
          </div>
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4">
            <span className="block text-xs text-[#6E6E73] dark:text-[#98989D]">Total Earned</span>
            <span className="text-xl font-bold">{user.totalEarned} pts</span>
          </div>
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4">
            <span className="block text-xs text-[#6E6E73] dark:text-[#98989D]">Total Transferred</span>
            <span className="text-xl font-bold">{user.totalTransferred} pts</span>
          </div>
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4">
            <span className="block text-xs text-[#6E6E73] dark:text-[#98989D]">Total Redeemed</span>
            <span className="text-xl font-bold">{user.totalRedeemed} pts</span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSave}
          className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 space-y-4"
        >
          <h2 className="font-semibold text-base flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#248A3D]" /> Profile & Account Type
          </h2>

          <div>
            <label className="flex items-center justify-between text-xs font-medium mb-1">
              <span>Email ID (Fixed / Locked)</span>
              <span className="inline-flex items-center gap-1 text-[#6E6E73] dark:text-[#98989D]">
                <Lock className="w-3 h-3" /> Cannot be changed
              </span>
            </label>
            <input
              type="email"
              value={user.email}
              readOnly
              disabled
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-[#F2F2F7] dark:bg-white/5 px-3.5 py-2 text-sm font-mono opacity-80 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Display Name</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Account Type</label>
              <select
                value={userType}
                onChange={(e) => setUserType(e.target.value as UserType)}
                className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 px-3 py-2 text-sm bg-white dark:bg-[#000000]"
              >
                {isOwnerAdminEmail(user.email) && <option value="Admin">Admin (Owner Only)</option>}
                <option value="Normal">Normal</option>
                <option value="Advertisement">Advertisement</option>
                <option value="Bin Management">Bin Management</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Access Role (Locked)</label>
              <div className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-[#F2F2F7] dark:bg-white/5 px-3 py-2 text-xs font-semibold flex items-center justify-between">
                <span>
                  {isOwnerAdminEmail(user.email) && user.role === 'admin'
                    ? 'Owner Admin · Sanketh Gowda R'
                    : 'Member User · Standard Access'}
                </span>
                <Lock className="w-3.5 h-3.5 text-[#6E6E73]" />
              </div>
            </div>
          </div>

          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-3.5 space-y-1.5 text-xs">
            <p className="font-semibold text-[#248A3D] dark:text-[#30D158]">
              {activePreviewConfig.label} Features ({activePreviewConfig.perItemMultiplier}x recycle rate · max {activePreviewConfig.maxSingleTransferPts} pts/transfer)
            </p>
            <ul className="space-y-1 text-[#6E6E73] dark:text-[#98989D] list-disc list-inside">
              {activePreviewConfig.perks.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Campus / Organisation</label>
            <input
              value={organisation}
              onChange={(e) => setOrganisation(e.target.value)}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-transparent px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="submit"
              className="rounded-[18px] bg-[#34C759] px-4 py-2.5 text-xs font-medium text-white"
            >
              Save Profile
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoAccount();
                setSavedMsg('Account reset to default state.');
              }}
              className="inline-flex items-center gap-1 rounded-[18px] border border-black/[0.12] dark:border-white/15 px-3.5 py-2.5 text-xs text-[#6E6E73] dark:text-[#98989D]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Account
            </button>
          </div>

          {savedMsg && <p className="text-xs font-medium text-[#248A3D]">{savedMsg}</p>}
        </form>

        <div className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 space-y-4">
          <h2 className="font-semibold text-base">Account Identifiers & Activity</h2>
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4 flex items-center justify-between gap-4">
            <div className="space-y-1.5 text-xs">
              <div>
                <span className="text-[#6E6E73] dark:text-[#98989D]">Fixed Email:</span>{' '}
                <strong className="font-mono">{user.email}</strong>
              </div>
              <div>
                <span className="text-[#6E6E73] dark:text-[#98989D]">ReBot ID:</span>{' '}
                <strong className="font-mono">{user.rebotId}</strong>
              </div>
              <div>
                <span className="text-[#6E6E73] dark:text-[#98989D]">Receive QR Token:</span>{' '}
                <strong className="font-mono">{user.qrToken}</strong>
              </div>
              <div>
                <span className="text-[#6E6E73] dark:text-[#98989D]">Referral Code:</span>{' '}
                <strong className="font-mono">{user.referralCode}</strong>
              </div>
            </div>
            <div className="bg-white p-2.5 rounded-[18px] border border-black/[0.08] shrink-0">
              <QRCodeSVG value={user.qrToken} size={84} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-3">
              <span className="block text-[#6E6E73] dark:text-[#98989D]">Drop-Offs</span>
              <span className="text-base font-bold">{submissions.length}</span>
            </div>
            <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-3">
              <span className="block text-[#6E6E73] dark:text-[#98989D]">Ledger Entries</span>
              <span className="text-base font-bold">{transactions.length}</span>
            </div>
            <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-3">
              <span className="block text-[#6E6E73] dark:text-[#98989D]">Vouchers</span>
              <span className="text-base font-bold">{redemptions.length}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
