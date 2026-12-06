import React, { useState } from 'react';
import { Gift, Ticket } from 'lucide-react';
import { useReBot } from '../context/ReBotContext';

export const RewardsPage: React.FC = () => {
  const { rewards, redemptions, user, redeemReward } = useReBot();
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleRedeem = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    const res = await redeemReward(id);
    setNotice(res.code ? `${res.message} Voucher Code: ${res.code}` : res.message);
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-2xl font-semibold">Rewards Store</h1>
            <p className="text-sm text-[#6E6E73] dark:text-[#98989D]">Redeem verified ReBot points for eco gear and partner perks.</p>
          </div>
          <div className="rounded-[18px] bg-[#34C759]/12 dark:bg-[#30D158]/16 px-4 py-2 text-sm font-semibold text-[#248A3D] dark:text-[#30D158]">
            Balance: {user.pointsBalance} pts
          </div>
        </div>

        {notice && (
          <div className="mt-4 rounded-[18px] bg-[#34C759]/12 dark:bg-[#30D158]/16 px-4 py-3 text-xs font-medium text-[#248A3D] dark:text-[#30D158]">
            {notice}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {rewards.filter((r) => r.active).map((item) => (
            <div key={item.id} className="rounded-[18px] border border-black/[0.08] dark:border-white/10 p-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-medium text-[#007AFF] dark:text-[#0A84FF]">{item.category}</span>
                <h2 className="mt-1 font-semibold">{item.title}</h2>
                <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#98989D]">{item.description}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-black/[0.08] dark:border-white/10 flex items-center justify-between">
                <div>
                  <span className="block text-sm font-bold text-[#248A3D]">{item.pointsCost} pts</span>
                  <span className="text-[11px] text-[#6E6E73] dark:text-[#98989D]">{item.stock} left</span>
                </div>
                <button
                  type="button"
                  disabled={busyId === item.id || item.stock <= 0 || user.pointsBalance < item.pointsCost}
                  onClick={() => handleRedeem(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#34C759] disabled:opacity-40 px-3.5 py-2 text-xs font-medium text-white"
                >
                  <Gift className="w-3.5 h-3.5" /> {busyId === item.id ? 'Redeeming...' : 'Redeem'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Ticket className="w-4 h-4 text-[#248A3D]" /> Redeemed Vouchers
        </h2>
        {redemptions.length === 0 ? (
          <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">No rewards redeemed yet.</p>
        ) : (
          <div className="divide-y divide-[#202822]/10 dark:divide-white/10">
            {redemptions.map((r) => (
              <div key={r.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{r.rewardTitle}</p>
                  <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">{new Date(r.redeemedAt).toLocaleString()}</p>
                </div>
                <code className="rounded-lg bg-[#34C759]/12 dark:bg-[#30D158]/16 px-3 py-1 text-xs font-bold text-[#248A3D] dark:text-[#30D158]">
                  {r.redemptionCode}
                </code>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
