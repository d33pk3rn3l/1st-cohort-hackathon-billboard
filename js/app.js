import { audio } from './audio.js';
import { CashRain } from './cash-rain.js';
import { initShrineTab } from './tab-shrine.js';
import { initZerogTab } from './tab-zerog.js';
import { initY2kTab } from './tab-y2k.js';

export const REPO_EDIT_URL =
  'https://github.com/d33pk3rn3l/1st-cohort-hackathon-billboard/edit/main/data/wins.json';

export function formatCHF(amount) {
  return `${Math.round(amount).toLocaleString('en-US')} CHF`;
}

export function formatNumber(n, decimals = 0) {
  return Number(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function escapeHTML(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function inferIcon(win) {
  if (win.icon && typeof win.icon === 'string') return win.icon.toLowerCase();
  const hay = `${win.event || ''} ${win.project || ''}`.toLowerCase();
  if (hay.includes('wash') || hay.includes('starlab')) return 'washer';
  if (hay.includes('checkpoint #3') || hay.includes('beacon')) return 'beacon';
  if (hay.includes('checkpoint #5') || hay.includes('trophy')) return 'trophy';
  if (hay.includes('opta') || hay.includes('sat')) return 'satellite';
  if (hay.includes('liftoff') || hay.includes('zodipol')) return 'rocket';
  return 'coin';
}

export function iconEmoji(icon) {
  switch (icon) {
    case 'rocket':
      return '🚀';
    case 'beacon':
      return '📡';
    case 'satellite':
      return '🛰️';
    case 'trophy':
      return '🏆';
    case 'washer':
      return '🫧';
    case 'bolt':
      return '🔩';
    case 'planet':
      return '🪐';
    default:
      return '💸';
  }
}

export function showToast(msg) {
  let el = document.getElementById('app-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'app-toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2200);
}

const VALID_TABS = new Set(['shrine', 'zerog', 'y2k']);

function getInitialTab() {
  const hash = (window.location.hash || '').replace('#', '').toLowerCase();
  if (VALID_TABS.has(hash)) return hash;
  return 'shrine';
}

async function bootstrap() {
  const rainCanvas = document.getElementById('cash-rain-canvas');
  const rain = new CashRain(rainCanvas);

  let wins = [];
  try {
    const res = await fetch('./data/wins.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    wins = await res.json();
    if (!Array.isArray(wins)) throw new Error('wins.json is not an array');
  } catch (err) {
    console.error('Failed to load ./data/wins.json:', err);
    document.getElementById('load-error').hidden = false;
    return;
  }

  const normalizedWins = wins.map((w, idx) => ({
    id: w.id || `win-${idx + 1}`,
    event: w.event || 'Hackathon Win',
    project: w.project || 'Mystery Payload',
    amount: Number(w.amount) || 0,
    currency: w.currency || 'CHF',
    date: w.date || null,
    icon: inferIcon(w),
    team: Array.isArray(w.team) ? w.team : [],
    note: w.note || '',
    link: w.link || null,
  }));

  const totalCHF = normalizedWins.reduce((sum, w) => sum + w.amount, 0);
  const projectCount = new Set(normalizedWins.map((w) => w.project.toLowerCase())).size;

  const state = {
    wins: normalizedWins,
    totalCHF,
    winCount: normalizedWins.length,
    projectCount,
    rain,
    audio,
    formatCHF,
    formatNumber,
    escapeHTML,
    iconEmoji,
    showToast,
    repoEditUrl: REPO_EDIT_URL,
  };

  // Update header total pill
  const headerTotalEl = document.getElementById('header-total-value');
  if (headerTotalEl) {
    headerTotalEl.textContent = formatCHF(totalCHF);
  }

  // Initialize all three tabs
  const controllers = {
    shrine: initShrineTab(document.getElementById('panel-shrine'), state),
    zerog: initZerogTab(document.getElementById('panel-zerog'), state),
    y2k: initY2kTab(document.getElementById('panel-y2k'), state),
  };

  let activeTab = null;

  function setTab(tabName, updateHash = true) {
    if (!VALID_TABS.has(tabName)) tabName = 'shrine';
    if (activeTab === tabName) return;

    const prev = activeTab;
    activeTab = tabName;

    document.body.classList.remove('mode-shrine', 'mode-zerog', 'mode-y2k');
    document.body.classList.add(`mode-${tabName}`);

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const isMatch = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      const isMatch = panel.dataset.panel === tabName;
      panel.classList.toggle('is-active', isMatch);
      panel.hidden = !isMatch;
    });

    if (prev && controllers[prev]?.onDeactivate) {
      controllers[prev].onDeactivate();
    }
    if (controllers[tabName]?.onActivate) {
      controllers[tabName].onActivate();
    }

    if (updateHash && window.location.hash !== `#${tabName}`) {
      window.history.replaceState(null, '', `#${tabName}`);
    }
  }

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTab(btn.dataset.tab, true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.getElementById('brand-home')?.addEventListener('click', (e) => {
    e.preventDefault();
    setTab('shrine', true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('hashchange', () => {
    setTab(getInitialTab(), false);
  });

  // Global Make It Rain button
  document.getElementById('btn-make-rain')?.addEventListener('click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rain.burst(42, rect.left + rect.width / 2, rect.bottom + 10);
    rain.burst(28, window.innerWidth * 0.5, window.innerHeight * 0.16);
    audio.chaChing();
  });

  // Global SFX toggle
  const sfxBtn = document.getElementById('btn-sfx-toggle');
  const sfxIcon = document.getElementById('sfx-icon');
  const sfxLabel = document.getElementById('sfx-label');
  sfxBtn?.addEventListener('click', () => {
    const next = audio.setEnabled(!audio.isEnabled());
    sfxBtn.setAttribute('aria-pressed', String(next));
    sfxIcon.textContent = next ? '🔊' : '🔇';
    sfxLabel.textContent = next ? 'SFX On' : 'SFX Off';
    showToast(next ? 'Retro SFX enabled' : 'SFX muted');
  });

  // Activate initial tab and welcome mini cash burst
  setTab(getInitialTab(), false);
  setTimeout(() => {
    rain.burst(24, window.innerWidth * 0.5, 40);
  }, 350);
}

bootstrap();
