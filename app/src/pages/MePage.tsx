import React from 'react';
import { TreePine, StickyNote } from 'lucide-react';
import { useReBot } from '../context/ReBotContext';

export const MePage: React.FC = () => {
  const { user, submissions, personalNotes, setPersonalNotes } = useReBot();
  const approvedItems = submissions
    .filter((s) => s.status === 'APPROVED')
    .reduce((acc, s) => acc + s.estimatedCount, 0);
  const treeStage = approvedItems >= 15 ? 'Flourishing Canopy' : approvedItems >= 5 ? 'Growing Sapling' : 'Sprouting Seed';

  return (
    <div className="space-y-6">
      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <TreePine className="w-6 h-6 text-[#248A3D]" /> Digital Impact Tree
          </h1>
          <p className="text-sm text-[#6E6E73] dark:text-[#98989D]">
            Member: <strong>{user.displayName}</strong> ({user.email} · {user.rebotId})
          </p>
          <div className="mt-4 rounded-[18px] bg-[#34C759]/12 dark:bg-[#30D158]/16 p-5 space-y-1">
            <p className="text-xs font-medium text-[#248A3D] dark:text-[#30D158]">Current Stage</p>
            <p className="text-xl font-bold text-[#248A3D] dark:text-[#30D158]">{treeStage}</p>
            <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">
              Verified recycled items: <strong>{approvedItems}</strong> · Balance: <strong>{user.pointsBalance} pts</strong>
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="font-semibold flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-[#248A3D]" /> Personal Notes
          </h2>
          <p className="text-xs text-[#6E6E73] dark:text-[#98989D]">Keep quick notes from your study sessions or kiosk tests.</p>
          <textarea
            rows={6}
            value={personalNotes}
            onChange={(e) => setPersonalNotes(e.target.value)}
            className="w-full rounded-[18px] border border-black/[0.12] dark:border-white/15 bg-transparent p-3.5 text-sm"
          />
        </div>
      </section>
    </div>
  );
};
