import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  GraduationCap,
  Building2,
  Home,
  Briefcase,
  Recycle,
  Store,
  Gift,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { ECOSYSTEM_NODES, EcosystemNode } from '../data/rebotData';

const ICON_MAP: Record<string, React.ReactNode> = {
  citizens: <Users className="w-4 h-4" />,
  schools: <GraduationCap className="w-4 h-4" />,
  colleges: <Building2 className="w-4 h-4" />,
  apartments: <Home className="w-4 h-4" />,
  corporates: <Briefcase className="w-4 h-4" />,
  recyclers: <Recycle className="w-4 h-4" />,
  marketplace: <Store className="w-4 h-4" />,
  rewards: <Gift className="w-4 h-4" />,
};

export const InteractiveEcosystem: React.FC = () => {
  const [selected, setSelected] = useState<EcosystemNode>(ECOSYSTEM_NODES[0]);
  const [filter, setFilter] = useState<'All' | 'Supply' | 'Network' | 'Value'>('All');

  const radius = 165;

  return (
    <div className="space-y-8">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(['All', 'Supply', 'Network', 'Value'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              filter === tab
                ? 'bg-[#22C55E] text-[#050505] font-semibold shadow-[0_0_24px_rgba(34,197,94,0.4)]'
                : 'glass-panel text-[#A1A1AA] hover:text-white'
            }`}
          >
            {tab === 'All' ? 'All 8 Nodes' : `${tab} Layer`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Orbital Interactive Diagram */}
        <div className="lg:col-span-7 flex items-center justify-center">
          <div className="relative w-[340px] h-[340px] sm:w-[430px] sm:h-[430px] flex items-center justify-center">
            {/* Ambient Glow */}
            <div
              className="absolute inset-10 rounded-full blur-3xl opacity-25 pointer-events-none transition-colors duration-500"
              style={{
                background: `radial-gradient(circle, ${selected.accent} 0%, transparent 70%)`,
              }}
            />

            {/* Concentric Rings */}
            <div className="absolute w-[220px] h-[220px] sm:w-[270px] sm:h-[270px] rounded-full border border-white/10" />
            <div className="absolute w-[310px] h-[310px] sm:w-[390px] sm:h-[390px] rounded-full border border-dashed border-white/10" />

            {/* SVG Connecting Spokes */}
            <svg
              viewBox="-220 -220 440 440"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {ECOSYSTEM_NODES.map((node) => {
                const rad = (node.angleDeg * Math.PI) / 180;
                const x = Math.cos(rad) * radius;
                const y = Math.sin(rad) * radius;
                const isSelected = node.id === selected.id;
                const dimmed = filter !== 'All' && node.category !== filter;
                return (
                  <line
                    key={node.id}
                    x1={0}
                    y1={0}
                    x2={x}
                    y2={y}
                    stroke={isSelected ? node.accent : 'rgba(255,255,255,0.12)'}
                    strokeWidth={isSelected ? 2.2 : 1}
                    strokeDasharray={isSelected ? 'none' : '4 4'}
                    opacity={dimmed ? 0.2 : 1}
                  />
                );
              })}
            </svg>

            {/* Center ReBot Core */}
            <motion.div
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full glass-panel-strong flex flex-col items-center justify-center text-center p-3 shadow-[0_0_50px_rgba(14,165,233,0.22)]"
            >
              <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-[#22C55E]">
                <Sparkles className="w-3 h-3" /> Core OS
              </span>
              <span className="text-base sm:text-lg font-bold tracking-tight mt-0.5">ReBot</span>
              <span className="text-[10px] text-[#A1A1AA] mt-0.5">Circular Ledger</span>
            </motion.div>

            {/* 8 Interactive Nodes */}
            {ECOSYSTEM_NODES.map((node) => {
              const rad = (node.angleDeg * Math.PI) / 180;
              const isSelected = node.id === selected.id;
              const dimmed = filter !== 'All' && node.category !== filter;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelected(node)}
                  style={{
                    transform: `translate(${Math.cos(rad) * radius}px, ${Math.sin(rad) * radius}px)`,
                  }}
                  className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 rounded-2xl px-3 py-2 text-left transition-all duration-300 flex items-center gap-2 ${
                    isSelected
                      ? 'bg-white text-[#050505] shadow-[0_12px_32px_rgba(255,255,255,0.22)] scale-105 font-semibold'
                      : 'glass-panel-strong text-white hover:border-white/30'
                  } ${dimmed ? 'opacity-30 scale-95' : 'opacity-100'}`}
                >
                  <span
                    className="w-6 h-6 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: isSelected ? '#050505' : `${node.accent}22`,
                      color: node.accent,
                    }}
                  >
                    {ICON_MAP[node.id]}
                  </span>
                  <span className="text-[11px] sm:text-xs whitespace-nowrap">{node.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Node Detail Card */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider font-semibold"
                  style={{
                    backgroundColor: `${selected.accent}20`,
                    color: selected.accent,
                  }}
                >
                  {selected.category} Layer
                </span>
                <span className="text-xs font-mono text-[#A1A1AA]">Node 0{ECOSYSTEM_NODES.indexOf(selected) + 1} / 08</span>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{selected.name}</h3>
                <p className="text-sm font-medium mt-1" style={{ color: selected.accent }}>
                  {selected.tagline}
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
                {selected.description}
              </p>

              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">Live Telemetry</p>
                  <p className="text-sm font-semibold mt-0.5">{selected.metrics}</p>
                </div>
                <ArrowUpRight className="w-5 h-5" style={{ color: selected.accent }} />
              </div>

              {/* Quick Node Selector Dots */}
              <div className="pt-2 flex flex-wrap gap-1.5">
                {ECOSYSTEM_NODES.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelected(n)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] transition ${
                      n.id === selected.id
                        ? 'bg-white text-[#050505] font-semibold'
                        : 'bg-white/5 text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {n.shortLabel}
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
