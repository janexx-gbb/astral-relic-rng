/**
 * data.js — 28 Rarity Tiers (Nerfed Base Odds + 20 Transcendent Tiers),
 * Custom SVG Generator, and 44 Celestial Relics.
 */

const RARITIES = [
  // --- PART I: BASE TIERS (NERFED CHANCES) ---
  { id: 'common',       group: 'base',         name: 'Common',       denom: 4,             denomLabel: '4',      color: '#94a3b8', bg: 'rgba(148,163,184,0.14)', border: 'rgba(148,163,184,0.45)', dust: 2,          rank: 1 },
  { id: 'uncommon',     group: 'base',         name: 'Uncommon',     denom: 12,            denomLabel: '12',     color: '#34d399', bg: 'rgba(52,211,153,0.14)',  border: 'rgba(52,211,153,0.5)',   dust: 6,          rank: 2 },
  { id: 'rare',         group: 'base',         name: 'Rare',         denom: 45,            denomLabel: '45',     color: '#38bdf8', bg: 'rgba(56,189,248,0.15)',  border: 'rgba(56,189,248,0.55)',  dust: 18,         rank: 3 },
  { id: 'epic',         group: 'base',         name: 'Epic',         denom: 200,           denomLabel: '200',    color: '#c084fc', bg: 'rgba(192,132,252,0.16)', border: 'rgba(192,132,252,0.6)',  dust: 65,         rank: 4 },
  { id: 'legendary',    group: 'base',         name: 'Legendary',    denom: 1250,          denomLabel: '1,250',  color: '#fbbf24', bg: 'rgba(251,191,36,0.18)',  border: 'rgba(251,191,36,0.68)',  dust: 300,        rank: 5 },
  { id: 'mythic',       group: 'base',         name: 'Mythic',       denom: 10000,         denomLabel: '10K',    color: '#fb7185', bg: 'rgba(251,113,133,0.20)', border: 'rgba(251,113,133,0.75)', dust: 1600,       rank: 6 },
  { id: 'celestial',    group: 'base',         name: 'Celestial',    denom: 250000,        denomLabel: '250K',   color: '#22d3ee', bg: 'rgba(34,211,238,0.22)',  border: 'rgba(34,211,238,0.85)',  dust: 9500,       rank: 7 },
  { id: 'secret',       group: 'base',         name: 'Secret',       denom: 10000000,      denomLabel: '10M',    color: '#f472b6', bg: 'rgba(244,114,182,0.25)', border: 'rgba(244,114,182,0.95)', dust: 45000,      rank: 8 },

  // --- PART II: TRANSCENDENT TIERS (500M TO 500Qd) ---
  { id: 'prismatic',    group: 'transcendent', name: 'Prismatic',    denom: 5e8,           denomLabel: '500M',   color: '#e879f9', bg: 'rgba(232,121,249,0.22)', border: 'rgba(232,121,249,0.9)',  dust: 180000,     rank: 9 },
  { id: 'supreme',      group: 'transcendent', name: 'Supreme',      denom: 1e9,           denomLabel: '1B',     color: '#facc15', bg: 'rgba(250,204,21,0.22)',  border: 'rgba(250,204,21,0.9)',   dust: 350000,     rank: 10 },
  { id: 'eternal',      group: 'transcendent', name: 'Eternal',      denom: 5e9,           denomLabel: '5B',     color: '#2dd4bf', bg: 'rgba(45,212,191,0.22)',  border: 'rgba(45,212,191,0.9)',   dust: 750000,     rank: 11 },
  { id: 'polaris',      group: 'transcendent', name: 'Polaris',      denom: 1.5e10,        denomLabel: '15B',    color: '#60a5fa', bg: 'rgba(96,165,250,0.22)',  border: 'rgba(96,165,250,0.9)',   dust: 1500000,    rank: 12 },
  { id: 'sugamis',      group: 'transcendent', name: 'Sugamis',      denom: 4.5e10,        denomLabel: '45B',    color: '#a78bfa', bg: 'rgba(167,139,250,0.22)', border: 'rgba(167,139,250,0.9)',  dust: 3200000,    rank: 13 },
  { id: 'leprosis',     group: 'transcendent', name: 'Leprosis',     denom: 1e11,          denomLabel: '100B',   color: '#a3e635', bg: 'rgba(163,230,53,0.22)',  border: 'rgba(163,230,53,0.9)',   dust: 6500000,    rank: 14 },
  { id: 'kamikaze',     group: 'transcendent', name: 'Kamikaze',     denom: 2.6e11,        denomLabel: '260B',   color: '#f97316', bg: 'rgba(249,115,22,0.24)',  border: 'rgba(249,115,22,0.92)',  dust: 14000000,   rank: 15 },
  { id: 'davinci',      group: 'transcendent', name: 'Davinci',      denom: 5e11,          denomLabel: '500B',   color: '#eab308', bg: 'rgba(234,179,8,0.24)',   border: 'rgba(234,179,8,0.92)',   dust: 28000000,   rank: 16 },
  { id: 'ancient',      group: 'transcendent', name: 'Ancient',      denom: 3e12,          denomLabel: '3T',     color: '#d97706', bg: 'rgba(217,119,6,0.24)',   border: 'rgba(217,119,6,0.92)',   dust: 75000000,   rank: 17 },
  { id: 'warlord',      group: 'transcendent', name: 'Warlord',      denom: 2.5e13,        denomLabel: '25T',    color: '#ef4444', bg: 'rgba(239,68,68,0.25)',   border: 'rgba(239,68,68,0.95)',   dust: 220000000,  rank: 18 },
  { id: 'nova',         group: 'transcendent', name: 'Nova',         denom: 7.5e13,        denomLabel: '75T',    color: '#38bdf8', bg: 'rgba(56,189,248,0.25)',  border: 'rgba(56,189,248,0.95)',  dust: 550000000,  rank: 19 },
  { id: 'starfall',     group: 'transcendent', name: 'Starfall',     denom: 1.5e14,        denomLabel: '150T',   color: '#818cf8', bg: 'rgba(129,140,248,0.25)', border: 'rgba(129,140,248,0.95)', dust: 1200000000, rank: 20 },
  { id: 'omniversal',   group: 'transcendent', name: 'Omniversal',   denom: 3.2e14,        denomLabel: '320T',   color: '#c084fc', bg: 'rgba(192,132,252,0.26)', border: 'rgba(192,132,252,0.95)', dust: 2800000000, rank: 21 },
  { id: 'primordial',   group: 'transcendent', name: 'Primordial',   denom: 5.5e14,        denomLabel: '550T',   color: '#f43f5e', bg: 'rgba(244,63,94,0.26)',   border: 'rgba(244,63,94,0.95)',   dust: 6000000000, rank: 22 },
  { id: 'ultrabeast',   group: 'transcendent', name: 'Ultra Beast',  denom: 1.5e15,        denomLabel: '1.5Qd',  color: '#10b981', bg: 'rgba(16,185,129,0.26)',  border: 'rgba(16,185,129,0.95)',  dust: 15000000000,rank: 23 },
  { id: 'demigod',      group: 'transcendent', name: 'Demi God',     denom: 6e15,          denomLabel: '6Qd',    color: '#fde047', bg: 'rgba(253,224,71,0.28)',  border: 'rgba(253,224,71,0.98)',  dust: 40000000000,rank: 24 },
  { id: 'manufactral',  group: 'transcendent', name: 'Manufactral',  denom: 2.5e16,        denomLabel: '25Qd',   color: '#fb923c', bg: 'rgba(251,146,60,0.28)',  border: 'rgba(251,146,60,0.98)',  dust: 110000000000,rank: 25 },
  { id: 'saphirenyx',   group: 'transcendent', name: 'Saphirenyx',   denom: 7.5e16,        denomLabel: '75Qd',   color: '#3b82f6', bg: 'rgba(59,130,246,0.28)',  border: 'rgba(59,130,246,0.98)',  dust: 300000000000,rank: 26 },
  { id: 'binomial',     group: 'transcendent', name: 'Binomial',     denom: 1.5e17,        denomLabel: '150Qd',  color: '#ec4899', bg: 'rgba(236,72,153,0.30)',  border: 'rgba(236,72,153,1)',     dust: 800000000000,rank: 27 },
  { id: 'universali',   group: 'transcendent', name: 'Universal I',  denom: 5e17,          denomLabel: '500Qd',  color: '#67e8f9', bg: 'rgba(103,232,249,0.32)', border: 'rgba(103,232,249,1)',    dust: 2500000000000,rank: 28 }
];

