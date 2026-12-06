import React, { useMemo, useRef, useState } from 'react';
import {
  Database,
  Download,
  Upload,
  HardDrive,
  Users,
  Trash2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useReBot } from '../context/ReBotContext';
import { isSqlDatabaseConfigured, upsertUserToSqlDatabase } from '../lib/sqlDatabase';

export const UserStorageVaultModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const ctx = useReBot() as any;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const storageStats = useMemo(() => {
    let totalBytes = 0;
    let keyCount = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.startsWith('rebot_') || k.startsWith('marujeeva_')) {
          const val = localStorage.getItem(k) || '';
          totalBytes += new Blob([k + val]).size;
          keyCount += 1;
        }
      }
    } catch {
      // Ignore storage access restrictions
    }

    const accounts = ctx.accountsByEmail ? Object.values(ctx.accountsByEmail) : [];
    const totalPointsAllUsers = accounts.reduce(
      (sum: number, acc: any) => sum + Number(acc?.user?.pointsBalance ?? 0),
      0
    );

    return {
      keyCount,
      kbUsed: (totalBytes / 1024).toFixed(1),
      quotaMb: 5,
      userCount: accounts.length,
      totalPointsAllUsers,
      accounts,
    };
  }, [ctx, open, statusMsg]);

  if (!open) return null;

  const handleExportVault = () => {
    const snapshot: Record<string, any> = {
      exportedAt: new Date().toISOString(),
      app: 'ReBot by Maru Jeeva',
      activeEmail: ctx.user?.email ?? null,
      accountsByEmail: ctx.accountsByEmail ?? {},
      personalNotes: ctx.personalNotes ?? '',
      completedBookIds: ctx.completedBookIds ?? [],
      customEbooks: ctx.ebooks ?? [],
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rebot-users-data-vault-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Exported full all-users data backup (.json).');
  };

  const handleImportVault = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.accountsByEmail && typeof parsed.accountsByEmail === 'object') {
        localStorage.setItem('rebot_v12_accounts_by_email', JSON.stringify(parsed.accountsByEmail));
      }
      if (typeof parsed.personalNotes === 'string') {
        localStorage.setItem('rebot_v12_personal_notes', parsed.personalNotes);
      }
      if (Array.isArray(parsed.completedBookIds)) {
        localStorage.setItem('rebot_v12_read_books', JSON.stringify(parsed.completedBookIds));
      }
      if (Array.isArray(parsed.customEbooks)) {
        localStorage.setItem('rebot_v12_ebooks', JSON.stringify(parsed.customEbooks));
      }
      setStatusMsg('Imported user data vault successfully. Reloading to apply all user records...');
      window.setTimeout(() => window.location.reload(), 700);
    } catch {
      setStatusMsg('Could not read backup file. Please select a valid ReBot JSON vault.');
    }
    e.target.value = '';
  };

  const handleSyncAllUsersToSql = async () => {
    if (!isSqlDatabaseConfigured) {
      setStatusMsg('Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env after running database/rebot_schema.sql.');
      return;
    }
    const list: any[] = storageStats.accounts;
    let synced = 0;
    for (const acc of list) {
      if (!acc?.user?.email) continue;
      const r = await upsertUserToSqlDatabase({
        email: acc.user.email,
        display_name: acc.user.displayName || acc.user.email,
        user_type: acc.user.userType || 'Student',
        role: acc.user.role || 'user',
        qr_token: acc.user.qrToken || `RBT_${Date.now()}`,
        referral_code: acc.user.referralCode || 'REBOT100',
        points_balance: Number(acc.user.pointsBalance ?? 0),
        total_bottles_recycled: Number(acc.user.totalBottlesRecycled ?? 0),
        personal_notes: ctx.personalNotes ?? '',
      });
      if (r.ok) synced += 1;
    }
    setStatusMsg(`Synced ${synced}/${list.length} user records to PostgreSQL SQL database.`);
  };

  const handleClearCacheBackup = () => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('rebot_v12_')) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      setStatusMsg('Cleared local ReBot storage keys. Reloading fresh vault...');
      window.setTimeout(() => window.location.reload(), 600);
    } catch {
      setStatusMsg('Unable to clear storage.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-gradient-to-b from-[#08151D] via-[#0B1E28] to-[#071117] text-white border border-cyan-300/30 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-cyan-400/15 border border-cyan-300/35 flex items-center justify-center text-cyan-200">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-wider text-cyan-100">ALL-USERS DATA STORAGE VAULT</h2>
              <p className="text-[11px] text-cyan-200/65 font-mono">
                {storageStats.kbUsed} KB used · {storageStats.userCount} saved user profiles
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-3 py-1.5 text-xs bg-white/10 hover:bg-white/20 text-slate-200"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs font-mono">
          <div className="rounded-2xl bg-white/5 border border-cyan-300/15 p-3">
            <div className="text-slate-400 text-[10px]">STORED USERS</div>
            <div className="text-base font-bold text-cyan-200 mt-0.5 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> {storageStats.userCount}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-cyan-300/15 p-3">
            <div className="text-slate-400 text-[10px]">VAULT SIZE</div>
            <div className="text-base font-bold text-emerald-300 mt-0.5 flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5" /> {storageStats.kbUsed} KB
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-cyan-300/15 p-3">
            <div className="text-slate-400 text-[10px]">TOTAL PTS</div>
            <div className="text-base font-bold text-cyan-200 mt-0.5">{storageStats.totalPointsAllUsers}</div>
          </div>
        </div>

        <div className="rounded-2xl bg-black/40 border border-white/10 p-3 space-y-2 max-h-40 overflow-y-auto text-xs">
          <div className="text-[10px] font-mono uppercase text-cyan-300/80 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Saved User Records
          </div>
          {storageStats.accounts.length === 0 ? (
            <p className="text-slate-400 text-[11px]">Active session data is saved automatically on every change.</p>
          ) : (
            storageStats.accounts.map((acc: any, idx: number) => (
              <div
                key={acc?.user?.email || idx}
                className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">
                    {acc?.user?.displayName || acc?.user?.email || `User ${idx + 1}`}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {acc?.user?.email || 'Local Profile'} · {acc?.user?.userType || 'Student'}
                  </div>
                </div>
                <div className="text-right font-mono text-[11px] text-emerald-300 shrink-0">
                  {Number(acc?.user?.pointsBalance ?? 0)} pts
                </div>
              </div>
            ))
          )}
        </div>

        {statusMsg && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportVault}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-3.5 py-2.5 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Export All Users (.JSON)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-white"
          >
            <Upload className="w-4 h-4" /> Restore Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportVault}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleSyncAllUsersToSql}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 px-3.5 py-2.5 text-xs font-semibold text-white"
          >
            <Database className="w-4 h-4" /> {isSqlDatabaseConfigured ? 'Sync to SQL' : 'SQL Setup'}
          </button>

          <button
            type="button"
            onClick={handleClearCacheBackup}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 px-3 py-2.5 text-xs font-semibold text-rose-200"
            title="Reset local vault keys"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
