/* DockHub: app state, defaults, tags, recent links, user preferences and localStorage persistence */

const B = (t, u, tags) => (tags && tags.length ? { id: uid(), title: t, url: u, tags } : { id: uid(), title: t, url: u });
const DEF = [
  { id: uid(), name: 'Google Suite', icon: 'svg:globe', open: true, items: [B('Gmail', 'https://mail.google.com'), B('Drive', 'https://drive.google.com'), B('Calendar', 'https://calendar.google.com'), B('Docs', 'https://docs.google.com'), B('YouTube', 'https://youtube.com')] },
  { id: uid(), name: 'AI Tools', icon: 'svg:cpu', open: true, items: [B('Claude', 'https://claude.ai'), B('ChatGPT', 'https://chatgpt.com'), B('Gemini', 'https://gemini.google.com'), B('Perplexity', 'https://perplexity.ai')] },
  { id: uid(), name: 'Social Media', icon: 'svg:message', open: true, items: [B('X', 'https://x.com'), B('LinkedIn', 'https://linkedin.com'), B('Reddit', 'https://reddit.com'), B('Instagram', 'https://instagram.com')] },
  { id: uid(), name: 'Work / Dev', icon: 'svg:terminal', open: true, items: [B('GitHub', 'https://github.com'), B('Stack Overflow', 'https://stackoverflow.com'), B('Notion', 'https://notion.so'), B('Figma', 'https://figma.com')] }
];

const SEARCH_ENGINES = {
  google: { id: 'google', name: 'Google', prefix: 'g:', url: q => 'https://www.google.com/search?q=' + encodeURIComponent(q) },
  ddg: { id: 'ddg', name: 'DuckDuckGo', prefix: 'ddg:', url: q => 'https://duckduckgo.com/?q=' + encodeURIComponent(q) },
  perplexity: { id: 'perplexity', name: 'Perplexity', prefix: 'p:', url: q => 'https://www.perplexity.ai/search?q=' + encodeURIComponent(q) },
  bing: { id: 'bing', name: 'Bing', prefix: 'b:', url: q => 'https://www.bing.com/search?q=' + encodeURIComponent(q) },
  github: { id: 'github', name: 'GitHub', prefix: 'gh:', url: q => 'https://github.com/search?q=' + encodeURIComponent(q) },
  youtube: { id: 'youtube', name: 'YouTube', prefix: 'yt:', url: q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q) }
};

const ACCENTS = {
  vermilion: { id: 'vermilion', name: 'Vermilion', dark: '#F07040', light: '#B93B14' },
  cobalt: { id: 'cobalt', name: 'Cobalt', dark: '#609BFF', light: '#1D4ED8' },
  forest: { id: 'forest', name: 'Forest', dark: '#34D399', light: '#0F766E' },
  amber: { id: 'amber', name: 'Amber', dark: '#F59E0B', light: '#9A4800' }
};

const rd = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const cp = o => JSON.parse(JSON.stringify(o));

const PREFS_KEY = 'dockhub_prefs';
const savedPrefs = rd(PREFS_KEY) || {};

let S = {
  cats: cp(DEF),
  dark: true,
  accent: ACCENTS[savedPrefs.accent] ? savedPrefs.accent : 'vermilion',
  searchEngine: SEARCH_ENGINES[savedPrefs.searchEngine] ? savedPrefs.searchEngine : 'google',
  clock24: !!savedPrefs.clock24,
  showGuide: savedPrefs.showGuide !== false,
  recent: [],
  user: null,
  syncState: 'local',
  syncError: '',
  loadingCloud: false
};
let q = '';
let activeTag = '';

const dk = u => u ? 'dockhub_u_' + u.email : 'dockhub';
const rk = u => 'dockhub_recent_' + (u ? u.email : 'guest');

function loadRecent(u) {
  const r = rd(rk(u));
  S.recent = Array.isArray(r) ? r.slice(0, 6) : [];
}

function recordRecent(bmId) {
  if (!bmId) return;
  S.recent = [bmId, ...S.recent.filter(id => id !== bmId)].slice(0, 6);
  wr(rk(S.user), S.recent);
}

function clearRecent() {
  S.recent = [];
  wr(rk(S.user), []);
}

function getRecentItems() {
  const byId = new Map();
  for (const c of S.cats) {
    for (const i of c.items) byId.set(i.id, { c, i });
  }
  return S.recent.map(id => byId.get(id)).filter(Boolean);
}

function parseTags(raw) {
  if (Array.isArray(raw)) raw = raw.join(',');
  const out = [];
  const seen = new Set();
  for (const part of String(raw || '').split(',')) {
    const clean = part.trim().replace(/^#+/, '').toLowerCase().slice(0, 24);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= 6) break;
    }
  }
  return out;
}

function getAllTags() {
  const counts = new Map();
  for (const c of S.cats) {
    for (const i of c.items) {
      if (!Array.isArray(i.tags)) continue;
      for (const t of i.tags) {
        const clean = String(t).trim().toLowerCase();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      }
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function load(u) {
  S.user = u;
  const d = rd(dk(u));
  S.cats = d && d.cats ? d.cats : cp(DEF);
  if (d && typeof d.dark === 'boolean') S.dark = d.dark;
  loadRecent(u);
  S.syncState = u ? 'synced' : 'local';
  S.syncError = '';
  S.loadingCloud = false;
}
const save = () => {
  wr(dk(S.user), { cats: S.cats, dark: S.dark });
  sync();
};
const savePrefs = () => {
  wr(PREFS_KEY, { accent: S.accent, searchEngine: S.searchEngine, clock24: S.clock24, showGuide: S.showGuide });
};

function resolveWebSearch(raw) {
  const txt = String(raw || '').trim();
  for (const eng of Object.values(SEARCH_ENGINES)) {
    const rx = new RegExp('^' + eng.prefix.replace(':', '\\:') + '\\s*(.+)$', 'i');
    const m = txt.match(rx);
    if (m && m[1].trim()) {
      const term = m[1].trim();
      return { engine: eng, query: term, url: eng.url(term) };
    }
  }
  const active = SEARCH_ENGINES[S.searchEngine] || SEARCH_ENGINES.google;
  return { engine: active, query: txt, url: active.url(txt) };
}

load(null);