const RARITY_MAP = Object.fromEntries(RARITIES.map(r => [r.id, r]));

function formatBigNumber(n) {
  if (n < 1e3) return Math.round(n).toLocaleString();
  if (n < 1e6) return (n / 1e3).toFixed(2).replace(/\.00$/, '') + 'K';
  if (n < 1e9) return (n / 1e6).toFixed(2).replace(/\.00$/, '') + 'M';
  if (n < 1e12) return (n / 1e9).toFixed(2).replace(/\.00$/, '') + 'B';
  if (n < 1e15) return (n / 1e12).toFixed(2).replace(/\.00$/, '') + 'T';
  if (n < 1e18) return (n / 1e15).toFixed(2).replace(/\.00$/, '') + 'Qd';
  return (n / 1e18).toFixed(2).replace(/\.00$/, '') + 'Qn';
}

function getRelicSVG(shape, color) {
  const icons = {
    pebble: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="34" r="16" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.5"/><path d="M24 28c3-4 11-5 15-1" stroke="${color}" stroke-width="2" stroke-linecap="round"/></svg>`,
    spark: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M32 10L37 27L54 32L37 37L32 54L27 37L10 32L27 27Z" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
    feather: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M46 14C34 14 20 26 18 46L14 50M22 42C34 42 46 30 46 14Z" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    leaf: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M16 46C16 24 34 16 48 16C48 30 40 48 18 48Z" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="2.5"/><path d="M16 48L36 28" stroke="${color}" stroke-width="2" stroke-linecap="round"/></svg>`,
    shard: `<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="32,10 46,28 38,54 24,52 18,26" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/><polyline points="32,10 30,32 38,54" fill="none" stroke="${color}" stroke-width="1.8"/></svg>`,
    lantern: `<svg viewBox="0 0 64 64" class="w-full h-full"><rect x="22" y="20" width="20" height="26" rx="4" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.5"/><path d="M26 20V15h12v5M32 10v5M24 46h16" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="33" r="4" fill="${color}"/></svg>`,
    compass: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="20" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="2.5"/><polygon points="32,18 37,32 32,46 27,32" fill="${color}" fill-opacity="0.4" stroke="${color}" stroke-width="2"/></svg>`,
    crescent: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M38 14A18 18 0 1 0 50 42A14 14 0 1 1 38 14Z" fill="${color}" fill-opacity="0.28" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
    hourglass: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M20 14h24M20 50h24M22 14c0 12 10 14 10 18s-10 6-10 18M42 14c0 12-10 14-10 18s10 6 10 18" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    prism: `<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="32,12 52,48 12,48" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/><polygon points="32,22 43,43 21,43" fill="none" stroke="${color}" stroke-width="1.6"/></svg>`,
    astrolabe: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="20" fill="none" stroke="${color}" stroke-width="2.2"/><ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(30 32 32)" fill="none" stroke="${color}" stroke-width="2"/><ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(-30 32 32)" fill="none" stroke="${color}" stroke-width="2"/><circle cx="32" cy="32" r="4" fill="${color}"/></svg>`,
    vortex: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M32 12a20 20 0 1 1-14 34M32 18a14 14 0 1 1-10 24M32 24a8 8 0 1 1-5 14" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="32" r="3.5" fill="${color}"/></svg>`,
    crown: `<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="12,44 16,20 26,32 32,16 38,32 48,20 52,44" fill="${color}" fill-opacity="0.28" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/><rect x="12" y="44" width="40" height="5" rx="2" fill="${color}"/></svg>`,
    sunburst: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="11" fill="${color}" fill-opacity="0.35" stroke="${color}" stroke-width="2.5"/><path d="M32 8v8M32 48v8M8 32h8M48 32h8M15 15l6 6M43 43l6 6M49 15l-6 6M21 43l-6 6" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    phoenix: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M32 14C24 22 12 22 10 32c8 0 14 4 16 10-4 2-6 6-4 10 6-2 10-6 10-12 0 6 4 10 10 12 2-4 0-8-4-10 2-6 8-10 16-10-2-10-14-10-22-18Z" fill="${color}" fill-opacity="0.26" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
    scythe: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M18 52L44 14M44 14C30 12 18 18 14 28c8-4 18-4 26 0" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    seraph: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="9" fill="${color}" fill-opacity="0.3" stroke="${color}" stroke-width="2.2"/><path d="M23 32C14 26 10 18 12 12c6 4 11 10 13 16M41 32c9-6 13-14 11-20-6 4-11 10-13 16M24 38c-8 4-12 10-10 16 6-2 10-7 12-12M40 38c8 4 12 10 10 16-6-2-10-7-12-12" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="2"/></svg>`,
    abyssal: `<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="32,8 52,24 44,52 20,52 12,24" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.5"/><circle cx="32" cy="32" r="9" fill="none" stroke="${color}" stroke-width="2.2"/><circle cx="32" cy="32" r="3" fill="${color}"/></svg>`,
    galaxy: `<svg viewBox="0 0 64 64" class="w-full h-full"><ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(-28 32 32)" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="2.4"/><circle cx="32" cy="32" r="6" fill="${color}"/><circle cx="16" cy="22" r="2" fill="${color}"/><circle cx="48" cy="42" r="2" fill="${color}"/></svg>`,
    monolith: `<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="32,8 44,20 40,54 24,54 20,20" fill="${color}" fill-opacity="0.28" stroke="${color}" stroke-width="2.5"/><line x1="32" y1="18" x2="32" y2="46" stroke="${color}" stroke-width="2"/><circle cx="32" cy="28" r="3" fill="${color}"/></svg>`,
    halo: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="18" fill="none" stroke="${color}" stroke-width="3"/><polygon points="32,10 36,28 54,32 36,36 32,54 28,36 10,32 28,28" fill="${color}" fill-opacity="0.32" stroke="${color}" stroke-width="2"/></svg>`,
    singularity: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="11" fill="#05070f" stroke="${color}" stroke-width="3"/><ellipse cx="32" cy="32" rx="26" ry="7" transform="rotate(-20 32 32)" fill="none" stroke="${color}" stroke-width="2.4"/><path d="M14 20c8-6 28-6 36 0M14 44c8 6 28 6 36 0" fill="none" stroke="${color}" stroke-width="1.6" stroke-dasharray="3 3"/></svg>`,
    genesis: `<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="32,6 54,19 54,45 32,58 10,45 10,19" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="2.4"/><polygon points="32,14 46,32 32,50 18,32" fill="${color}" fill-opacity="0.35" stroke="${color}" stroke-width="2"/><circle cx="32" cy="32" r="5" fill="#fff"/></svg>`,
    paradox: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M18 32c0-8 10-8 14 0s14 8 14 0-10-8-14 0-14 8-14 0Z" fill="none" stroke="${color}" stroke-width="3.2"/><circle cx="32" cy="32" r="22" fill="none" stroke="${color}" stroke-width="1.8" stroke-dasharray="4 4"/><polygon points="32,10 35,20 32,17 29,20" fill="${color}"/><polygon points="32,54 35,44 32,47 29,44" fill="${color}"/></svg>`,
    // Transcendent Sacred Geometry Icons
    transcendent_star: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="24" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="3 3"/><polygon points="32,6 39,25 58,32 39,39 32,58 25,39 6,32 25,25" fill="${color}" fill-opacity="0.32" stroke="${color}" stroke-width="2.4"/><circle cx="32" cy="32" r="5" fill="#fff"/></svg>`,
    transcendent_cube: `<svg viewBox="0 0 64 64" class="w-full h-full"><polygon points="32,8 52,20 52,44 32,56 12,44 12,20" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.5"/><polyline points="12,20 32,32 52,20" fill="none" stroke="${color}" stroke-width="2"/><line x1="32" y1="32" x2="32" y2="56" stroke="${color}" stroke-width="2"/><circle cx="32" cy="32" r="4" fill="#fff"/></svg>`,
    transcendent_eye: `<svg viewBox="0 0 64 64" class="w-full h-full"><path d="M8 32C15 18 49 18 56 32C49 46 15 46 8 32Z" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="2.5"/><circle cx="32" cy="32" r="9" fill="none" stroke="${color}" stroke-width="2.2"/><circle cx="32" cy="32" r="4" fill="#fff"/></svg>`,
    transcendent_gear: `<svg viewBox="0 0 64 64" class="w-full h-full"><circle cx="32" cy="32" r="16" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="2.8" stroke-dasharray="6 3"/><circle cx="32" cy="32" r="8" fill="none" stroke="#fff" stroke-width="2"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8" stroke="${color}" stroke-width="3" stroke-linecap="round"/></svg>`
  };
  return icons[shape] || icons.transcendent_star;
}

