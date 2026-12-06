import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Coins,
  Cpu,
  Globe2,
  Layers,
  Leaf,
  Menu,
  Moon,
  QrCode,
  Recycle,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import {
  AUDIENCE_SEGMENTS,
  ECOSYSTEM_NODES,
  ROADMAP_PHASES,
} from './data/rebotData';
import { InteractiveEcosystem } from './components/InteractiveEcosystem';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appModalOpen, setAppModalOpen] = useState(false);

  // Interactive Rewards Simulator state
  const [petCount, setPetCount] = useState(12);
  const [aluCount, setAluCount] = useState(6);
  const [paperKg, setPaperKg] = useState(2);

  const totalPoints = petCount * 15 + aluCount * 25 + paperKg * 40;
  const co2SavedKg = (petCount * 0.082 + aluCount * 0.14 + paperKg * 0.9).toFixed(2);
  const rupeeValue = Math.round(totalPoints * 0.25);

  const heroRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);

  const navLinks = [
    { href: '#problem', label: 'Problem' },
    { href: '#rebot', label: 'Platform' },
    { href: '#ecosystem', label: 'Ecosystem' },
    { href: '#impact', label: 'Impact' },
    { href: '#rewards', label: 'Rewards' },
    { href: '#ai', label: 'AI' },
    { href: '#roadmap', label: 'Roadmap' },
    { href: '#vision', label: 'Vision' },
  ];

  return (
    <div
      className={
        darkMode
          ? 'min-h-screen bg-[#050505] text-white selection:bg-[#22C55E]/30'
          : 'light-mode min-h-screen bg-[#F5F5F7] text-[#050505] selection:bg-[#22C55E]/30'
      }
    >
      {/* Floating Apple-style Frosted Header */}
      <header className="sticky top-0 z-50 glass-panel-strong border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#hero" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#22C55E] to-[#0EA5E9] flex items-center justify-center text-[#050505] shadow-[0_0_24px_rgba(34,197,94,0.4)]">
              <Recycle className="w-5 h-5 stroke-[2.3]" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-base">ReBot</span>
              <span className="ml-1.5 text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/10 text-[#22C55E]">
                2.0
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-[#A1A1AA]">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-full glass-panel flex items-center justify-center text-[#A1A1AA] hover:text-white transition"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#22C55E]" /> : <Moon className="w-4 h-4" />}
            </button>
            <a
              href="#ecosystem"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white text-[#050505] hover:bg-white/90 px-4 py-2 text-xs font-semibold transition"
            >
              Explore Platform <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden w-9 h-9 rounded-full glass-panel flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden px-6 py-4 border-t border-white/10 flex flex-wrap gap-3 text-xs">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-1.5 rounded-full glass-panel text-[#A1A1AA] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* 1. HERO SECTION */}
      <section
        id="hero"
        ref={heroRef}
        className="relative overflow-hidden hero-radial grid-hairline pt-20 pb-28 sm:pt-28 sm:pb-36"
      >
        <motion.div
          style={{ scale: heroScale, opacity: heroOpacity }}
          className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full glass-panel px-4 py-1.5 text-xs font-medium text-[#A1A1AA]"
          >
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            <span>Circular Economy Operating System · ReBot 2.0</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08 }}
            className="text-5xl sm:text-7xl lg:text-[84px] font-bold tracking-tight leading-[1.02]"
          >
            Turn Waste
            <span className="block bg-gradient-to-r from-[#22C55E] via-emerald-300 to-[#0EA5E9] bg-clip-text text-transparent">
              Into Value.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16 }}
            className="max-w-2xl mx-auto text-base sm:text-xl text-[#A1A1AA] leading-relaxed font-normal"
          >
            ReBot connects citizens, campuses, enterprises, recyclers, and governments on a single
            intelligent platform—transforming discarded materials into verified environmental and
            economic value.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.24 }}
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            <a
              href="#ecosystem"
              className="rounded-full bg-[#22C55E] hover:bg-[#1eb054] text-[#050505] px-7 py-3.5 text-sm font-semibold shadow-[0_0_40px_rgba(34,197,94,0.38)] transition inline-flex items-center gap-2"
            >
              Explore the Ecosystem <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#rewards"
              className="rounded-full glass-panel hover:border-white/25 px-7 py-3.5 text-sm font-semibold transition inline-flex items-center gap-2"
            >
              Simulate Rewards <Coins className="w-4 h-4 text-[#0EA5E9]" />
            </a>
          </motion.div>

          {/* Hero Live Telemetry Preview Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.34 }}
            className="mt-14 max-w-4xl mx-auto glass-panel rounded-3xl p-5 sm:p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left"
          >
            <div>
              <p className="text-[11px] font-mono uppercase text-[#A1A1AA]">Verification Speed</p>
              <p className="text-2xl font-bold mt-1 text-[#22C55E]">&lt; 120 ms</p>
              <p className="text-xs text-[#A1A1AA]">Edge AI Polymer Vision</p>
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase text-[#A1A1AA]">Material Purity</p>
              <p className="text-2xl font-bold mt-1 text-white">98.4%</p>
              <p className="text-xs text-[#A1A1AA]">Source-Sorted Feedstock</p>
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase text-[#A1A1AA]">Ecosystem Nodes</p>
              <p className="text-2xl font-bold mt-1 text-[#0EA5E9]">8 Connected</p>
              <p className="text-xs text-[#A1A1AA]">Citizens to Marketplace</p>
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase text-[#A1A1AA]">Traceability</p>
              <p className="text-2xl font-bold mt-1 text-white">100% Digital</p>
              <p className="text-xs text-[#A1A1AA]">Audit-Ready EPR Ledger</p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. THE PROBLEM */}
      <section id="problem" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="max-w-3xl space-y-4"
          >
            <p className="text-xs font-mono uppercase tracking-widest text-[#0EA5E9]">
              01 · The Problem
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold leading-tight">
              Billions of tons of valuable resources are treated like trash every year.
            </h2>
            <p className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed">
              Recycling fails not because materials lack value—but because citizens have zero
              real-time incentive, collection is fragmented, and recyclers receive contaminated
              streams with no digital traceability.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4 border border-white/15"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#0EA5E9]">
                  ADVER-360 · Maru Jeeva AI Analytics Hardware
                </span>
                <h3 className="text-xl sm:text-2xl font-bold mt-1">
                  360° Digital Advertising &amp; Smart Reverse-Vending Kiosk
                </h3>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-mono text-[#A1A1AA]">
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">Waste</span>
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">Air Quality</span>
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">Pedestrian Count</span>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#05070B]">
              <img
                src="/adver-360-kiosk.jpg"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                alt="ADVER-360 Maru Jeeva Smart Kiosk"
                className="w-full max-h-[420px] object-cover object-center"
              />
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                stat: '91%',
                title: 'Unrecovered Plastic Value',
                desc: 'Most recyclable polymers leak into landfills and waterways because source separation is unrewarded and invisible.',
                accent: '#22C55E',
              },
              {
                stat: '$120B+',
                title: 'Lost Circular Material Economy',
                desc: 'High-grade PET, aluminum, and fiber lose their industrial value the moment they mix with wet municipal waste.',
                accent: '#0EA5E9',
              },
              {
                stat: '0%',
                title: 'End-to-End Provenance',
                desc: 'Brands and governments struggle to verify real recovery metrics without serialized, tamper-proof telemetry.',
                accent: '#22C55E',
              },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.08 }}
                className="glass-panel rounded-3xl p-7 space-y-4"
              >
                <span
                  className="text-4xl sm:text-5xl font-bold tracking-tight block"
                  style={{ color: card.accent }}
                >
                  {card.stat}
                </span>
                <h3 className="text-lg font-semibold">{card.title}</h3>
                <p className="text-sm text-[#A1A1AA] leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHAT IF WASTE HAD VALUE (Scroll Storytelling Statement) */}
      <section className="py-24 sm:py-36 border-t border-white/[0.07] relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(14,165,233,0.28), rgba(34,197,94,0.12) 45%, transparent 72%)',
          }}
        />
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6"
        >
          <p className="text-xs font-mono uppercase tracking-widest text-[#22C55E]">
            02 · The Shift
          </p>
          <h2 className="text-4xl sm:text-6xl font-bold leading-[1.08]">
            What if every bottle, can, and carton behaved like{' '}
            <span className="bg-gradient-to-r from-[#22C55E] to-[#0EA5E9] bg-clip-text text-transparent">
              programmable digital currency?
            </span>
          </h2>
          <p className="text-base sm:text-xl text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed">
            When waste carries an instant, verifiable price signal at the moment of disposal,
            human behavior flips overnight—from passive dumping to active circular participation.
          </p>
        </motion.div>
      </section>

      {/* 4. INTRODUCING REBOT */}
      <section id="rebot" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          >
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-mono uppercase tracking-widest text-[#22C55E]">
                03 · Introducing ReBot
              </p>
              <h2 className="text-3xl sm:text-5xl font-bold">
                Hardware intelligence meets a unified circular ledger.
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#A1A1AA] max-w-md">
              From smart reverse-vending kiosks to instant QR wallets and B2B material exchanges,
              ReBot orchestrates the entire lifecycle in real time.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <ScanLine className="w-5 h-5 text-[#22C55E]" />,
                step: 'Step 01 · Identify',
                title: 'Smart Deposit & AI Vision',
                desc: 'Pair your ReBot QR in one tap. Optical & weight sensors verify material type, grade, and cleanliness in milliseconds.',
              },
              {
                icon: <Zap className="w-5 h-5 text-[#0EA5E9]" />,
                step: 'Step 02 · Credit',
                title: 'Instant Wallet Settlement',
                desc: 'Verified deposits mint ReBot Points straight to your account—ready for transit, campus dining, or brand rewards.',
              },
              {
                icon: <ShieldCheck className="w-5 h-5 text-[#22C55E]" />,
                step: 'Step 03 · Circulate',
                title: 'Traceable Industrial Recovery',
                desc: 'Pre-sorted batches route directly to certified recyclers and EPR marketplaces with cryptographic carbon proof.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
                className="glass-panel rounded-3xl p-7 space-y-4 hover:border-white/25 transition"
              >
                <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                  {item.icon}
                </div>
                <p className="text-xs font-mono uppercase text-[#A1A1AA]">{item.step}</p>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="text-sm text-[#A1A1AA] leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. REBOT ECOSYSTEM (Interactive Diagram) */}
      <section id="ecosystem" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="text-center max-w-3xl mx-auto space-y-3"
          >
            <p className="text-xs font-mono uppercase tracking-widest text-[#0EA5E9]">
              04 · ReBot Ecosystem
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold">
              Eight interconnected layers. One circular economy.
            </h2>
            <p className="text-sm sm:text-base text-[#A1A1AA]">
              Click any node in the ReBot orbital network to inspect how supply, recovery, and
              rewards synchronize.
            </p>
          </motion.div>

          <InteractiveEcosystem />

          {/* Complete 8-Node Grid Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
            {ECOSYSTEM_NODES.map((node) => (
              <div
                key={node.id}
                className="glass-panel rounded-2xl p-4 flex flex-col justify-between gap-2"
              >
                <span
                  className="text-[10px] font-mono uppercase tracking-wider"
                  style={{ color: node.accent }}
                >
                  {node.category}
                </span>
                <p className="text-sm font-semibold">{node.name}</p>
                <p className="text-xs text-[#A1A1AA] line-clamp-2">{node.tagline}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. IMPACT METRICS */}
      <section id="impact" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="max-w-2xl space-y-3"
          >
            <p className="text-xs font-mono uppercase tracking-widest text-[#22C55E]">
              05 · Impact Metrics
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold">
              Measurable environmental and economic outcomes.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                label: 'Bottles & Cans Diverted',
                value: '2.4M+',
                sub: 'High-purity PET & aluminum recovered',
                color: '#22C55E',
              },
              {
                label: 'Carbon Emissions Avoided',
                value: '310 Tons',
                sub: 'Verified virgin-polymer displacement',
                color: '#0EA5E9',
              },
              {
                label: 'Citizen Value Distributed',
                value: '₹48.5L+',
                sub: 'Redeemed across transit, food & retail',
                color: '#22C55E',
              },
              {
                label: 'Active Circular Nodes',
                value: '140+',
                sub: 'Campuses, apartments & corporate hubs',
                color: '#0EA5E9',
              },
            ].map((m, idx) => (
              <motion.div
                key={m.label}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06 }}
                className="glass-panel rounded-3xl p-6 space-y-2"
              >
                <p className="text-xs text-[#A1A1AA]">{m.label}</p>
                <p className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ color: m.color }}>
                  {m.value}
                </p>
                <p className="text-xs text-[#A1A1AA] pt-1">{m.sub}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. REWARDS ENGINE (Interactive Value Calculator) */}
      <section id="rewards" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-mono uppercase tracking-widest text-[#0EA5E9]">
              06 · Rewards Engine
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold leading-tight">
              Instant value for every verified deposit.
            </h2>
            <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
              ReBot’s dynamic rewards engine prices materials by grade and purity—converting
              everyday recycling habits into real purchasing power and verified CO₂ savings.
            </p>

            <div className="space-y-4 pt-2">
              <div className="glass-panel rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>Clean PET Bottles (15 pts each)</span>
                  <span className="font-mono text-[#22C55E]">{petCount} bottles</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={petCount}
                  onChange={(e) => setPetCount(Number(e.target.value))}
                  className="w-full accent-[#22C55E]"
                />
              </div>

              <div className="glass-panel rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>Aluminum Cans (25 pts each)</span>
                  <span className="font-mono text-[#0EA5E9]">{aluCount} cans</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={aluCount}
                  onChange={(e) => setAluCount(Number(e.target.value))}
                  className="w-full accent-[#0EA5E9]"
                />
              </div>

              <div className="glass-panel rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>Sorted Cardboard & Paper (40 pts / kg)</span>
                  <span className="font-mono text-[#22C55E]">{paperKg} kg</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={paperKg}
                  onChange={(e) => setPaperKg(Number(e.target.value))}
                  className="w-full accent-[#22C55E]"
                />
              </div>
            </div>
          </div>

          {/* Live Wallet Card Preview */}
          <div className="lg:col-span-6">
            <div className="glass-panel rounded-[32px] p-7 sm:p-9 space-y-6 relative overflow-hidden">
              <div
                className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-30 pointer-events-none"
                style={{ background: 'linear-gradient(135deg, #22C55E, #0EA5E9)' }}
              />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono uppercase text-[#A1A1AA]">ReBot Digital Wallet</p>
                  <h3 className="text-xl font-bold mt-0.5">Live Yield Simulation</h3>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-[#22C55E]" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="text-[11px] text-[#A1A1AA]">ReBot Points</p>
                  <p className="text-2xl sm:text-3xl font-bold text-[#22C55E] mt-1">
                    {totalPoints}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="text-[11px] text-[#A1A1AA]">Reward Value</p>
                  <p className="text-2xl sm:text-3xl font-bold text-white mt-1">₹{rupeeValue}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="text-[11px] text-[#A1A1AA]">CO₂ Offset</p>
                  <p className="text-2xl sm:text-3xl font-bold text-[#0EA5E9] mt-1">
                    {co2SavedKg}kg
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#A1A1AA]">
                <div className="flex items-center justify-between py-2 border-b border-white/10">
                  <span>Campus Café & Metro Credits</span>
                  <span className="text-white font-medium">Instant QR Unlock</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/10">
                  <span>Eco-Store & Partner Vouchers</span>
                  <span className="text-[#22C55E] font-medium">Zero Platform Fee</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span>Peer-to-Peer Point Transfers</span>
                  <span className="text-[#0EA5E9] font-medium">Sub-second Settlement</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. DESIGNED FOR EVERYONE */}
      <section className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="max-w-3xl space-y-3"
          >
            <p className="text-xs font-mono uppercase tracking-widest text-[#22C55E]">
              07 · Designed For Everyone
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold">
              Built for every stakeholder in the circular value chain.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {AUDIENCE_SEGMENTS.map((seg, idx) => (
              <motion.div
                key={seg.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06 }}
                className="glass-panel rounded-3xl p-7 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">{seg.title}</h3>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: seg.accent }}
                  />
                </div>
                <p className="text-sm text-[#A1A1AA]">{seg.subtitle}</p>
                <ul className="space-y-2 pt-2">
                  {seg.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2.5 text-xs sm:text-sm">
                      <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: seg.accent }} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. AI + SUSTAINABILITY */}
      <section id="ai" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="max-w-3xl space-y-3"
          >
            <p className="text-xs font-mono uppercase tracking-widest text-[#0EA5E9]">
              08 · AI + Sustainability
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold">
              Intelligence at the edge of every bin and pickup route.
            </h2>
            <p className="text-sm sm:text-base text-[#A1A1AA]">
              ReBot pairs computer vision, predictive logistics, and conversational voice AI to
              eliminate contamination and maximize recovery yield.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <BrainCircuit className="w-5 h-5 text-[#22C55E]" />,
                title: 'Computer Vision Polymer Grading',
                desc: 'Identifies PET, HDPE, aluminum, and glass in real time—rejecting liquids or non-recyclables before bale contamination occurs.',
              },
              {
                icon: <TrendingUp className="w-5 h-5 text-[#0EA5E9]" />,
                title: 'Predictive Collection Routing',
                desc: 'Fill-level forecasting dispatches collection fleets only when kiosks reach optimal capacity, cutting transport emissions by up to 38%.',
              },
              {
                icon: <Cpu className="w-5 h-5 text-[#22C55E]" />,
                title: 'ReBot Voice & ESG Copilot',
                desc: 'Hands-free voice assistance for citizens at kiosks and instant natural-language ESG audit synthesis for enterprise sustainability teams.',
              },
            ].map((ai, idx) => (
              <motion.div
                key={ai.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
                className="glass-panel rounded-3xl p-7 space-y-4"
              >
                <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                  {ai.icon}
                </div>
                <h3 className="text-lg font-bold">{ai.title}</h3>
                <p className="text-sm text-[#A1A1AA] leading-relaxed">{ai.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. ROADMAP */}
      <section id="roadmap" className="py-24 sm:py-32 border-t border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="max-w-3xl space-y-3"
          >
            <p className="text-xs font-mono uppercase tracking-widest text-[#22C55E]">
              09 · Roadmap
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold">
              Five phases from rewards engine to national infrastructure.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {ROADMAP_PHASES.map((p, idx) => {
              const active = idx <= 1;
              return (
                <motion.div
                  key={p.phase}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.06 }}
                  className={`rounded-3xl p-5 flex flex-col justify-between space-y-5 ${
                    active ? 'glass-panel border-[#22C55E]/40' : 'glass-panel'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-[#0EA5E9]">{p.phase}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono ${
                          p.status === 'Live'
                            ? 'bg-[#22C55E]/20 text-[#22C55E]'
                            : p.status === 'In Rollout'
                            ? 'bg-[#0EA5E9]/20 text-[#0EA5E9]'
                            : 'bg-white/10 text-[#A1A1AA]'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <h3 className="text-base font-bold leading-snug">{p.title}</h3>
                    <p className="text-xs text-[#A1A1AA] leading-relaxed">{p.summary}</p>
                  </div>

                  <ul className="space-y-1.5 pt-3 border-t border-white/10 text-[11px] text-[#A1A1AA]">
                    {p.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-1.5">
                        <Layers className="w-3 h-3 text-[#22C55E] shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. VISION & FOOTER */}
      <section
        id="vision"
        className="py-28 sm:py-36 border-t border-white/[0.07] relative overflow-hidden"
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            background:
              'radial-gradient(60% 60% at 50% 100%, rgba(34,197,94,0.3) 0%, rgba(14,165,233,0.15) 45%, transparent 100%)',
          }}
        />
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-8 relative z-10"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass-panel px-4 py-1.5 text-xs font-mono uppercase tracking-widest text-[#22C55E]">
            <Globe2 className="w-3.5 h-3.5" /> 10 · Our Vision
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.08]">
            ReBot powers the circular economy by connecting citizens, communities, businesses,
            recyclers, and governments through a technology platform that transforms waste into
            measurable environmental and economic value.
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#launch-webapp"
              onClick={(e) => { e.preventDefault(); setAppModalOpen(true); }}
              className="rounded-full bg-white text-[#050505] hover:bg-white/90 px-7 py-3.5 text-sm font-semibold transition inline-flex items-center gap-2"
            >
              Launch ReBot 2.0 <Sparkles className="w-4 h-4 text-[#22C55E]" />
            </a>
            <a
              href="#ecosystem"
              className="rounded-full glass-panel px-7 py-3.5 text-sm font-semibold hover:border-white/30 transition"
            >
              Partner With Us
            </a>
          </div>
        </motion.div>
      </section>


      {/* Linked ReBot 2.0 WebApp Launcher Modal */}
      {appModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-2xl flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-[32px] bg-[#0B0D10] border border-white/15 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-widest text-[#22C55E]">
                  Linked WebApp Suite · ReBot 2.0
                </p>
                <h3 className="text-2xl font-bold mt-1">ReBot Operating System &amp; Kiosk Suite</h3>
                <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
                  Launch the interactive ReBot web app (Wallet, Smart Recycle, Rewards, Grow, Full Voice Reboot &amp; All-Users Data Vault).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAppModalOpen(false)}
                aria-label="Close WebApp Launcher"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-1">
                <p className="text-[10px] font-mono uppercase text-[#22C55E]">01 · Wallet &amp; QR</p>
                <p className="text-sm font-semibold">Instant Points &amp; Transfers</p>
                <p className="text-xs text-[#A1A1AA]">Scan QR codes, track eco points, and redeem partner perks.</p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-1">
                <p className="text-[10px] font-mono uppercase text-[#0EA5E9]">02 · Full Voice &amp; Cam</p>
                <p className="text-sm font-semibold">Reboot Spatial HUD</p>
                <p className="text-xs text-[#A1A1AA]">Continuous voice loop, Holo 3D desk, and air-gesture controls.</p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-1">
                <p className="text-[10px] font-mono uppercase text-[#22C55E]">03 · Data &amp; SQL Vault</p>
                <p className="text-sm font-semibold">1,000+ User Storage</p>
                <p className="text-xs text-[#A1A1AA]">JSON vault export/restore + PostgreSQL schema ready.</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2 text-xs font-mono text-[#A1A1AA]">
              <p className="text-white font-sans font-semibold text-sm">Run Linked ReBot WebApp Locally:</p>
              <p>cd app &amp;&amp; npm install &amp;&amp; npm run dev  (or run .\build-all.ps1 from root)</p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setAppModalOpen(false)}
                className="rounded-full px-5 py-2.5 text-xs font-semibold border border-white/15 text-[#A1A1AA] hover:text-white"
              >
                Stay on ReBot 2.0
              </button>
              <a
                href="http://localhost:5174/"
                target="_blank"
                rel="noreferrer"
                className="rounded-full px-5 py-2.5 text-xs font-semibold border border-[#0EA5E9]/40 text-[#0EA5E9] hover:bg-[#0EA5E9]/10 inline-flex items-center gap-1.5"
              >
                Open Dev App (:5174)
              </a>
              <a
                href="./app/index.html"
                className="rounded-full bg-[#22C55E] hover:bg-[#1eb054] text-[#050505] px-6 py-2.5 text-xs font-bold inline-flex items-center gap-2"
              >
                Open Built WebApp <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-white/10 py-10 text-xs text-[#A1A1AA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-[#22C55E]" />
            <span className="font-semibold text-white">ReBot 2.0</span>
            <span>· Turn Waste Into Value</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <a href="https://www.ellenmacarthurfoundation.org/" target="_blank" rel="noreferrer" className="hover:text-white transition">
              Circular Economy
            </a>
            <a href="https://www.unep.org/interactives/beat-plastic-pollution/" target="_blank" rel="noreferrer" className="hover:text-white transition">
              UNEP Plastics
            </a>
            <a href="https://www.gutenberg.org/" target="_blank" rel="noreferrer" className="hover:text-white transition">
              Free E-Books
            </a>
            <a href="https://lichess.org/training" target="_blank" rel="noreferrer" className="hover:text-white transition">
              Brain Games
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
