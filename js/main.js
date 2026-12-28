/* DockHub: top-level wiring, extension quick-add handler, live clock tick and boot sequence */

const tg = () => {
  S.dark = !S.dark;
  save();
  render();
  announce(S.dark ? 'Switched to dark theme' : 'Switched to light theme');
};

function consumePendingQuickAdd() {
  const hash = location.hash || '';
  if (!hash.startsWith('#quickadd=')) return;
  try {
    const raw = decodeURIComponent(hash.slice('#quickadd='.length));
    const data = JSON.parse(raw);
    history.replaceState(null, '', location.pathname + location.search);
    if (data && data.url) {
      const cleanUrl = norm(String(data.url));
      if (/^https?:\/\//i.test(cleanUrl) && host(cleanUrl)) {
        bmModal(null, null, {
          title: String(data.title || '').trim(),
          url: cleanUrl,
          tags: Array.isArray(data.tags) ? data.tags : []
        });
      }
    }
  } catch (e) {}
}

$('#theme').onclick = tg;
$('#bt').onclick = tg;
$('#addBm').onclick = () => bmModal();
$('#bb').onclick = () => bmModal();
$('#addCat').onclick = catModal;
$('#bc').onclick = catModal;
$('#bq').onclick = () => { scrollTo({ top: 0, behavior: 'smooth' }); $('#q').focus(); };

if (sb) {
  sb.auth.onAuthStateChange((ev, ses) => {
    const u = mk(ses && ses.user);
    if (u) {
      hideGate();
      if (!S.user || S.user.id !== u.id) setTimeout(() => applyUser(u), 0);
    } else {
      if (S.user) setTimeout(() => applyUser(null), 0);
      showGate();
    }
  });
  showGate();
}

render();
if (!sb) consumePendingQuickAdd();
window.addEventListener('hashchange', consumePendingQuickAdd);
setInterval(updateClock, 15000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') updateClock();
});
