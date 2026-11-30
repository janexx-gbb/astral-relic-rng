/**
 * app.js — UI Rendering, Roll Execution, Profile Boosting UI,
 * Admin Console Controls, and Cosmic Particle Canvas.
 */

let isRolling = false;
let autoRollTimer = null;
let activeTab = 'inventory';

// ==========================================
// VISUAL EFFECTS & RECORDING
// ==========================================
function triggerRareEffects(rarity) {
  if (rarity.rank >= 5) {
    const flash = document.getElementById('screen-flash');
    flash.style.backgroundColor = rarity.color;
    flash.classList.remove('flash-active');
    void flash.offsetWidth;
    flash.classList.add('flash-active');
  }
  if (rarity.rank >= 6) {
    const wrapper = document.getElementById('app-wrapper');
    wrapper.classList.remove('shake-effect');
    void wrapper.offsetWidth;
    wrapper.classList.add('shake-effect');
  }
}

function recordPulls(pulledItems) {
  let bestNewItem = null;

  pulledItems.forEach(item => {
    state.totalRolls += 1;
    state.inventory[item.id] = (state.inventory[item.id] || 0) + 1;
    state.discovered[item.id] = true;

    const itemRank = RARITY_MAP[item.rarity].rank;
    const currentBestRank = state.bestPullId ? RARITY_MAP[ITEM_MAP[state.bestPullId].rarity].rank : 0;
    if (itemRank > currentBestRank) {
      state.bestPullId = item.id;
      bestNewItem = item;
    }

    state.history.unshift({
      itemId: item.id,
      rollNum: state.totalRolls
    });
  });

  if (state.history.length > 40) {
    state.history = state.history.slice(0, 40);
  }

  if (bestNewItem) {
    showToast(`New Record Pull: ${bestNewItem.name} (${RARITY_MAP[bestNewItem.rarity].name})!`, 'legendary');
  }

  saveState();
}

// ==========================================
// ROLL EXECUTION
// ==========================================
async function performRoll(count = 1, forcedItem = null) {
  if (isRolling && !forcedItem) return;
  isRolling = true;
  updateRollButtonsState();

  const skipAnim = document.getElementById('chk-skip-anim').checked || autoRollTimer !== null || !!forcedItem;
  const idleEl = document.getElementById('stage-idle');
  const singleEl = document.getElementById('stage-single');
  const multiEl = document.getElementById('stage-multi');
  const statusText = document.getElementById('altar-status-text');

  idleEl.classList.add('hidden');

  if (!skipAnim) {
    statusText.textContent = count === 1 ? 'Channeling starlight...' : `Summoning ${count} astral relics...`;
    singleEl.classList.remove('hidden');
    multiEl.classList.add('hidden');

    const ticks = count === 1 ? 6 : 8;
    for (let t = 0; t < ticks; t++) {
      const previewItem = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      const pRarity = RARITY_MAP[previewItem.rarity];
      sfx.playRollTick();
      singleEl.innerHTML = `
        <div class="w-full p-5 rounded-2xl border border-slate-700/80 bg-slate-900/80 flex flex-col items-center text-center opacity-80 scale-95 transition">
          <div class="text-[11px] font-mono uppercase tracking-widest text-slate-400 mb-2">Aligning Fate...</div>
          <div class="w-20 h-20 my-2 opacity-75">${getRelicSVG(previewItem.shape, pRarity.color)}</div>
          <div class="font-display font-bold text-base text-slate-300">${previewItem.name}</div>
        </div>
      `;
      await new Promise(r => setTimeout(r, 50));
    }
  }

  const results = [];
  if (forcedItem) {
    results.push(forcedItem);
  } else {
    for (let i = 0; i < count; i++) {
      results.push(rollSingleItem());
    }
  }

  recordPulls(results);

  let topItem = results[0];
  results.forEach(item => {
    if (RARITY_MAP[item.rarity].rank > RARITY_MAP[topItem.rarity].rank) {
      topItem = item;
    }
  });
  const topRarity = RARITY_MAP[topItem.rarity];

  sfx.playPull(topRarity.rank);
  triggerRareEffects(topRarity);

  if (results.length === 1) {
    multiEl.classList.add('hidden');
    singleEl.classList.remove('hidden');
    const item = results[0];
    const r = RARITY_MAP[item.rarity];
    const isTranscendent = r.group === 'transcendent';
    statusText.innerHTML = `Summoned <span style="color:${r.color}" class="font-bold">${item.name}</span>!`;

    singleEl.innerHTML = `
      <div style="border-color: ${r.color}; box-shadow: 0 0 28px ${r.bg}, inset 0 0 18px ${r.bg};"
           class="w-full p-5 sm:p-6 rounded-2xl border-2 bg-slate-950/90 flex flex-col items-center text-center animate-reveal relative overflow-hidden ${isTranscendent ? 'transcendent-glow' : ''}">
        <div class="absolute inset-0 pointer-events-none opacity-25" style="background: radial-gradient(circle at center, ${r.color}, transparent 70%);"></div>
        <span class="px-3 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider mb-2" style="background:${r.bg}; color:${r.color}; border:1px solid ${r.border}">
          ${r.name} • 1 in ${r.denomLabel}
        </span>
        <div class="relative w-24 h-24 sm:w-28 sm:h-28 my-2 flex items-center justify-center">
          ${r.rank >= 4 ? `<div class="absolute inset-0 rounded-full aura-ring" style="border: 2px solid ${r.color}"></div>` : ''}
          <div class="w-20 h-20 sm:w-24 sm:h-24 animate-float">${getRelicSVG(item.shape, r.color)}</div>
        </div>
        <h3 class="font-display text-xl sm:text-2xl font-bold text-white mt-1">${item.name}</h3>
        <p class="text-xs text-slate-300/90 mt-1.5 max-w-xs">${item.desc}</p>
        <div class="mt-3 text-[11px] font-mono text-slate-400">
          Owned: <span class="text-white font-bold">${state.inventory[item.id]}</span> • Salvage: <span class="text-amber-300">+${formatBigNumber(getItemSalvageValue(item.id))} ✦</span>
        </div>
      </div>
    `;
  } else {
    singleEl.classList.add('hidden');
    multiEl.classList.remove('hidden');
    statusText.innerHTML = `Batch Complete — Best Pull: <span style="color:${topRarity.color}" class="font-bold">${topItem.name} (${topRarity.name})</span>`;

    multiEl.innerHTML = results.map((item, idx) => {
      const r = RARITY_MAP[item.rarity];
      const isHigh = r.rank >= 4;
      return `
        <div style="animation-delay: ${skipAnim ? 0 : idx * 25}ms; border-color: ${r.border}; background: linear-gradient(160deg, rgba(15,23,42,0.92), ${r.bg}); ${isHigh ? `box-shadow: 0 0 18px ${r.bg};` : ''}"
             class="p-2.5 rounded-xl border flex flex-col items-center text-center animate-reveal relative">
          <span class="text-[9px] font-mono uppercase font-bold px-1.5 py-0.2 rounded" style="color:${r.color}; background: rgba(0,0,0,0.45)">
            ${r.name}
          </span>
          <div class="w-11 h-11 my-1.5">${getRelicSVG(item.shape, r.color)}</div>
          <div class="text-[11px] font-semibold text-white leading-tight line-clamp-1">${item.name}</div>
          <div class="text-[9px] font-mono text-slate-400 mt-0.5">1 in ${r.denomLabel}</div>
        </div>
      `;
    }).join('');
  }

  updateAllUI();

  // Pause Auto-Roll on Secret (rank 8) or higher
  if (autoRollTimer !== null && document.getElementById('chk-stop-rare').checked) {
    const hitSecretPlus = results.find(i => RARITY_MAP[i.rarity].rank >= 8);
    if (hitSecretPlus) {
      stopAutoRoll();
      const r = RARITY_MAP[hitSecretPlus.rarity];
      showToast(`Auto-Roll paused! You pulled ${hitSecretPlus.name} (${r.name})!`, 'mythic');
    }
  }

  isRolling = false;
  updateRollButtonsState();
}

