export interface EcosystemNode {
  id: string;
  name: string;
  shortLabel: string;
  category: 'Supply' | 'Network' | 'Value';
  tagline: string;
  description: string;
  metrics: string;
  angleDeg: number;
  accent: '#22C55E' | '#0EA5E9';
}

export const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: 'citizens',
    name: 'ReBot Citizens',
    shortLabel: 'Citizens',
    category: 'Supply',
    tagline: 'Every bottle scanned. Every action credited.',
    description:
      'Everyday individuals deposit sorted recyclables at smart kiosks or doorstep pickups, earning instant verified ReBot credits.',
    metrics: '+15 pts / PET unit · Instant QR wallet',
    angleDeg: 270,
    accent: '#22C55E',
  },
  {
    id: 'schools',
    name: 'ReBot Schools',
    shortLabel: 'Schools',
    category: 'Supply',
    tagline: 'Habit-forming climate education on campus.',
    description:
      'Inter-house recycling leaderboards, green badges, and gamified sustainability challenges that turn classrooms into zero-waste hubs.',
    metrics: '94% student participation · Live house streaks',
    angleDeg: 315,
    accent: '#22C55E',
  },
  {
    id: 'colleges',
    name: 'ReBot Colleges',
    shortLabel: 'Colleges',
    category: 'Supply',
    tagline: 'High-volume youth ecosystems powered by ReBot.',
    description:
      'Smart kiosks across hostels, food courts, and academic blocks rewarding students with transit, café, and bookstore perks.',
    metrics: '18,500+ monthly deposits / campus',
    angleDeg: 0,
    accent: '#0EA5E9',
  },
  {
    id: 'apartments',
    name: 'ReBot Apartments',
    shortLabel: 'Apartments',
    category: 'Supply',
    tagline: 'Segregated residential communities with audited recovery.',
    description:
      'Automated dry-waste tracking per tower with transparent society rebates and real-time landfill diversion dashboards.',
    metrics: '3.4x cleaner material purity',
    angleDeg: 45,
    accent: '#22C55E',
  },
  {
    id: 'corporates',
    name: 'ReBot Corporates',
    shortLabel: 'Corporates',
    category: 'Network',
    tagline: 'Auditable Scope 3 & ESG circularity reporting.',
    description:
      'Enterprise workplaces turn office waste streams into verified ESG compliance certificates, carbon offsets, and employee rewards.',
    metrics: 'ISO-ready ESG & EPR audit trails',
    angleDeg: 90,
    accent: '#0EA5E9',
  },
  {
    id: 'recyclers',
    name: 'ReBot Recyclers',
    shortLabel: 'Recyclers',
    category: 'Network',
    tagline: 'Predictable, pre-sorted feedstock at scale.',
    description:
      'Authorized material recovery facilities receive AI-graded, contaminant-free bales directly from ReBot smart collection nodes.',
    metrics: '-42% sorting overhead · Verified weight',
    angleDeg: 135,
    accent: '#0EA5E9',
  },
  {
    id: 'marketplace',
    name: 'ReBot Marketplace',
    shortLabel: 'Marketplace',
    category: 'Value',
    tagline: 'B2B exchange for secondary raw materials & EPR credits.',
    description:
      'Brands, packaging producers, and recyclers trade traceable rPET, aluminum, paper pulp, and certified Extended Producer Responsibility credits.',
    metrics: '100% batch-level provenance',
    angleDeg: 180,
    accent: '#22C55E',
  },
  {
    id: 'rewards',
    name: 'ReBot Rewards',
    shortLabel: 'Rewards',
    category: 'Value',
    tagline: 'Closed-loop incentives that close the behavior gap.',
    description:
      'Points convert seamlessly into metro passes, coffee vouchers, eco-products, tuition perks, or direct charitable tree-planting.',
    metrics: '120+ partner brands · Zero-fee redemption',
    angleDeg: 225,
    accent: '#0EA5E9',
  },
];

export interface AudienceSegment {
  title: string;
  subtitle: string;
  highlights: string[];
  accent: string;
}

export const AUDIENCE_SEGMENTS: AudienceSegment[] = [
  {
    title: 'Citizens & Students',
    subtitle: 'Frictionless 5-second deposit & instant wallet credit.',
    highlights: ['Scan QR or tap NFC at any ReBot kiosk', 'Watch real-time CO₂ & plastic offset', 'Redeem at campus & city partners'],
    accent: '#22C55E',
  },
  {
    title: 'Institutions & Campuses',
    subtitle: 'Turn sustainability goals into measurable campus culture.',
    highlights: ['Live digital impact walls & leaderboards', 'Zero-capex smart kiosk deployment', 'Automated monthly sustainability reports'],
    accent: '#0EA5E9',
  },
  {
    title: 'Enterprises & Brands',
    subtitle: 'Traceable EPR fulfillment & verified ESG telemetry.',
    highlights: ['Serialized plastic recovery certificates', 'Consumer-facing brand reward sponsorships', 'Scope 3 circularity analytics'],
    accent: '#22C55E',
  },
  {
    title: 'Recyclers & Municipalities',
    subtitle: 'High-purity feedstock & route-optimized pickup intelligence.',
    highlights: ['AI-classified material streams before pickup', 'Fill-level telemetry cuts empty truck runs', 'Digital chain-of-custody ledger'],
    accent: '#0EA5E9',
  },
];

export interface RoadmapPhase {
  phase: string;
  title: string;
  status: 'Live' | 'In Rollout' | 'Next' | 'Scaling' | 'Horizon';
  summary: string;
  deliverables: string[];
}

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: 'Phase 1',
    title: 'Rewards Platform',
    status: 'Live',
    summary: 'Digital circular ledger, QR identity, instant points engine, and partner redemption catalog.',
    deliverables: ['ReBot QR Wallet & Ledger', 'Instant Partner Vouchers', 'Campus & Community Leaderboards'],
  },
  {
    phase: 'Phase 2',
    title: 'Mobile App',
    status: 'In Rollout',
    summary: 'iOS & Android companion with kiosk finder, live impact telemetry, streak challenges, and peer transfers.',
    deliverables: ['One-Tap Kiosk Pairing', 'Live Carbon & Plastic Passport', 'Offline-First QR Sync'],
  },
  {
    phase: 'Phase 3',
    title: 'AI Waste Recognition',
    status: 'Next',
    summary: 'Edge computer vision models classifying polymer grade, aluminum, and contamination in under 120ms.',
    deliverables: ['Multi-Spectral Polymer Vision', 'Auto-Reject Contaminated Items', 'Dynamic Purity Multiplier'],
  },
  {
    phase: 'Phase 4',
    title: 'Smart Collection Network',
    status: 'Scaling',
    summary: 'Connected reverse-vending kiosks and telemetry-driven micro-hubs across cities and campuses.',
    deliverables: ['IoT Fill-Level Telemetry', 'Predictive Dispatch Routing', 'B2B Marketplace Integration'],
  },
  {
    phase: 'Phase 5',
    title: 'National Sustainability Platform',
    status: 'Horizon',
    summary: 'Public-private circular infrastructure connecting millions of citizens, EPR brands, and municipal grids.',
    deliverables: ['National EPR & Carbon API', 'Municipal Grid Interoperability', '1B+ Items Circular Milestone'],
  },
];
