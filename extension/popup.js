const DEFAULT_DOCK_URL = 'https://dock-hub.vercel.app';
const SUPABASE_URL = 'https://rtdhwjkpdowprwwpoord.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_LFFLmBtG-adRQVqrE2s_Pg_z_o1sOZO';

const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
const storeGet = defaults => hasChrome ? chrome.storage.local.get(defaults) : Promise.resolve(defaults);
const storeSet = vals => hasChrome ? chrome.storage.local.set(vals) : Promise.resolve();
const storeRem = key => hasChrome ? chrome.storage.local.remove(key) : Promise.resolve();
const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9);

function normalizeUrl(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return '';
  const withProto = /^https?:\/\//i.test(txt) ? txt : 'https://' + txt;
  try {
    const u = new URL(withProto);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
  } catch (e) {}
  return '';
}

function parseTags(raw) {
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

let state = {
  dockUrl: DEFAULT_DOCK_URL,
  session: null,
  categories: []
};

function setStatus(msg) {
  const el = $('#status');
  el.textContent = msg || '';
  el.hidden = !msg;
}

function setErr(msg) {
  $('#err').textContent = msg || '';
}

async function sbFetch(path, options = {}, token) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    ...(token ? { Authorization: 'Bearer ' + token } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(SUPABASE_URL + path, { ...options, headers });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (e) {}
  if (!res.ok) {
    const msg = (json && (json.error_description || json.message || json.msg)) || ('Request failed (' + res.status + ')');
    throw new Error(msg);
  }
  return json;
}

async function ensureFreshSession() {
  if (!state.session) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (state.session.expires_at && state.session.expires_at > nowSec + 60) {
    return state.session;
  }
  if (!state.session.refresh_token) return state.session;
  try {
    const refreshed = await sbFetch('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: state.session.refresh_token })
    });
    state.session = {
      access_token: refreshed.access_token,
      refresh_token: refreshed.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (refreshed.expires_in || 3600),
      user: refreshed.user
    };
    await storeSet({ sbSession: state.session });
    return state.session;
  } catch (e) {
    state.session = null;
    await storeRem('sbSession');
    return null;
  }
}

async function loadCloudCategories() {
  const ses = await ensureFreshSession();
  if (!ses || !ses.user) {
    state.categories = [];
    renderAuthUI();
    return;
  }
  try {
    const rows = await sbFetch(
      `/rest/v1/user_dashboards?user_id=eq.${encodeURIComponent(ses.user.id)}&select=categories`,
      { method: 'GET' },
      ses.access_token
    );
    state.categories = (rows && rows[0] && Array.isArray(rows[0].categories)) ? rows[0].categories : [];
  } catch (e) {
    setErr('Could not load categories: ' + e.message);
  }
  renderAuthUI();
}