const ITEMS = [
  // --- PART I: 24 BASE RELICS ---
  { id: 'c_pebble',    name: 'Moonlit Pebble',     rarity: 'common',      shape: 'pebble',            desc: 'A smooth river stone bathed in pale lunar light.' },
  { id: 'c_spark',     name: 'Drifting Wisp',      rarity: 'common',      shape: 'spark',             desc: 'A faint ember lingering from a passing shooting star.' },
  { id: 'c_feather',   name: 'Dusk Owl Feather',   rarity: 'common',      shape: 'feather',           desc: 'Shed silently in twilight forests.' },

  { id: 'u_leaf',      name: 'Starlight Fern',     rarity: 'uncommon',    shape: 'leaf',              desc: 'Bioluminescent foliage that hums softly at midnight.' },
  { id: 'u_shard',     name: 'Quartz Splinter',    rarity: 'uncommon',    shape: 'shard',             desc: 'Refracts faint aurora hues when held aloft.' },
  { id: 'u_lantern',   name: 'Mist Lantern',       rarity: 'uncommon',    shape: 'lantern',           desc: 'Guides travelers through astral fog.' },

  { id: 'r_compass',   name: 'Wayfinder Compass',  rarity: 'rare',        shape: 'compass',           desc: 'Its needle points toward distant constellations.' },
  { id: 'r_crescent',  name: 'Silver Crescent',    rarity: 'rare',        shape: 'crescent',          desc: 'Forged from cold meteoric silver.' },
  { id: 'r_hourglass', name: 'Sands of Twilight',  rarity: 'rare',        shape: 'hourglass',         desc: 'Granules of stardust drift upward inside.' },

  { id: 'e_prism',     name: 'Nebula Prism',       rarity: 'epic',        shape: 'prism',             desc: 'Splits starlight into unseen cosmic spectrums.' },
  { id: 'e_astrolabe', name: 'Astral Astrolabe',   rarity: 'epic',        shape: 'astrolabe',         desc: 'Maps the trajectories of wandering comets.' },
  { id: 'e_vortex',    name: 'Void Spire Conch',   rarity: 'epic',        shape: 'vortex',            desc: 'Echoes with the resonant hum of deep space.' },

  { id: 'l_crown',     name: 'Sovereign Diadem',   rarity: 'legendary',   shape: 'crown',             desc: 'Worn by ancient monarchs of the Zenith Realm.' },
  { id: 'l_sunburst',  name: 'Solstice Core',      rarity: 'legendary',   shape: 'sunburst',          desc: 'Radiates the perpetual warmth of a captured dwarf star.' },
  { id: 'l_phoenix',   name: 'Cinderwing Crest',   rarity: 'legendary',   shape: 'phoenix',           desc: 'Reborn in blinding golden flame every millennium.' },

  { id: 'm_scythe',    name: 'Eclipse Reaper',     rarity: 'mythic',      shape: 'scythe',            desc: 'Carves rifts between shadow and starlight.' },
  { id: 'm_seraph',    name: 'Seraphic Pinion',    rarity: 'mythic',      shape: 'seraph',            desc: 'A six-winged relic pulsing with transcendent resonance.' },
  { id: 'm_abyssal',   name: 'Abyssal Oculus',     rarity: 'mythic',      shape: 'abyssal',           desc: 'Gazes directly into the heart of the cosmic ocean.' },

  { id: 'x_galaxy',    name: 'Andromeda Tear',     rarity: 'celestial',   shape: 'galaxy',            desc: 'An entire miniature spiral galaxy suspended in crystal.' },
  { id: 'x_monolith',  name: 'Eternity Obelisk',   rarity: 'celestial',   shape: 'monolith',          desc: 'Inscribed with the primordial laws of creation.' },
  { id: 'x_halo',      name: 'Aureole of Dawn',    rarity: 'celestial',   shape: 'halo',              desc: 'Crowns its bearer in blinding celestial radiance.' },

  { id: 's_singular',  name: 'Event Horizon',      rarity: 'secret',      shape: 'singularity',       desc: 'A tethered black hole bending space, time, and fate itself.' },
  { id: 's_genesis',   name: 'Genesis Heart',      rarity: 'secret',      shape: 'genesis',           desc: 'The first spark ignited before the birth of the cosmos.' },
  { id: 's_paradox',   name: 'Chronos Paradox',    rarity: 'secret',      shape: 'paradox',           desc: 'Exists simultaneously across every timeline and probability.' },

  // --- PART II: 20 TRANSCENDENT RELICS (500M TO 500Qd) ---
  { id: 't_prismatic',   name: 'Chromatic Sovereign',  rarity: 'prismatic',   shape: 'prism',             desc: 'Refracts infinite realities into a single blinding beam.' },
  { id: 't_supreme',     name: 'Apex Zenith Crown',    rarity: 'supreme',     shape: 'crown',             desc: 'Commands absolute authority over the astral plane.' },
  { id: 't_eternal',     name: 'Perpetual Hourglass',  rarity: 'eternal',     shape: 'hourglass',         desc: 'Outside the reach of entropy, decay, or time.' },
  { id: 't_polaris',     name: 'Northstar Conduit',    rarity: 'polaris',     shape: 'compass',           desc: 'The unmoving anchor around which all galaxies revolve.' },
  { id: 't_sugamis',     name: 'Sugamis Relic',        rarity: 'sugamis',     shape: 'transcendent_eye',  desc: 'An enigmatic artifact pulsing with hyper-dimensional resonance.' },
  { id: 't_leprosis',    name: 'Blightstar Core',      rarity: 'leprosis',    shape: 'vortex',            desc: 'Consumes dead stars to birth virulent emerald nebulae.' },
  { id: 't_kamikaze',    name: 'Supernova Blitz',      rarity: 'kamikaze',    shape: 'sunburst',          desc: 'Detonates with the fury of ten billion collapsing suns.' },
  { id: 't_davinci',     name: 'Codex Vitruvian',      rarity: 'davinci',     shape: 'astrolabe',         desc: 'The divine blueprint of cosmic geometry and creation.' },
  { id: 't_ancient',     name: 'Elder Monolith',       rarity: 'ancient',     shape: 'monolith',          desc: 'Predates the formation of the first stars and galaxies.' },
  { id: 't_warlord',     name: 'Crimson Conqueror',    rarity: 'warlord',     shape: 'scythe',            desc: 'Forged in the crucible of galactic conquest.' },
  { id: 't_nova',        name: 'Hypernova Singularity',rarity: 'nova',        shape: 'galaxy',            desc: 'A newborn star igniting the void with cerulean fire.' },
  { id: 't_starfall',    name: 'Meteorite Cataclysm',  rarity: 'starfall',    shape: 'phoenix',           desc: 'Summons an endless cascade of blazing astral comets.' },
  { id: 't_omniversal',  name: 'Multiverse Nexus',     rarity: 'omniversal',  shape: 'transcendent_cube', desc: 'Connects every parallel universe into one focal point.' },
  { id: 't_primordial',  name: 'First Chaos Seed',     rarity: 'primordial',  shape: 'genesis',           desc: 'Raw, untamed creation energy from the dawn of existence.' },
  { id: 't_ultrabeast',  name: 'Leviathan Behemoth',   rarity: 'ultrabeast',  shape: 'abyssal',           desc: 'An apex cosmic entity dwelling beyond the outer rim.' },
  { id: 't_demigod',     name: 'Ascendant Aureole',    rarity: 'demigod',     shape: 'halo',              desc: 'Half mortal ambition, half boundless celestial divinity.' },
  { id: 't_manufactral', name: 'Omega Forge Engine',   rarity: 'manufactral', shape: 'transcendent_gear', desc: 'The grand mechanical heart that constructs entire star systems.' },
  { id: 't_saphirenyx',  name: 'Sapphire Phoenix',     rarity: 'saphirenyx',  shape: 'seraph',            desc: 'An immortal cobalt deity soaring across hyper-space.' },
  { id: 't_binomial',    name: 'Dual-Infinity Loop',   rarity: 'binomial',    shape: 'paradox',           desc: 'Balances creation and annihilation in perfect mathematical symmetry.' },
  { id: 't_universali',  name: 'Universal I — Origin', rarity: 'universali',  shape: 'transcendent_star', desc: 'The supreme pinnacle of existence: 1 in 500 Quadrillion.' }
];

const ITEM_MAP = Object.fromEntries(ITEMS.map(i => [i.id, i]));
