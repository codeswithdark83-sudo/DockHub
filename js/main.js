/* DockHub: top-level wiring, live clock tick and boot sequence (loaded last) */

const tg = () => {
  S.dark = !S.dark;
  save();
  render();
  announce(S.dark ? 'Switched to dark theme' : 'Switched to light theme');
};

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
setInterval(updateClock, 15000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') updateClock();
});
