import React from 'react';
import { Shield, Check, X, Users, Lock, Award } from 'lucide-react';
import { isOwnerAdminEmail, useReBot } from '../context/ReBotContext';

export const AdminPage: React.FC = () => {
  const { user, allSubmissions, allUsers, adminVerifySubmission } = useReBot();

  if (user.role !== 'admin' || !isOwnerAdminEmail(user.email)) {
    return (
      <div className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 space-y-2">
        <p className="text-sm font-semibold flex items-center gap-2 text-[#FF3B30]">
          <Lock className="w-4 h-4" /> Owner Administrator Access Only
        </p>
        <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
          Admin privileges are permanently restricted to Sanketh Gowda R. All other accounts operate with standard member permissions.
        </p>
      </div>
    );
  }

  const pendingCount = allSubmissions.filter((s) => s.status === 'PENDING_VERIFICATION').length;
  const totalNetworkPoints = allUsers.reduce((acc, u) => acc + u.pointsBalance, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3 py-1 text-xs font-semibold text-[#248A3D] dark:text-[#30D158]">
              <Shield className="w-3.5 h-3.5" /> Exclusive Owner Admin · {user.displayName} ({user.email})
            </span>
            <h1 className="mt-2 text-2xl font-semibold">Owner Admin Verification &amp; Network Console</h1>
            <p className="mt-1 text-sm text-[#6E6E73] dark:text-[#98989D]">
              Only your owner account has admin access. Approve member kiosk drop-offs and audit all registered users below.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4">
            <span className="block text-xs text-[#6E6E73] dark:text-[#98989D]">Registered Users</span>
            <span className="text-xl font-bold">{allUsers.length}</span>
          </div>
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4">
            <span className="block text-xs text-[#6E6E73] dark:text-[#98989D]">Pending Approvals</span>
            <span className="text-xl font-bold text-[#007AFF] dark:text-[#0A84FF]">{pendingCount}</span>
          </div>
          <div className="rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4">
            <span className="block text-xs text-[#6E6E73] dark:text-[#98989D]">Total Network Points</span>
            <span className="text-xl font-bold text-[#248A3D] dark:text-[#30D158]">{totalNetworkPoints} pts</span>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-base font-semibold">All-Users Kiosk Drop-Off Queue</h2>
          <div className="mt-3 divide-y divide-[#202822]/10 dark:divide-white/10">
            {allSubmissions.map((sub) => (
              <div key={sub.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">
                    {sub.userName} · {sub.estimatedCount} × {sub.materialType}
                  </p>
                  <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
                    {sub.machineName} · {sub.awardedPoints} pts · Status: {sub.status}
                  </p>
                </div>
                {sub.status === 'PENDING_VERIFICATION' ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => adminVerifySubmission(sub.id, true)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#34C759] px-3.5 py-2 text-xs font-medium text-white"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve &amp; Credit
                    </button>
                    <button
                      type="button"
                      onClick={() => adminVerifySubmission(sub.id, false)}
                      className="inline-flex items-center gap-1 rounded-xl border border-black/[0.12] dark:border-white/15 px-3.5 py-2 text-xs font-medium"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-[#6E6E73] dark:text-[#98989D]">{sub.status}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Users className="w-5 h-5 text-[#007AFF] dark:text-[#0A84FF]" /> Registered Network Directory (Role Enforcement)
        </h2>
        <div className="mt-4 divide-y divide-black/[0.07] dark:divide-white/10">
          {allUsers.map((member) => {
            const isOwner = isOwnerAdminEmail(member.email) && member.role === 'admin';
            return (
              <div key={member.uid} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-sm">{member.displayName}</p>
                  <p className="text-[#6E6E73] dark:text-[#98989D] font-mono">
                    {member.email} · {member.rebotId} · {member.userType}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#248A3D] dark:text-[#30D158]">
                    <Award className="w-3.5 h-3.5" /> {member.pointsBalance} pts
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 font-semibold ${
                      isOwner
                        ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                        : 'bg-[#F2F2F7] dark:bg-white/10 text-[#6E6E73] dark:text-[#98989D]'
                    }`}
                  >
                    {isOwner ? 'OWNER ADMIN' : 'USER'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
