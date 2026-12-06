import React, { useState } from 'react';
import { MonitorPlay, Radio, Wind, Users, Recycle } from 'lucide-react';
import { useReBot } from '../context/ReBotContext';

const KIOSK_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 540">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0B1220"/>
          <stop offset="100%" stop-color="#1E293B"/>
        </linearGradient>
        <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#34C759"/>
          <stop offset="100%" stop-color="#38BDF8"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="540" fill="url(#bg)"/>
      <rect x="360" y="34" width="480" height="472" rx="34" fill="#111827" stroke="#334155" stroke-width="3"/>
      <rect x="392" y="62" width="416" height="68" rx="18" fill="#1E293B"/>
      <text x="600" y="106" text-anchor="middle" fill="#F8FAFC" font-family="system-ui,sans-serif" font-size="34" font-weight="800" letter-spacing="2">ADVER-360</text>
      <rect x="392" y="148" width="416" height="215" rx="18" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
      <text x="600" y="232" text-anchor="middle" fill="#38BDF8" font-family="system-ui,sans-serif" font-size="22" font-weight="700">MARU JEEVA SMART KIOSK</text>
      <text x="600" y="268" text-anchor="middle" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="16">Place adver-360-kiosk.jpg in app/public/ for your photo</text>
      <rect x="470" y="294" width="260" height="38" rx="19" fill="url(#accent)"/>
      <text x="600" y="319" text-anchor="middle" fill="#052E16" font-family="system-ui,sans-serif" font-size="15" font-weight="800">SCAN QR · EARN REBOT PTS</text>
      <text x="600" y="425" text-anchor="middle" fill="#94A3B8" font-family="system-ui,sans-serif" font-size="15" font-weight="600">Waste · Air Quality · Pedestrian Count</text>
      <text x="600" y="462" text-anchor="middle" fill="#34C759" font-family="system-ui,sans-serif" font-size="14">Powered by Maru Jeeva AI Analytics</text>
    </svg>`
  );

export const Adver360KioskCard: React.FC<{
  compact?: boolean;
}> = ({ compact = false }) => {
  const { adCampaigns, binFleet } = useReBot();
  const [imgSrc, setImgSrc] = useState('/adver-360-kiosk.jpg');

  const activeAds = adCampaigns.filter((a) => a.status === 'ACTIVE');
  const featuredAd = activeAds[0];
  const primaryBin = binFleet[0];

  return (
    <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#007AFF] dark:text-[#0A84FF]">
            ADVER-360 · Maru Jeeva AI Analytics
          </span>
          <h2 className="text-lg font-bold mt-0.5">Smart Recycling &amp; 360° Ad Kiosk</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#6E6E73] dark:text-[#98989D]">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F2F7] dark:bg-white/10 px-2.5 py-1">
            <Recycle className="w-3 h-3 text-[#34C759]" /> Waste
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F2F7] dark:bg-white/10 px-2.5 py-1">
            <Wind className="w-3 h-3 text-[#007AFF]" /> Air Quality: Good
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F2F7] dark:bg-white/10 px-2.5 py-1">
            <Users className="w-3 h-3 text-[#34C759]" /> Pedestrian Count
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-[20px] border border-black/[0.08] dark:border-white/10 bg-[#05070B] relative">
        <img
          src={imgSrc}
          onError={() => {
            if (imgSrc !== KIOSK_FALLBACK_SVG) setImgSrc(KIOSK_FALLBACK_SVG);
          }}
          alt="ADVER-360 Maru Jeeva Smart Recycling and Digital Advertising Kiosk"
          className={`w-full ${compact ? 'max-h-[260px]' : 'max-h-[340px]'} object-cover object-center`}
        />
        {primaryBin && (
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-black/70 backdrop-blur-md border border-white/15 px-3.5 py-2 text-[11px] text-white">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Radio className="w-3.5 h-3.5 text-[#30D158]" />
              {primaryBin.name} ({primaryBin.qrCodeValue}) · {primaryBin.status}
            </span>
            <span className="text-white/80">
              PET Bin: <strong>{primaryBin.petFillPct}%</strong> · Cans: <strong>{primaryBin.canFillPct}%</strong>
            </span>
          </div>
        )}
      </div>

      {featuredAd && (
        <div className="rounded-[18px] bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 border border-[#007AFF]/20 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <MonitorPlay className="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
            <div>
              <span className="font-semibold text-[#007AFF] dark:text-[#0A84FF]">
                Live {featuredAd.screenZone} Sponsor · {featuredAd.brandName}:
              </span>{' '}
              <span>{featuredAd.headline}</span>
            </div>
          </div>
          <span className="text-[11px] font-mono text-[#6E6E73] dark:text-[#98989D]">
            {featuredAd.impressions.toLocaleString()} views
          </span>
        </div>
      )}
    </section>
  );
};
