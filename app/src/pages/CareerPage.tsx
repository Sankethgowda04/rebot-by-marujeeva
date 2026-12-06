import React from 'react';
import { Briefcase, ArrowUpRight, ExternalLink, Compass } from 'lucide-react';
import { useReBot } from '../context/ReBotContext';

const LIVE_CAREER_PORTALS = [
  {
    title: 'Google Career Certificates',
    tag: 'Data, PM & UX',
    url: 'https://grow.google/certificates/',
  },
  {
    title: 'Forage Virtual Job Simulations',
    tag: 'Consulting & Finance',
    url: 'https://www.theforage.com/',
  },
  {
    title: 'Y Combinator Startup Library',
    tag: 'Founder & Venture Playbooks',
    url: 'https://www.ycombinator.com/library',
  },
  {
    title: 'Kaggle Learn & AI Competitions',
    tag: 'Python & Machine Learning',
    url: 'https://www.kaggle.com/learn',
  },
];

export const CareerPage: React.FC = () => {
  const { careerTracks } = useReBot();

  return (
    <div className="space-y-6">
      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-[#248A3D]" /> Career Hub
        </h1>
        <p className="text-sm text-[#6E6E73] dark:text-[#98989D] mt-1">
          Structured skill tracks, real learning portals, and practical milestones for product, consulting, and technical builders.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {careerTracks.map((track) => (
            <div key={track.id} className="rounded-[18px] border border-black/[0.08] dark:border-white/10 p-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-medium text-[#007AFF] dark:text-[#0A84FF]">{track.domain} · {track.level}</span>
                <h2 className="mt-1 font-semibold text-base">{track.roleTitle}</h2>
                <ul className="mt-3 space-y-1 text-xs text-[#6E6E73] dark:text-[#98989D] list-disc list-inside">
                  {track.focusAreas.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-black/[0.08] dark:border-white/10 text-xs space-y-2.5">
                <div>
                  <p className="font-medium text-[#248A3D] flex items-center gap-1">
                    Next Milestone <ArrowUpRight className="w-3.5 h-3.5" />
                  </p>
                  <p className="mt-1 text-[#6E6E73] dark:text-[#98989D]">{track.nextStep}</p>
                </div>
                <a
                  href={track.resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 text-[#007AFF] dark:text-[#0A84FF] px-3 py-1.5 font-semibold hover:opacity-85 transition"
                >
                  {track.resourceLabel} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[26px] bg-white dark:bg-[#1C1C1E]/85 backdrop-blur-xl border border-black/[0.08] dark:border-white/10 p-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Compass className="w-5 h-5 text-[#007AFF] dark:text-[#0A84FF]" /> Live Skill & Simulation Portals
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LIVE_CAREER_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-[18px] border border-black/[0.08] dark:border-white/10 p-4 hover:border-[#007AFF] transition flex flex-col justify-between gap-2"
            >
              <span className="text-[11px] font-medium text-[#248A3D] dark:text-[#30D158]">{portal.tag}</span>
              <span className="text-sm font-semibold flex items-center justify-between gap-2">
                {portal.title}
                <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#6E6E73]" />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