// ==========================================
// AUTO-ROLL CONTROLLER
// ==========================================
function toggleAutoRoll() {
  if (autoRollTimer !== null) stopAutoRoll();
  else startAutoRoll();
}

function startAutoRoll() {
  if (autoRollTimer !== null) return;
  const speed = parseInt(document.getElementById('select-auto-speed').value, 10) || 350;
  document.getElementById('auto-dot').className = 'w-2 h-2 rounded-full bg-emerald-400 animate-ping';
  document.getElementById('auto-label').textContent = 'Stop';
  document.getElementById('btn-auto-roll').classList.add('border-emerald-500/70', 'bg-emerald-950/50', 'text-emerald-200');

  performRoll(1);
  autoRollTimer = setInterval(() => {
    if (!isRolling) performRoll(1);
  }, speed);
}

function stopAutoRoll() {
  if (autoRollTimer !== null) {
    clearInterval(autoRollTimer);
    autoRollTimer = null;
  }
  document.getElementById('auto-dot').className = 'w-2 h-2 rounded-full bg-slate-500';
  document.getElementById('auto-label').textContent = 'Auto';
  document.getElementById('btn-auto-roll').classList.remove('border-emerald-500/70', 'bg-emerald-950/50', 'text-emerald-200');
}

function updateRollButtonsState() {
  const disabled = isRolling && autoRollTimer === null;
  document.getElementById('btn-roll-one').disabled = disabled;
  document.getElementById('btn-roll-multi').disabled = disabled;
}

// ==========================================
// INVENTORY, CODEX & SHOP LOGIC
// ==========================================
function toggleLockItem(itemId) {
  if (state.locked[itemId]) {
    delete state.locked[itemId];
    showToast(`Unlocked ${ITEM_MAP[itemId].name}`);
  } else {
    state.locked[itemId] = true;
    showToast(`Locked ${ITEM_MAP[itemId].name}`);
  }
  saveState();
  renderInventory();
  updateDupePreview();
}

function salvageSingle(itemId) {
  if (state.locked[itemId]) {
    showToast('Unlock this relic before salvaging.', 'warn');
    return;
  }
  const count = state.inventory[itemId] || 0;
  if (count <= 0) return;

  const value = getItemSalvageValue(itemId);
  state.inventory[itemId] = count - 1;
  if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
  state.stardust += value;

  sfx.playSalvage();
  saveState();
  updateAllUI();
  showToast(`Salvaged 1x ${ITEM_MAP[itemId].name} for +${formatBigNumber(value)} ✦`);
}

function getUnlockedDuplicatesTotal() {
  let totalDust = 0;
  let totalItems = 0;
  for (const [itemId, qty] of Object.entries(state.inventory)) {
    if (!state.locked[itemId] && qty > 1 && ITEM_MAP[itemId]) {
      const dupes = qty - 1;
      totalItems += dupes;
      totalDust += dupes * getItemSalvageValue(itemId);
    }
  }
  return { totalDust, totalItems };
}

function salvageAllDuplicates() {
  const { totalDust, totalItems } = getUnlockedDuplicatesTotal();
  if (totalItems === 0) {
    showToast('No unlocked duplicate relics to salvage.');
    return;
  }

  for (const [itemId, qty] of Object.entries(state.inventory)) {
    if (!state.locked[itemId] && qty > 1) {
      state.inventory[itemId] = 1;
    }
  }

  state.stardust += totalDust;
  sfx.playSalvage();
  saveState();
  updateAllUI();
  showToast(`Salvaged ${totalItems} duplicates for +${formatBigNumber(totalDust)} ✦!`);
}

