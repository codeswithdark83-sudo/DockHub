/* DockHub: Supabase auth, cloud sync, login gate and account modal */

let releaseGateTrap = null;

function updateSyncBadge() {
  const pill = document.querySelector('.sync-pill');
  if (!pill || !S.user) return;
  pill.className = 'sync-pill ' + (S.syncState === 'syncing' ? 'busy' : S.syncState === 'error' ? 'err' : 'ok');
  pill.innerHTML = `<span class="sync-dot" aria-hidden="true"></span>${S.syncState === 'syncing' ? 'Syncing...' : S.syncState === 'error' ? 'Sync error' : 'Synced'}`;
}

async function pushNow(manualRetry) {
  if (!sb || !S.user) return;
  S.syncState = 'syncing';
  S.syncError = '';
  if (manualRetry) render(); else updateSyncBadge();
  try {
    const { error } = await sb.from('user_dashboards').upsert({
      user_id: S.user.id,
      categories: S.cats,
      dark: S.dark,
      updated_at: new Date().toISOString()
    });
    if (error) throw error;
    S.syncState = 'synced';
    S.syncError = '';
    if (manualRetry) render(); else updateSyncBadge();
  } catch (e) {
    console.error('DockHub: sync failed', e);
    S.syncState = 'error';
    S.syncError = 'Cloud sync failed. Your changes remain saved in this browser.';
    render();
  }
}

function sync() {
  if (!sb || !S.user) return;
  pushNow(false);
}

const mk = u => u ? {
  id: u.id,
  email: (u.email || '').toLowerCase(),
  name: (u.user_metadata && (u.user_metadata.name || u.user_metadata.full_name)) || (u.email || '').split('@')[0],
  provider: (u.app_metadata && u.app_metadata.provider) || 'email'
} : null;

async function applyUser(u) {
  if (!u) {
    load(null);
    render();
    return;
  }
  S.user = u;
  S.loadingCloud = true;
  S.syncState = 'syncing';
  S.syncError = '';
  render();
  try {
    const { data, error } = await sb.from('user_dashboards').select('categories,dark').eq('user_id', u.id).maybeSingle();
    if (error) throw error;
    let isNewAccount = false;
    if (data && data.categories && data.categories.length) {
      S.cats = data.categories;
      if (typeof data.dark === 'boolean') S.dark = data.dark;
    } else {
      S.cats = cp(DEF);
      isNewAccount = true;
      const upRes = await sb.from('user_dashboards').upsert({
        user_id: u.id,
        categories: S.cats,
        dark: S.dark,
        updated_at: new Date().toISOString()
      });
      if (upRes.error) throw upRes.error;
    }
    S.loadingCloud = false;
    S.syncState = 'synced';
    loadRecent(u);
    wr(dk(u), { cats: S.cats, dark: S.dark });
    render();
    if (typeof consumePendingQuickAdd === 'function') consumePendingQuickAdd();
    maybeStartTutorial(isNewAccount);
    return;
  } catch (e) {
    console.error('DockHub: could not load cloud data, using local copy', e);
    load(u);
    S.syncState = 'error';
    S.syncError = 'Could not load cloud bookmarks. Showing your locally saved copy.';
  }
  render();
}

async function refreshFromCloud() {
  if (!sb || !S.user) return;
  try {
    const { data, error } = await sb.from('user_dashboards').select('categories,dark').eq('user_id', S.user.id).maybeSingle();
    if (!error && data && data.categories) {
      S.cats = data.categories;
      if (typeof data.dark === 'boolean') S.dark = data.dark;
      S.syncState = 'synced';
      S.syncError = '';
      wr(dk(S.user), { cats: S.cats, dark: S.dark });
      render();
    }
  } catch (e) {}
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refreshFromCloud();
});
window.addEventListener('focus', refreshFromCloud);

function showGate() {
  renderGate('in');
  $('#gate').classList.add('show');
}

function hideGate() {
  $('#gate').classList.remove('show');
  if (releaseGateTrap) {
    releaseGateTrap();
    releaseGateTrap = null;
  }
}

function authFormHTML(up) {
  return `<button type="button" class="btn gbtn" id="gg">${GLOGO} Continue with Google</button><div class="or">or use email</div>
   ${up ? '<label for="an">Name</label><input id="an" autocomplete="name">' : ''}
   <label for="ae">Email</label><input id="ae" type="email" autocomplete="email">
   <label for="ap">Password${up ? ' (min 8 characters)' : ''}</label><input id="ap" type="password" autocomplete="${up ? 'new-password' : 'current-password'}">
   <div class="err" id="er" role="alert"></div>`;
}