function renderAuthUI() {
  const signedIn = !!(state.session && state.session.user);
  $('#auth-signed-out').hidden = signedIn;
  $('#auth-signed-in').hidden = !signedIn;
  $('#cat-wrap').hidden = !signedIn || !state.categories.length;
  $('#open-prefill').hidden = !signedIn;

  if (signedIn) {
    $('#auth-user').textContent = 'Signed in as ' + (state.session.user.email || 'user');
    const sel = $('#bm-cat');
    sel.innerHTML = '';
    state.categories.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.name} (${Array.isArray(c.items) ? c.items.length : 0})`;
      sel.appendChild(opt);
    });
    $('#save-btn').textContent = 'Save directly';
    $('#mode-note').textContent = 'Signed in: bookmarks save straight to your synced DockHub account.';
  } else {
    $('#save-btn').textContent = 'Save via DockHub';
    $('#mode-note').textContent = 'Opens DockHub with this page pre-filled, or sign in under Settings for silent 1-click cloud saves.';
  }
}

function openQuickAddTab(url, title, tags) {
  const base = normalizeUrl(state.dockUrl) || DEFAULT_DOCK_URL;
  const payload = encodeURIComponent(JSON.stringify({ url, title, tags }));
  const target = base.split('#')[0] + '#quickadd=' + payload;
  if (hasChrome && chrome.tabs && chrome.tabs.create) {
    chrome.tabs.create({ url: target });
    window.close();
  } else {
    window.open(target, '_blank', 'noopener');
  }
}

async function init() {
  const stored = await storeGet({ dockUrl: DEFAULT_DOCK_URL, sbSession: null });
  state.dockUrl = normalizeUrl(stored.dockUrl) || DEFAULT_DOCK_URL;
  state.session = stored.sbSession || null;
  $('#dock-url').value = state.dockUrl;

  if (hasChrome && chrome.tabs && chrome.tabs.query) {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const active = tabs && tabs[0];
    if (active && active.url && /^https?:\/\//i.test(active.url)) {
      $('#bm-url').value = active.url;
      $('#bm-title').value = (active.title || '').trim();
    }
  }

  renderAuthUI();
  if (state.session) await loadCloudCategories();
}

$('#open-dock').onclick = () => {
  const target = normalizeUrl(state.dockUrl) || DEFAULT_DOCK_URL;
  if (hasChrome && chrome.tabs && chrome.tabs.create) {
    chrome.tabs.create({ url: target });
    window.close();
  } else {
    window.open(target, '_blank', 'noopener');
  }
};

$('#toggle-settings').onclick = () => {
  const sp = $('#settings-panel');
  const opening = sp.hidden;
  sp.hidden = !opening;
  $('#save-panel').hidden = opening;
  $('#toggle-settings').setAttribute('aria-expanded', opening ? 'true' : 'false');
  $('#toggle-settings').textContent = opening ? 'Back' : 'Settings';
};

$('#save-url').onclick = async () => {
  const valid = normalizeUrl($('#dock-url').value);
  if (!valid) {
    $('#auth-err').textContent = 'Enter a valid http:// or https:// DockHub URL.';
    return;
  }
  state.dockUrl = valid;
  await storeSet({ dockUrl: valid });
  $('#auth-err').textContent = '';
  setStatus('Saved DockHub URL.');
};

$('#auth-login').onclick = async () => {
  const email = $('#auth-email').value.trim().toLowerCase();
  const password = $('#auth-pass').value;
  $('#auth-err').textContent = '';
  if (!email || !password) {
    $('#auth-err').textContent = 'Enter both email and password.';
    return;
  }
  const btn = $('#auth-login');
  btn.disabled = true;
  btn.textContent = 'Signing in...';
  try {
    const res = await sbFetch('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    state.session = {
      access_token: res.access_token,
      refresh_token: res.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (res.expires_in || 3600),
      user: res.user
    };
    await storeSet({ sbSession: state.session });
    await loadCloudCategories();
    $('#settings-panel').hidden = true;
    $('#save-panel').hidden = false;
    $('#toggle-settings').setAttribute('aria-expanded', 'false');
    $('#toggle-settings').textContent = 'Settings';
    setStatus('Signed in to DockHub.');
  } catch (e) {
    $('#auth-err').textContent = e.message || 'Sign-in failed.';
  }
  btn.disabled = false;
  btn.textContent = 'Sign in';
};

$('#auth-logout').onclick = async () => {
  state.session = null;
  state.categories = [];
  await storeRem('sbSession');
  renderAuthUI();
  setStatus('Signed out.');
};

$('#open-prefill').onclick = () => {
  const url = normalizeUrl($('#bm-url').value);
  setErr('');
  if (!url) { setErr('Enter a valid http:// or https:// URL.'); return; }
  const title = $('#bm-title').value.trim() || new URL(url).hostname;
  const tags = parseTags($('#bm-tags').value);
  openQuickAddTab(url, title, tags);
};

$('#save-btn').onclick = async () => {
  setErr('');
  setStatus('');
  const url = normalizeUrl($('#bm-url').value);
  if (!url) { setErr('Enter a valid http:// or https:// URL.'); return; }
  const title = $('#bm-title').value.trim() || new URL(url).hostname;
  const tags = parseTags($('#bm-tags').value);

  const ses = await ensureFreshSession();
  if (!ses || !ses.user) {
    openQuickAddTab(url, title, tags);
    return;
  }

  const btn = $('#save-btn');
  btn.disabled = true;
  btn.textContent = 'Saving...';
  try {
    const rows = await sbFetch(
      `/rest/v1/user_dashboards?user_id=eq.${encodeURIComponent(ses.user.id)}&select=categories`,
      { method: 'GET' },
      ses.access_token
    );
    const cats = (rows && rows[0] && Array.isArray(rows[0].categories)) ? rows[0].categories : [];
    if (!cats.length) throw new Error('No categories found. Add a category in DockHub first.');

    const selectedId = $('#bm-cat').value;
    const targetCat = cats.find(c => c.id === selectedId) || cats[0];
    const item = { id: uid(), title, url };
    if (tags.length) item.tags = tags;
    targetCat.items = Array.isArray(targetCat.items) ? targetCat.items : [];
    targetCat.items.push(item);

    await sbFetch(
      `/rest/v1/user_dashboards?user_id=eq.${encodeURIComponent(ses.user.id)}`,
      {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ categories: cats, updated_at: new Date().toISOString() })
      },
      ses.access_token
    );

    state.categories = cats;
    renderAuthUI();
    setStatus(`Saved "${title}" to ${targetCat.name}.`);
  } catch (e) {
    setErr(e.message || 'Could not save bookmark.');
  }
  btn.disabled = false;
  btn.textContent = 'Save directly';
};

init();