function getUpgradeConfigs() {
  const u = state.upgrades;
  return [
    {
      id: 'luckLevel',
      title: 'Astral Resonance',
      desc: 'Permanently increases base Luck multiplier by +0.15x per rank.',
      level: u.luckLevel,
      maxLevel: 50,
      cost: Math.round(75 * Math.pow(1.45, u.luckLevel)),
      statText: `Current: +${(u.luckLevel * 0.15).toFixed(2)}x Base Luck`,
      icon: '🍀'
    },
    {
      id: 'multiLevel',
      title: 'Starfall Array',
      desc: 'Increases Multi-Roll batch size by +2 summons per rank.',
      level: u.multiLevel,
      maxLevel: 15,
      cost: Math.round(150 * Math.pow(1.75, u.multiLevel)),
      statText: `Current: ${getMultiRollCount()}x Multi-Roll`,
      icon: '🌌'
    },
    {
      id: 'dustLevel',
      title: 'Celestial Alchemist',
      desc: 'Increases Stardust gained from salvaging relics by +15% per rank.',
      level: u.dustLevel,
      maxLevel: 30,
      cost: Math.round(100 * Math.pow(1.5, u.dustLevel)),
      statText: `Current: ${Math.round(getDustMultiplier() * 100)}% Salvage Yield`,
      icon: '✦'
    }
  ];
}

function buyUpgrade(upgradeId) {
  const cfg = getUpgradeConfigs().find(c => c.id === upgradeId);
  if (!cfg || cfg.level >= cfg.maxLevel) return;
  if (state.stardust < cfg.cost) {
    showToast('Not enough Stardust!', 'warn');
    return;
  }
  state.stardust -= cfg.cost;
  state.upgrades[upgradeId] += 1;
  sfx.playUpgrade();
  saveState();
  updateAllUI();
  showToast(`Upgraded ${cfg.title} to Rank ${state.upgrades[upgradeId]}!`);
}

function boostActiveProfile() {
  const cost = Math.round(500 * Math.pow(2.5, state.profileBoostLevel || 0));
  if (state.stardust < cost) {
    showToast(`Requires ${formatBigNumber(cost)} ✦ Stardust!`, 'warn');
    return;
  }
  state.stardust -= cost;
  state.profileBoostLevel = (state.profileBoostLevel || 0) + 1;
  sfx.playUpgrade();
  saveState();
  updateAllUI();
  renderProfilesModal();
  showToast(`Boosted ${state.name} to Boost Tier ${state.profileBoostLevel} (${getProfileBoostMultiplier().toFixed(1)}x Luck)!`, 'legendary');
}

function craftItem(type) {
  if (type === 'potion') {
    const cost = 120;
    if (state.stardust < cost) return showToast('Requires 120 ✦ Stardust!', 'warn');
    state.stardust -= cost;
    const now = Date.now();
    state.potionEndsAt = (state.potionEndsAt > now ? state.potionEndsAt : now) + 60000;
    sfx.playUpgrade();
    saveState();
    updateAllUI();
    showToast('Activated 2.0x Luck Potion (+60s)!');
  } else if (type === 'charm') {
    const cost = 1500;
    if (state.charmOwned || state.stardust < cost) return showToast('Requires 1,500 ✦ Stardust!', 'warn');
    state.stardust -= cost;
    state.charmOwned = true;
    sfx.playUpgrade();
    saveState();
    updateAllUI();
    showToast('Crafted Permanent Astral Charm (+25% Luck)!');
  } else if (type === 'fated_box') {
    const cost = 600;
    if (state.stardust < cost) return showToast('Requires 600 ✦ Stardust!', 'warn');
    state.stardust -= cost;
    const highPool = ITEMS.filter(i => RARITY_MAP[i.rarity].rank >= 4);
    const weights = highPool.map(i => (1 / RARITY_MAP[i.rarity].denom) * getCurrentLuck());
    const totalW = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * totalW;
    let chosen = highPool[0];
    for (let idx = 0; idx < highPool.length; idx++) {
      r -= weights[idx];
      if (r <= 0) { chosen = highPool[idx]; break; }
    }
    recordPulls([chosen]);
    const rarity = RARITY_MAP[chosen.rarity];
    sfx.playPull(rarity.rank);
    triggerRareEffects(rarity);
    saveState();
    updateAllUI();
    showToast(`Fated Reliquary opened: ${chosen.name} (${rarity.name})!`, 'legendary');
  }
}

// ==========================================
// UI RENDERING
// ==========================================
function updateAllUI() {
  // Header Profile Pill
  document.getElementById('header-profile-avatar').textContent = state.avatar || '🧙‍♂️';
  document.getElementById('header-profile-name').textContent = state.name || 'Traveler';
  document.getElementById('header-profile-boost').textContent = `Profile Boost: ${getProfileBoostMultiplier().toFixed(1)}x`;

  // Top Stats
  document.getElementById('stat-total-rolls').textContent = state.totalRolls.toLocaleString();
  document.getElementById('stat-luck').textContent = `${formatBigNumber(getCurrentLuck())}x`;
  document.getElementById('stat-stardust').textContent = formatBigNumber(state.stardust);
  document.getElementById('multi-count-label').textContent = getMultiRollCount();

  const bestEl = document.getElementById('stat-best-pull');
  if (state.bestPullId && ITEM_MAP[state.bestPullId]) {
    const bItem = ITEM_MAP[state.bestPullId];
    const bRar = RARITY_MAP[bItem.rarity];
    bestEl.textContent = `${bItem.name} (1/${bRar.denomLabel})`;
    bestEl.style.color = bRar.color;
  } else {
    bestEl.textContent = 'None yet';
    bestEl.style.color = '#94a3b8';
  }

  const charmBadge = document.getElementById('charm-badge');
  if (state.charmOwned) charmBadge.classList.remove('hidden');
  else charmBadge.classList.add('hidden');

  const totalOwned = Object.values(state.inventory).reduce((a, b) => a + b, 0);
  const discoveredCount = Object.keys(state.discovered).length;
  document.getElementById('tab-inv-count').textContent = formatBigNumber(totalOwned);
  document.getElementById('tab-codex-count').textContent = `${discoveredCount}/${ITEMS.length}`;

  updateDupePreview();
  renderHistory();
  renderInventory();
  renderCodex();
  renderShop();
}

function updateDupePreview() {
  const { totalDust } = getUnlockedDuplicatesTotal();
  document.getElementById('dupe-value-preview').textContent = `(+${formatBigNumber(totalDust)} ✦)`;
}