function wireAuthForm(container, up, onDone) {
  const $$ = s => container.querySelector(s);
  const er = m => { $$('#er').textContent = m; };
  $$('#gg').onclick = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: REDIR } });
    if (error) er(error.message);
  };
  const fp = $$('#fp');
  if (fp) {
    fp.onclick = async () => {
      const email = $$('#ae').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) return er('Enter your email above first.');
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: REDIR });
      er(error ? error.message : 'Password reset email sent.');
    };
  }
  const go = async () => {
    const email = $$('#ae').value.trim().toLowerCase();
    const pw = $$('#ap').value;
    const name = up ? $$('#an').value.trim() : '';
    er('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return er('Enter a valid email address.');
    if (up && !name) return er('Please enter your name.');
    if (up && pw.length < 8) return er('Password must be at least 8 characters.');
    if (!pw) return er('Enter your password.');
    const okBtn = $$('#ok');
    const origText = okBtn.textContent;
    okBtn.disabled = true;
    okBtn.textContent = up ? 'Creating account...' : 'Signing in...';
    try {
      if (up) {
        const { data, error } = await sb.auth.signUp({ email, password: pw, options: { data: { name }, emailRedirectTo: REDIR } });
        if (error) throw error;
        if (data.session) onDone();
        else {
          container.innerHTML = `<h1 id="gate-title">Check your inbox</h1><p class="note">We sent a confirmation link to ${esc(email)}. Confirm it, then sign in.</p><div class="mf"><button type="button" class="btn p" id="okc">Back to sign in</button></div>`;
          $$('#okc').onclick = () => renderGate('in');
        }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password: pw });
        if (error) throw error;
        onDone();
      }
    } catch (e) {
      er(e.message || 'Something went wrong.');
      okBtn.disabled = false;
      okBtn.textContent = origText;
    }
  };
  $$('#ok').onclick = go;
  container.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') go(); };
}

function renderGate(mode = 'in') {
  const up = mode === 'up';
  if (releaseGateTrap) {
    releaseGateTrap();
    releaseGateTrap = null;
  }
  $('#gbox').innerHTML = `<div class="logo" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/></svg></div>
   <h1 id="gate-title">${up ? 'Create your DockHub account' : 'Sign in to DockHub'}</h1>
   <p class="lead">An account keeps your categories and bookmarks synced across every device. Sign-in is required to continue.</p>
   ${authFormHTML(up)}
   <div class="mf" style="justify-content:center"><button type="button" class="btn p" id="ok" style="width:100%">${up ? 'Create account' : 'Sign in'}</button></div>
   <p class="sw">${up ? 'Have an account?' : 'New here?'} <button type="button" class="link-btn" id="sw">${up ? 'Sign in' : 'Create an account'}</button>${up ? '' : ' &middot; <button type="button" class="link-btn" id="fp">Forgot password?</button>'}</p>
   <p class="ver">DockHub v${VERSION}</p>`;
  $('#sw').onclick = () => renderGate(up ? 'in' : 'up');
  wireAuthForm($('#gbox'), up, () => {});
  releaseGateTrap = trapFocus($('#gbox'), () => {}, $('#gg'));
}

function authModal() {
  if (sb) return showGate();
  const chevronRight = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  openModal(`<h2 id="mod-title">Local browser mode</h2>
   <p class="note">Supabase cloud sync is not configured or offline. Your bookmarks are stored in this browser, and you can back them up anytime.</p>
   <div class="acct-list"><button type="button" class="btn row" id="local-prefs"><span>Dock Preferences</span>${chevronRight}</button><button type="button" class="btn row" id="local-io"><span>Import / Export bookmarks</span>${chevronRight}</button></div>
   <div class="mf"><button type="button" class="btn p" data-x>OK</button></div>`);
  $('#local-prefs').onclick = prefsModal;
  $('#local-io').onclick = importExportModal;
}

$('#user').onclick = () => {
  if (!S.user) return authModal();
  const chevronRight = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  openModal(`<h2 id="mod-title">Your account</h2>
   <div class="prev"><div class="av on" aria-hidden="true" style="width:40px;height:40px">${esc($('#user').textContent)}</div><div><b>${esc(S.user.name)}</b><div style="color:var(--mut);font-size:12px">${esc(S.user.email)} &middot; ${S.user.provider === 'google' ? 'Google' : 'Email'}</div></div></div>
   <p class="note">Your bookmarks sync to this account across devices.</p>
   <div class="acct-list">${isStandalone() ? '' : `<button type="button" class="btn row" id="ins"><span>Install app</span>${chevronRight}</button>`}<button type="button" class="btn row" id="prefs-btn"><span>Dock Preferences</span>${chevronRight}</button><button type="button" class="btn row" id="io-btn"><span>Import / Export bookmarks</span>${chevronRight}</button><button type="button" class="btn row" id="tut"><span>Replay tutorial</span>${chevronRight}</button>${isAdmin() ? `<button type="button" class="btn row" id="ad"><span>Admin dashboard</span>${chevronRight}</button>` : ''}<button type="button" class="btn row" id="dev"><span>About developer</span>${chevronRight}</button></div>
   <div class="mf"><button type="button" class="btn" data-x>Close</button><button type="button" class="btn p" id="so">Sign out</button></div>
   <p class="ver">DockHub v${VERSION}</p>`);
  if (isAdmin()) $('#ad').onclick = adminModal;
  if (!isStandalone()) $('#ins').onclick = installApp;
  $('#prefs-btn').onclick = prefsModal;
  $('#io-btn').onclick = importExportModal;
  $('#tut').onclick = () => tutorialModal(0);
  $('#dev').onclick = () => window.open(DEV_LINK, '_blank', 'noopener');
  $('#so').onclick = async () => { closeModal(); await sb.auth.signOut(); applyUser(null); };
};
