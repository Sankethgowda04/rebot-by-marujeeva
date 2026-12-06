import React, { useState } from 'react';
import { MonitorPlay, PlusCircle, Eye, PauseCircle, PlayCircle, Sparkles } from 'lucide-react';
import { isOwnerAdminEmail, useReBot } from '../context/ReBotContext';
import { Adver360KioskCard } from '../components/Adver360KioskCard';
import { AdCampaign } from '../types/rebot';

export const AdsStudioPage: React.FC = () => {
  const { user, adCampaigns, createAdCampaign, toggleAdCampaignStatus, switchAccountType } = useReBot();

  const [brandName, setBrandName] = useState('');
  const [headline, setHeadline] = useState('');
  const [screenZone, setScreenZone] = useState<AdCampaign['screenZone']>('360° Top Halo');
  const [targetKiosk, setTargetKiosk] = useState('Maru Jeeva Kiosk #01');
  const [budgetPts, setBudgetPts] = useState(100);
  const [feedback, setFeedback] = useState<string | null>(null);

  const canManageAds = user.userType === 'Advertisement' || isOwnerAdminEmail(user.email);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !headline.trim()) return;
    const res = createAdCampaign({
      brandName: brandName.trim(),
      headline: headline.trim(),
      screenZone,
      targetKiosk,
      budgetPts,
    });
    setFeedback(res.message);
    if (res.ok) {
      setBrandName('');
      setHeadline('');
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#007AFF]/12 dark:bg-[#0A84FF]/16 px-3 py-1 text-xs font-semibold text-[#007AFF] dark:text-[#0A84FF]">
              <MonitorPlay className="w-3.5 h-3.5" /> 360° Kiosk Display Network
            </span>
            <h1 className="mt-2 text-2xl font-semibold">Advertisement Studio</h1>
            <p className="text-sm text-[#6E6E73] dark:text-[#98989D] mt-1">
              Publish digital campaigns across Maru Jeeva 360° kiosk displays and track live screen impressions.
            </p>
          </div>
          {!canManageAds && (
            <button
              type="button"
              onClick={() => switchAccountType('Advertisement')}
              className="rounded-xl bg-[#007AFF] text-white px-4 py-2 text-xs font-semibold"
            >
              Switch to Advertisement Account
            </button>
          )}
        </div>

        <div className="mt-5"><Adver360KioskCard compact /></div>

        <form onSubmit={handlePublish} className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 rounded-[18px] bg-[#F2F2F7] dark:bg-white/5 p-4">
          <div>
            <label className="block text-xs font-medium mb-1">Sponsor / Brand Name</label>
            <input
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g. GreenSip Eco Café"
              required
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">360° Display Screen Zone</label>
            <select
              value={screenZone}
              onChange={(e) => setScreenZone(e.target.value as AdCampaign['screenZone'])}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3.5 py-2 text-xs"
            >
              <option value="360° Top Halo">360° Top Halo</option>
              <option value="Front Interactive Panel">Front Interactive Panel</option>
              <option value="Side Portrait Display">Side Portrait Display</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Campaign Headline / Offer Copy</label>
            <input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Recycle 5 bottles today and get ₹25 off cold-pressed juices"
              required
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Target Kiosk Location</label>
            <select
              value={targetKiosk}
              onChange={(e) => setTargetKiosk(e.target.value)}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3.5 py-2 text-xs"
            >
              <option value="Maru Jeeva Kiosk #01">Maru Jeeva Kiosk #01 (North Gate)</option>
              <option value="Maru Jeeva Kiosk #02">Maru Jeeva Kiosk #02 (Central Courtyard)</option>
              <option value="All Active Kiosks">All Active Kiosks</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Ad Budget (ReBot Points)</label>
            <input
              type="number"
              min={20}
              max={2500}
              value={budgetPts}
              onChange={(e) => setBudgetPts(Number(e.target.value))}
              className="w-full rounded-xl border border-black/[0.12] dark:border-white/15 bg-white dark:bg-[#000000] px-3.5 py-2 text-xs"
            />
          </div>
          <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#34C759] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Launch 360° Campaign
            </button>
            {feedback && <span className="text-xs font-medium text-[#248A3D] dark:text-[#30D158]">{feedback}</span>}
          </div>
        </form>
      </section>

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6 space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF]" /> Active &amp; Scheduled Kiosk Campaigns
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adCampaigns.map((ad) => (
            <div key={ad.id} className="rounded-[18px] border border-black/[0.08] dark:border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#007AFF] dark:text-[#0A84FF]">{ad.screenZone}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    ad.status === 'ACTIVE'
                      ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]'
                      : 'bg-amber-500/15 text-amber-600'
                  }`}
                >
                  {ad.status}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-base">{ad.brandName}</h3>
                <p className="text-xs text-[#6E6E73] dark:text-[#98989D] mt-1">{ad.headline}</p>
              </div>
              <div className="pt-2 border-t border-black/[0.07] dark:border-white/10 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[#6E6E73] dark:text-[#98989D]">
                  <Eye className="w-3.5 h-3.5" /> {ad.impressions.toLocaleString()} views · {ad.targetKiosk}
                </span>
                {canManageAds && (
                  <button
                    type="button"
                    onClick={() => toggleAdCampaignStatus(ad.id)}
                    className="inline-flex items-center gap-1 font-semibold text-[#007AFF] dark:text-[#0A84FF]"
                  >
                    {ad.status === 'ACTIVE' ? (
                      <>
                        <PauseCircle className="w-3.5 h-3.5" /> Pause
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-3.5 h-3.5" /> Resume
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