function renderHistory() {
  const listEl = document.getElementById('roll-history-list');
  if (state.history.length === 0) {
    listEl.innerHTML = `<div class="text-center text-xs text-slate-500 py-12">No summons recorded yet. Roll to begin!</div>`;
    return;
  }

  listEl.innerHTML = state.history.map(entry => {
    const item = ITEM_MAP[entry.itemId];
    if (!item) return '';
    const r = RARITY_MAP[item.rarity];
    return `
      <div class="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-slate-900/75 border border-slate-800/90 hover:border-slate-700 transition">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-7 h-7 flex-shrink-0">${getRelicSVG(item.shape, r.color)}</div>
          <div class="min-w-0">
            <div class="text-xs font-semibold text-white truncate">${item.name}</div>
            <div class="text-[10px] font-mono" style="color:${r.color}">${r.name} • 1 in ${r.denomLabel}</div>
          </div>
        </div>
        <span class="text-[10px] font-mono text-slate-500 flex-shrink-0">#${entry.rollNum}</span>
      </div>
    `;
  }).join('');
}

function renderInventory() {
  const grid = document.getElementById('inventory-grid');
  const filterGroup = document.getElementById('inv-filter-rarity').value;
  const sortBy = document.getElementById('inv-sort').value;

  let ownedEntries = Object.entries(state.inventory)
    .filter(([id, qty]) => qty > 0 && ITEM_MAP[id])
    .map(([id, qty]) => ({
      item: ITEM_MAP[id],
      rarity: RARITY_MAP[ITEM_MAP[id].rarity],
      qty
    }));

  if (filterGroup !== 'all') {
    ownedEntries = ownedEntries.filter(e => e.rarity.group === filterGroup);
  }

  ownedEntries.sort((a, b) => {
    if (sortBy === 'rarity-desc') return b.rarity.rank - a.rarity.rank || b.qty - a.qty;
    if (sortBy === 'rarity-asc') return a.rarity.rank - b.rarity.rank || b.qty - a.qty;
    if (sortBy === 'qty-desc') return b.qty - a.qty || b.rarity.rank - a.rarity.rank;
    return 0;
  });

  if (ownedEntries.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full text-center py-10 text-xs text-slate-400 bg-slate-900/40 rounded-xl border border-dashed border-slate-800">
        No relics match this filter yet. Keep rolling to expand your vault!
      </div>
    `;
    return;
  }

  grid.innerHTML = ownedEntries.map(({ item, rarity, qty }) => {
    const isLocked = !!state.locked[item.id];
    const isBest = state.bestPullId === item.id;
    const salvageVal = getItemSalvageValue(item.id);

    return `
      <div class="glass-card rounded-xl p-3 flex flex-col justify-between relative group" style="border-color: ${rarity.border}">
        <div class="flex items-center justify-between gap-1">
          <span class="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-950/80 text-slate-200 border border-slate-800">
            x${formatBigNumber(qty)}
          </span>
          <div class="flex items-center gap-1">
            ${isBest ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40" title="Best Pull Ever">👑</span>` : ''}
            <button onclick="toggleLockItem('${item.id}')" class="p-1 rounded-lg text-xs transition cursor-pointer ${isLocked ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800/80 text-slate-400 hover:text-white'}">
              ${isLocked ? '🔒' : '🔓'}
            </button>
          </div>
        </div>

        <div class="my-2.5 flex flex-col items-center text-center">
          <div class="w-14 h-14 mb-1.5 transition-transform group-hover:scale-110">${getRelicSVG(item.shape, rarity.color)}</div>
          <div class="text-xs font-bold text-white line-clamp-1">${item.name}</div>
          <div class="text-[10px] font-mono mt-0.5" style="color:${rarity.color}">${rarity.name}</div>
        </div>

        <button onclick="salvageSingle('${item.id}')" ${isLocked ? 'disabled' : ''}
          class="w-full py-1.5 px-2 rounded-lg text-[10px] font-mono font-semibold transition flex items-center justify-center gap-1
          ${isLocked ? 'bg-slate-900/50 text-slate-600 cursor-not-allowed' : 'bg-slate-800/90 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-slate-700/70 hover:border-amber-500/40 cursor-pointer'}">
          <span>Salvage 1</span>
          <span class="text-amber-400">+${formatBigNumber(salvageVal)}✦</span>
        </button>
      </div>
    `;
  }).join('');
}

function renderCodexCard(item) {
  const rarity = RARITY_MAP[item.rarity];
  const isFound = !!state.discovered[item.id];
  return `
    <div class="rounded-xl p-3 border flex flex-col items-center text-center transition ${isFound ? 'glass-card' : 'bg-slate-950/60 border-slate-800/70'}"
         style="${isFound ? `border-color:${rarity.border}` : ''}">
      <span class="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full mb-2"
            style="background:${isFound ? rarity.bg : 'rgba(30,41,59,0.5)'}; color:${isFound ? rarity.color : '#64748b'}">
        ${rarity.name} • 1/${rarity.denomLabel}
      </span>
      <div class="w-14 h-14 my-1 ${isFound ? '' : 'silhouette-icon'}">
        ${getRelicSVG(item.shape, isFound ? rarity.color : '#64748b')}
      </div>
      <div class="text-xs font-bold mt-1 ${isFound ? 'text-white' : 'text-slate-500'}">
        ${isFound ? item.name : '??? Undiscovered'}
      </div>
      <p class="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-snug">
        ${isFound ? item.desc : 'Continue summoning to reveal this relic.'}
      </p>
    </div>
  `;
}

function renderCodex() {
  const discoveredCount = Object.keys(state.discovered).length;
  const pct = Math.round((discoveredCount / ITEMS.length) * 100);

  document.getElementById('codex-progress-bar').style.width = `${pct}%`;
  document.getElementById('codex-progress-pct').textContent = `${pct}% (${discoveredCount}/${ITEMS.length})`;

  const baseItems = ITEMS.filter(i => RARITY_MAP[i.rarity].group === 'base');
  const transItems = ITEMS.filter(i => RARITY_MAP[i.rarity].group === 'transcendent');

  document.getElementById('codex-grid-base').innerHTML = baseItems.map(renderCodexCard).join('');
  document.getElementById('codex-grid-transcendent').innerHTML = transItems.map(renderCodexCard).join('');
}

function renderShop() {
  const upgGrid = document.getElementById('upgrades-grid');
  upgGrid.innerHTML = getUpgradeConfigs().map(cfg => {
    const isMax = cfg.level >= cfg.maxLevel;
    const canAfford = state.stardust >= cfg.cost;
    return `
      <div class="glass-card rounded-xl p-4 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between">
            <span class="text-xl">${cfg.icon}</span>
            <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Rank ${cfg.level}/${cfg.maxLevel}
            </span>
          </div>
          <h5 class="font-bold text-sm text-white mt-2">${cfg.title}</h5>
          <p class="text-xs text-slate-400 mt-1 leading-relaxed">${cfg.desc}</p>
          <div class="text-[11px] font-mono text-emerald-400 mt-2">${cfg.statText}</div>
        </div>

        <button onclick="buyUpgrade('${cfg.id}')" ${isMax || !canAfford ? 'disabled' : ''}
          class="mt-4 w-full py-2.5 px-3 rounded-xl text-xs font-bold font-mono transition cursor-pointer
          ${isMax ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : canAfford ? 'btn-cosmic text-white' : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'}">
          ${isMax ? 'MAX RANK REACHED' : `Upgrade • ${formatBigNumber(cfg.cost)} ✦`}
        </button>
      </div>
    `;
  }).join('');

  const craftGrid = document.getElementById('crafting-grid');
  const potionActive = Date.now() < state.potionEndsAt;
  craftGrid.innerHTML = `
    <div class="glass-card rounded-xl p-4 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between">
          <span class="text-xl">🧪</span>
          <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            ${potionActive ? 'ACTIVE' : '60s Boost'}
          </span>
        </div>
        <h5 class="font-bold text-sm text-white mt-2">Elixir of Starlight (2x Luck)</h5>
        <p class="text-xs text-slate-400 mt-1 leading-relaxed">Doubles your total Luck multiplier for 60 seconds. Stacking extends duration.</p>
      </div>
      <button onclick="craftItem('potion')" ${state.stardust < 120 ? 'disabled' : ''}
        class="mt-4 w-full py-2.5 px-3 rounded-xl text-xs font-bold font-mono transition cursor-pointer
        ${state.stardust >= 120 ? 'btn-celestial text-white' : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'}">
        Brew Potion • 120 ✦
      </button>
    </div>

    <div class="glass-card rounded-xl p-4 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between">
          <span class="text-xl">🧿</span>
          <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
            ${state.charmOwned ? 'CRAFTED' : 'Permanent'}
          </span>
        </div>
        <h5 class="font-bold text-sm text-white mt-2">Astral Lucky Charm</h5>
        <p class="text-xs text-slate-400 mt-1 leading-relaxed">A permanent talisman that multiplies your overall Luck by +25% forever.</p>
      </div>
      <button onclick="craftItem('charm')" ${state.charmOwned || state.stardust < 1500 ? 'disabled' : ''}
        class="mt-4 w-full py-2.5 px-3 rounded-xl text-xs font-bold font-mono transition cursor-pointer
        ${state.charmOwned ? 'bg-slate-800 text-amber-300/70 cursor-not-allowed' : state.stardust >= 1500 ? 'btn-cosmic text-white' : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'}">
        ${state.charmOwned ? 'TALISMAN EQUIPPED' : 'Craft Charm • 1,500 ✦'}
      </button>
    </div>

    <div class="glass-card rounded-xl p-4 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between">
          <span class="text-xl">🎁</span>
          <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
            Guaranteed Epic+
          </span>
        </div>
        <h5 class="font-bold text-sm text-white mt-2">Fated Reliquary</h5>
        <p class="text-xs text-slate-400 mt-1 leading-relaxed">Transmute Stardust directly into a guaranteed Epic or higher relic.</p>
      </div>
      <button onclick="craftItem('fated_box')" ${state.stardust < 600 ? 'disabled' : ''}
        class="mt-4 w-full py-2.5 px-3 rounded-xl text-xs font-bold font-mono transition cursor-pointer
        ${state.stardust >= 600 ? 'btn-cosmic text-white' : 'bg-slate-800/80 text-slate-500 border border-slate-700 cursor-not-allowed'}">
        Forge Reliquary • 600 ✦
      </button>
    </div>
  `;
}

// ==========================================
// MODALS: ODDS, PROFILES & BOOSTING, ADMIN
// ==========================================
function renderOddsModal() {
  const luck = getCurrentLuck();
  document.getElementById('modal-luck-display').textContent = `${formatBigNumber(luck)}x`;
  const body = document.getElementById('odds-table-body');

  const nonCommon = RARITIES.filter(r => r.id !== 'common');
  let nonCommonSum = 0;
  const effectiveMap = {};

  nonCommon.forEach(r => {
    const effProb = Math.min(0.45, (1 / r.denom) * luck);
    effectiveMap[r.id] = effProb;
    nonCommonSum += effProb;
  });
  effectiveMap['common'] = Math.max(0.01, 1 - nonCommonSum);

  body.innerHTML = RARITIES.map(r => {
    const effPct = effectiveMap[r.id] * 100;
    const effDenom = Math.max(1, 1 / effectiveMap[r.id]);
    const tierItems = ITEMS.filter(i => i.rarity === r.id).map(i => state.discovered[i.id] ? i.name : '???').join(', ');

    return `
      <div class="p-3 rounded-xl bg-slate-900/80 border flex flex-col sm:flex-row sm:items-center justify-between gap-2" style="border-color:${r.border}">
        <div>
          <div class="flex items-center gap-2">
            <span class="font-bold text-sm" style="color:${r.color}">${r.name}</span>
            <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-300">Base: 1 in ${r.denomLabel}</span>
          </div>
          <div class="text-[11px] text-slate-400 mt-1">Relics: ${tierItems}</div>
        </div>
        <div class="text-left sm:text-right flex-shrink-0">
          <div class="font-mono text-xs font-bold text-white">Effective: ~1 in ${formatBigNumber(effDenom)}</div>
          <div class="font-mono text-[11px] text-emerald-400">${effPct < 0.0001 ? effPct.toExponential(2) : effPct.toFixed(4)}%</div>
        </div>
      </div>
    `;
  }).join('');
}

function renderProfilesModal() {
  const body = document.getElementById('profiles-modal-body');
  const boostCost = Math.round(500 * Math.pow(2.5, state.profileBoostLevel || 0));
  const avatars = ['🧙‍♂️', '🦊', '👑', '🌌', '⚔️', '🐉', '🔮', '🌠'];

  const profilesListHtml = Object.values(masterState.profiles).map(p => {
    const isActive = p.id === masterState.activeProfileId;
    const pMult = (1 + (p.profileBoostLevel || 0) * 1.0).toFixed(1);
    return `
      <div class="p-3 rounded-xl border flex items-center justify-between gap-3 ${isActive ? 'bg-indigo-950/50 border-indigo-400' : 'bg-slate-900/75 border-slate-800'}">
        <div class="flex items-center gap-3">
          <span class="text-2xl">${p.avatar}</span>
          <div>
            <div class="flex items-center gap-2">
              <span class="font-bold text-sm text-white">${p.name}</span>
              ${isActive ? '<span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200">ACTIVE</span>' : ''}
            </div>
            <div class="text-[11px] font-mono text-slate-400">
              Rolls: ${p.totalRolls.toLocaleString()} • Boost: <span class="text-emerald-400">${pMult}x</span> • Dust: <span class="text-amber-300">${formatBigNumber(p.stardust)}✦</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-1.5">
          ${!isActive ? `<button onclick="handleSwitchProfile('${p.id}')" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer">Switch</button>` : ''}
          ${Object.keys(masterState.profiles).length > 1 ? `<button onclick="handleDeleteProfile('${p.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/80 text-xs text-rose-300 cursor-pointer">🗑️</button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  body.innerHTML = `
    <!-- Active Profile Boosting Card -->
    <div class="p-4 rounded-xl bg-gradient-to-r from-indigo-950/70 to-purple-950/70 border border-indigo-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div class="text-xs font-mono uppercase text-indigo-300 font-bold">Profile Ascension Boost</div>
        <h4 class="text-base font-bold text-white mt-0.5">${state.avatar} ${state.name} — Tier ${state.profileBoostLevel || 0}</h4>
        <p class="text-xs text-slate-300 mt-1">
          Current Profile Bonus: <span class="text-emerald-400 font-mono font-bold">${getProfileBoostMultiplier().toFixed(1)}x Luck</span> &amp; <span class="text-amber-300 font-mono font-bold">+${(state.profileBoostLevel || 0) * 25}% Stardust</span>
        </p>
      </div>
      <button onclick="boostActiveProfile()" ${state.stardust < boostCost ? 'disabled' : ''}
        class="px-4 py-2.5 rounded-xl text-xs font-bold font-mono transition cursor-pointer flex-shrink-0
        ${state.stardust >= boostCost ? 'btn-cosmic text-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">
        ⚡ Boost Profile • ${formatBigNumber(boostCost)} ✦
      </button>
    </div>

    <!-- Switch / Manage Profiles -->
    <div>
      <h5 class="text-xs font-display font-bold uppercase tracking-wider text-slate-300 mb-2">Saved Profiles</h5>
      <div class="space-y-2">${profilesListHtml}</div>
    </div>

    <!-- Create New Profile -->
    <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5">
      <div class="text-xs font-semibold text-slate-200">Create New Profile</div>
      <div class="flex flex-wrap items-center gap-2">
        <select id="new-profile-avatar" class="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm">
          ${avatars.map(a => `<option value="${a}">${a}</option>`).join('')}
        </select>
        <input id="new-profile-name" type="text" maxlength="18" placeholder="Enter profile name..." class="flex-1 min-w-[140px] bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500" />
        <button onclick="handleCreateProfile()" class="px-4 py-2 rounded-lg btn-celestial text-xs font-bold text-white cursor-pointer">+ Create</button>
      </div>
    </div>
  `;
}

function handleSwitchProfile(id) {
  stopAutoRoll();
  switchProfile(id);
  updateAllUI();
  renderProfilesModal();
  showToast(`Switched to profile: ${state.name}`);
}

function handleCreateProfile() {
  const nameInput = document.getElementById('new-profile-name');
  const avatarInput = document.getElementById('new-profile-avatar');
  const name = nameInput.value.trim() || `Traveler #${Object.keys(masterState.profiles).length + 1}`;
  stopAutoRoll();
  createNewProfile(name, avatarInput.value);
  updateAllUI();
  renderProfilesModal();
  showToast(`Created & switched to ${name}!`);
}

function handleDeleteProfile(id) {
  if (deleteProfile(id)) {
    updateAllUI();
    renderProfilesModal();
    showToast('Profile deleted.');
  }
}

function renderAdminModal() {
  const body = document.getElementById('admin-modal-body');
  const ev = masterState.adminEvent;
  const isEventRunning = ev.active && Date.now() < ev.endsAt;

  body.innerHTML = `
    <!-- 1. Global Admin Luck Event -->
    <div class="p-4 rounded-xl bg-slate-900/90 border border-amber-500/40 space-y-3">
      <div class="flex items-center justify-between">
        <h4 class="text-sm font-bold text-amber-300">⚡ Admin Luck Event Controller</h4>
        <span class="text-[11px] font-mono px-2 py-0.5 rounded ${isEventRunning ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}">
          ${isEventRunning ? `ACTIVE (${formatBigNumber(ev.multiplier)}x)` : 'INACTIVE'}
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input id="admin-ev-name" type="text" value="${ev.name || 'Cosmic Convergence'}" placeholder="Event Name" class="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white" />
        <select id="admin-ev-mult" class="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-emerald-300">
          <option value="100">100x Luck</option>
          <option value="10000">10,000x Luck</option>
          <option value="1000000" selected>1,000,000x (1M) Luck</option>
          <option value="1000000000">1,000,000,000x (1B) Luck</option>
          <option value="1000000000000">1,000,000,000,000x (1T) Luck</option>
          <option value="1000000000000000">1,000,000,000,000,000x (1Qd) Luck</option>
        </select>
        <select id="admin-ev-dur" class="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200">
          <option value="60">1 Minute</option>
          <option value="300" selected>5 Minutes</option>
          <option value="900">15 Minutes</option>
          <option value="3600">1 Hour</option>
        </select>
      </div>

      <div class="flex items-center gap-2">
        <button onclick="adminStartEvent()" class="flex-1 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white cursor-pointer">
          🚀 Start / Update Luck Event
        </button>
        <button onclick="adminStopEvent()" class="px-4 py-2 rounded-lg bg-slate-800 hover:bg-rose-900 text-xs font-semibold text-rose-200 cursor-pointer">
          Stop Event
        </button>
      </div>
    </div>

    <!-- 2. Profile Boost & Currency Injection -->
    <div class="p-4 rounded-xl bg-slate-900/90 border border-indigo-500/40 space-y-3">
      <h4 class="text-sm font-bold text-indigo-300">👤 Profile Boost &amp; Stardust Tools (${state.name})</h4>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button onclick="adminAddDust(1e6)" class="py-2 px-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs font-mono text-amber-300 hover:text-white cursor-pointer">+1M ✦</button>
        <button onclick="adminAddDust(1e12)" class="py-2 px-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs font-mono text-amber-300 hover:text-white cursor-pointer">+1T ✦</button>
        <button onclick="adminAddDust(1e16)" class="py-2 px-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-xs font-mono text-amber-300 hover:text-white cursor-pointer">+10Qd ✦</button>
        <button onclick="adminBoostProfile(5)" class="py-2 px-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs font-mono font-bold text-white cursor-pointer">+5 Profile Boost</button>
      </div>
    </div>

    <!-- 3. Force Spawn Any Relic -->
    <div class="p-4 rounded-xl bg-slate-900/90 border border-purple-500/40 space-y-3">
      <h4 class="text-sm font-bold text-purple-300">✨ Force Summon Any Relic</h4>
      <div class="flex flex-wrap gap-2">
        <select id="admin-spawn-item" class="flex-1 min-w-[200px] bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white">
          ${ITEMS.map(i => `<option value="${i.id}">[${RARITY_MAP[i.rarity].name} — 1 in ${RARITY_MAP[i.rarity].denomLabel}] ${i.name}</option>`).reverse().join('')}
        </select>
        <button onclick="adminForceSpawn()" class="px-4 py-2 rounded-lg btn-cosmic text-xs font-bold text-white cursor-pointer">
          Spawn Pull
        </button>
      </div>
    </div>
  `;
}

function adminStartEvent() {
  const name = document.getElementById('admin-ev-name').value.trim() || 'Admin Luck Event';
  const mult = Number(document.getElementById('admin-ev-mult').value) || 1000000;
  const durSec = Number(document.getElementById('admin-ev-dur').value) || 300;

  masterState.adminEvent = {
    active: true,
    name,
    multiplier: mult,
    endsAt: Date.now() + durSec * 1000
  };
  saveState();
  updateAllUI();
  renderAdminModal();
  showToast(`⚡ Admin Event Started: ${name} (${formatBigNumber(mult)}x Luck)!`, 'legendary');
}

function adminStopEvent() {
  masterState.adminEvent.active = false;
  masterState.adminEvent.endsAt = 0;
  saveState();
  updateAllUI();
  renderAdminModal();
  showToast('Admin Luck Event ended.');
}

function adminAddDust(amount) {
  state.stardust += amount;
  saveState();
  updateAllUI();
  showToast(`Admin added +${formatBigNumber(amount)} ✦ Stardust!`);
}

function adminBoostProfile(levels) {
  state.profileBoostLevel = (state.profileBoostLevel || 0) + levels;
  saveState();
  updateAllUI();
  renderAdminModal();
  showToast(`Admin boosted ${state.name} by +${levels} tiers (${getProfileBoostMultiplier().toFixed(1)}x)!`, 'legendary');
}

function adminForceSpawn() {
  const itemId = document.getElementById('admin-spawn-item').value;
  const item = ITEM_MAP[itemId];
  if (!item) return;
  document.getElementById('modal-admin').classList.add('hidden');
  document.getElementById('modal-admin').classList.remove('flex');
  performRoll(1, item);
}

// ==========================================
// TOASTS, LIVE TIMERS & COSMIC CANVAS
// ==========================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  const styles = {
    info: 'bg-slate-900/95 border-indigo-500/50 text-slate-100',
    warn: 'bg-amber-950/95 border-amber-500/60 text-amber-200',
    legendary: 'bg-slate-900/95 border-amber-400 text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.3)]',
    mythic: 'bg-slate-900/95 border-rose-400 text-rose-200 shadow-[0_0_24px_rgba(251,113,133,0.4)]'
  };
  el.className = `px-3.5 py-2.5 rounded-xl border text-xs font-medium shadow-xl backdrop-blur-md transition-all duration-300 transform translate-y-2 opacity-0 ${styles[type] || styles.info}`;
  el.textContent = message;
  container.appendChild(el);

  requestAnimationFrame(() => el.classList.remove('translate-y-2', 'opacity-0'));
  setTimeout(() => {
    el.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

// Live Ticker for Potions & Admin Luck Events
setInterval(() => {
  const now = Date.now();

  // Potion timer
  const badge = document.getElementById('potion-badge');
  const timerText = document.getElementById('potion-timer-text');
  if (state.potionEndsAt > now) {
    const secs = Math.ceil((state.potionEndsAt - now) / 1000);
    badge.classList.remove('hidden');
    timerText.classList.remove('hidden');
    timerText.textContent = `🍀 Potion: ${secs}s`;
  } else if (!badge.classList.contains('hidden')) {
    badge.classList.add('hidden');
    timerText.classList.add('hidden');
    updateAllUI();
  }

  // Admin event timer
  const ev = masterState.adminEvent;
  const banner = document.getElementById('admin-event-banner');
  if (ev && ev.active && ev.endsAt > now) {
    const rem = Math.ceil((ev.endsAt - now) / 1000);
    const mins = String(Math.floor(rem / 60)).padStart(2, '0');
    const secs = String(rem % 60).padStart(2, '0');
    banner.classList.remove('hidden');
    document.getElementById('admin-event-title').textContent = `⚡ ${ev.name.toUpperCase()} ACTIVE`;
    document.getElementById('admin-event-mult').textContent = `${formatBigNumber(ev.multiplier)}x LUCK`;
    document.getElementById('admin-event-timer').textContent = `${mins}:${secs}`;
    document.getElementById('stat-luck').textContent = `${formatBigNumber(getCurrentLuck())}x`;
  } else if (ev && ev.active) {
    ev.active = false;
    banner.classList.add('hidden');
    saveState();
    updateAllUI();
  }
}, 500);

function initCosmicCanvas() {
  const canvas = document.getElementById('cosmic-canvas');
  const ctx = canvas.getContext('2d');
  let stars = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(130, Math.floor((canvas.width * canvas.height) / 11000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.3,
      alpha: Math.random() * 0.7 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      driftY: -(Math.random() * 0.15 + 0.03),
      hue: Math.random() > 0.7 ? '#a5f3fc' : (Math.random() > 0.5 ? '#c7d2fe' : '#ffffff')
    }));
  }

  window.addEventListener('resize', resize);
  resize();

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      s.alpha += s.twinkleSpeed;
      if (s.alpha > 0.95 || s.alpha < 0.15) s.twinkleSpeed *= -1;
      s.y += s.driftY;
      if (s.y < 0) s.y = canvas.height;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.hue;
      ctx.globalAlpha = Math.max(0.1, Math.min(1, s.alpha));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  }
  animate();
}

// ==========================================
// INITIALIZATION & EVENT BINDINGS
// ==========================================
window.onload = function () {
  initCosmicCanvas();
  updateAllUI();

  document.getElementById('btn-roll-one').addEventListener('click', () => performRoll(1));
  document.getElementById('btn-roll-multi').addEventListener('click', () => performRoll(getMultiRollCount()));
  document.getElementById('btn-auto-roll').addEventListener('click', toggleAutoRoll);

  document.getElementById('select-auto-speed').addEventListener('change', () => {
    if (autoRollTimer !== null) { stopAutoRoll(); startAutoRoll(); }
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !['BUTTON', 'SELECT', 'INPUT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      if (!isRolling && autoRollTimer === null) performRoll(1);
    }
    if (e.ctrlKey && e.shiftKey && e.code === 'KeyA') {
      e.preventDefault();
      renderAdminModal();
      const m = document.getElementById('modal-admin');
      m.classList.remove('hidden');
      m.classList.add('flex');
    }
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('bg-indigo-600', 'text-white', 'shadow-lg', 'shadow-indigo-600/25');
        b.classList.add('bg-slate-800/70', 'text-slate-300');
      });
      btn.classList.add('bg-indigo-600', 'text-white', 'shadow-lg', 'shadow-indigo-600/25');
      btn.classList.remove('bg-slate-800/70', 'text-slate-300');

      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById(`panel-${activeTab}`).classList.remove('hidden');
    });
  });

  document.getElementById('inv-filter-rarity').addEventListener('change', renderInventory);
  document.getElementById('inv-sort').addEventListener('change', renderInventory);
  document.getElementById('btn-salvage-dupes').addEventListener('click', salvageAllDuplicates);

  document.getElementById('btn-sound').addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    document.querySelectorAll('.sound-icon').forEach(el => el.textContent = sfx.enabled ? '🔊' : '🔇');
    showToast(sfx.enabled ? 'Audio Effects Enabled' : 'Audio Effects Muted');
  });

  // Odds Modal
  document.getElementById('btn-odds').addEventListener('click', () => {
    renderOddsModal();
    const m = document.getElementById('modal-odds');
    m.classList.remove('hidden');
    m.classList.add('flex');
  });
  document.getElementById('btn-close-odds').addEventListener('click', () => {
    const m = document.getElementById('modal-odds');
    m.classList.add('hidden');
    m.classList.remove('flex');
  });

  // Profiles Modal
  document.getElementById('btn-open-profiles').addEventListener('click', () => {
    renderProfilesModal();
    const m = document.getElementById('modal-profiles');
    m.classList.remove('hidden');
    m.classList.add('flex');
  });
  document.getElementById('btn-close-profiles').addEventListener('click', () => {
    const m = document.getElementById('modal-profiles');
    m.classList.add('hidden');
    m.classList.remove('flex');
  });

  // Admin Modal
  document.getElementById('btn-open-admin').addEventListener('click', () => {
    renderAdminModal();
    const m = document.getElementById('modal-admin');
    m.classList.remove('hidden');
    m.classList.add('flex');
  });
  document.getElementById('btn-close-admin').addEventListener('click', () => {
    const m = document.getElementById('modal-admin');
    m.classList.add('hidden');
    m.classList.remove('flex');
  });

  // Reset Profile Modal
  document.getElementById('btn-reset-save').addEventListener('click', () => {
    const m = document.getElementById('modal-reset');
    m.classList.remove('hidden');
    m.classList.add('flex');
  });
  document.getElementById('btn-cancel-reset').addEventListener('click', () => {
    const m = document.getElementById('modal-reset');
    m.classList.add('hidden');
    m.classList.remove('flex');
  });
  document.getElementById('btn-confirm-reset').addEventListener('click', () => {
    stopAutoRoll();
    const id = masterState.activeProfileId;
    const oldName = state.name;
    const oldAvatar = state.avatar;
    masterState.profiles[id] = createBlankProfile(id, oldName, oldAvatar);
    state = masterState.profiles[id];
    saveState();
    updateAllUI();
    document.getElementById('stage-single').classList.add('hidden');
    document.getElementById('stage-multi').classList.add('hidden');
    document.getElementById('stage-idle').classList.remove('hidden');
    const m = document.getElementById('modal-reset');
    m.classList.add('hidden');
    m.classList.remove('flex');
    showToast(`Profile "${oldName}" has been reset.`);
  });
};
