/**
 * engine.js — Audio SFX, Multi-Profile Save Manager, Admin Events,
 * Profile Boosting, and 28-Tier RNG Probability Engine.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.08, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playRollTick() {
    this.playTone(320 + Math.random() * 140, 'triangle', 0.08, 0.04);
  }

  playPull(rarityRank) {
    if (!this.enabled) return;
    if (rarityRank <= 2) {
      this.playTone(440, 'sine', 0.14, 0.06);
    } else if (rarityRank === 3) {
      this.playTone(523.25, 'triangle', 0.18, 0.08, 0);
      this.playTone(659.25, 'triangle', 0.22, 0.08, 0.06);
    } else if (rarityRank === 4) {
      [523.25, 659.25, 783.99].forEach((f, i) => this.playTone(f, 'triangle', 0.25, 0.09, i * 0.06));
    } else if (rarityRank <= 8) {
      [440, 554.37, 659.25, 880].forEach((f, i) => this.playTone(f, 'sine', 0.35, 0.11, i * 0.07));
    } else {
      // Transcendent Fanfare (Prismatic -> Universal I)
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
        this.playTone(f, 'sine', 0.65, 0.14, i * 0.07);
        this.playTone(f * 0.5, 'triangle', 0.7, 0.09, i * 0.07);
      });
    }
  }

  playUpgrade() {
    this.playTone(587.33, 'sine', 0.15, 0.08, 0);
    this.playTone(880, 'sine', 0.25, 0.09, 0.08);
  }

  playSalvage() {
    this.playTone(720, 'triangle', 0.1, 0.06, 0);
    this.playTone(960, 'triangle', 0.16, 0.07, 0.05);
  }
}

const sfx = new SoundEngine();

// ==========================================
// PROFILE & GLOBAL ADMIN STATE MANAGEMENT
// ==========================================
const MASTER_STORAGE_KEY = 'astral_relic_profiles_v2';

function createBlankProfile(id, name = 'Traveler', avatar = '🧙‍♂️') {
  return {
    id,
    name,
    avatar,
    profileBoostLevel: 0, // Each level gives +1.0x profile luck & +25% dust
    totalRolls: 0,
    stardust: 100,
    bestPullId: null,
    inventory: {},
    discovered: {},
    locked: {},
    upgrades: {
      luckLevel: 0,
      multiLevel: 0,
      dustLevel: 0
    },
    charmOwned: false,
    potionEndsAt: 0,
    history: []
  };
}

const DEFAULT_MASTER = {
  activeProfileId: 'profile_1',
  adminEvent: {
    active: false,
    name: 'Cosmic Convergence',
    multiplier: 1,
    endsAt: 0
  },
  profiles: {
    profile_1: createBlankProfile('profile_1', 'Traveler', '🧙‍♂️')
  }
};

let masterState = loadMasterState();
let state = masterState.profiles[masterState.activeProfileId];

function loadMasterState() {
  try {
    const raw = localStorage.getItem(MASTER_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_MASTER);
    const parsed = JSON.parse(raw);
    if (!parsed.profiles || Object.keys(parsed.profiles).length === 0) {
      return structuredClone(DEFAULT_MASTER);
    }
    const activeId = parsed.profiles[parsed.activeProfileId]
      ? parsed.activeProfileId
      : Object.keys(parsed.profiles)[0];

    // Ensure every profile has all required fields
    for (const pid of Object.keys(parsed.profiles)) {
      const base = createBlankProfile(pid);
      parsed.profiles[pid] = {
        ...base,
        ...parsed.profiles[pid],
        upgrades: { ...base.upgrades, ...(parsed.profiles[pid].upgrades || {}) }
      };
    }

    return {
      ...structuredClone(DEFAULT_MASTER),
      ...parsed,
      activeProfileId: activeId,
      adminEvent: { ...DEFAULT_MASTER.adminEvent, ...(parsed.adminEvent || {}) }
    };
  } catch (e) {
    return structuredClone(DEFAULT_MASTER);
  }
}

function saveState() {
  try {
    masterState.profiles[masterState.activeProfileId] = state;
    localStorage.setItem(MASTER_STORAGE_KEY, JSON.stringify(masterState));
  } catch (e) {
    // Ignore storage quota errors
  }
}

function switchProfile(profileId) {
  if (!masterState.profiles[profileId]) return;
  saveState();
  masterState.activeProfileId = profileId;
  state = masterState.profiles[profileId];
  saveState();
}

function createNewProfile(name, avatar) {
  const id = 'profile_' + Date.now();
  masterState.profiles[id] = createBlankProfile(id, name || 'Astral Seeker', avatar || '✨');
  switchProfile(id);
  return id;
}

function deleteProfile(profileId) {
  const keys = Object.keys(masterState.profiles);
  if (keys.length <= 1) return false;
  delete masterState.profiles[profileId];
  if (masterState.activeProfileId === profileId) {
    const nextId = Object.keys(masterState.profiles)[0];
    switchProfile(nextId);
  } else {
    saveState();
  }
  return true;
}

// ==========================================
// LUCK, BOOSTS & PROBABILITY ENGINE
// ==========================================
function getProfileBoostMultiplier() {
  return 1 + (state.profileBoostLevel || 0) * 1.0;
}

function getActiveAdminMultiplier() {
  const ev = masterState.adminEvent;
  if (ev && ev.active && Date.now() < ev.endsAt) {
    return Math.max(1, Number(ev.multiplier) || 1);
  }
  return 1;
}

function getCurrentLuck() {
  let base = 1 + (state.upgrades.luckLevel * 0.15);
  base *= getProfileBoostMultiplier();
  if (state.charmOwned) base *= 1.25;
  if (Date.now() < state.potionEndsAt) base *= 2.0;
  base *= getActiveAdminMultiplier();
  return base;
}

function getMultiRollCount() {
  return 10 + (state.upgrades.multiLevel * 2);
}

function getDustMultiplier() {
  return (1 + (state.upgrades.dustLevel * 0.15)) * (1 + (state.profileBoostLevel || 0) * 0.25);
}

function getItemSalvageValue(itemId) {
  const item = ITEM_MAP[itemId];
  const rarity = RARITY_MAP[item.rarity];
  return Math.max(1, Math.round(rarity.dust * getDustMultiplier()));
}

/**
 * Weighted 28-Tier RNG Roll Engine:
 * Evaluates from rarest (Universal I, 1 in 500Qd) down to Uncommon,
 * scaling each tier's probability by Total Luck.
 */
function rollSingleItem() {
  const luck = getCurrentLuck();
  const nonCommon = RARITIES.filter(r => r.id !== 'common').reverse();
  const roll = Math.random();
  let cumulative = 0;
  let chosenRarity = RARITY_MAP['common'];

  for (const r of nonCommon) {
    const prob = Math.min(0.45, (1 / r.denom) * luck);
    cumulative += prob;
    if (roll < cumulative) {
      chosenRarity = r;
      break;
    }
  }

  const pool = ITEMS.filter(i => i.rarity === chosenRarity.id);
  return pool[Math.floor(Math.random() * pool.length)];
}
