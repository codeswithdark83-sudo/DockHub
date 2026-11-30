/* DockHub: first-time user tutorial */

const TUTORIAL = [
  {
    icon: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/></svg>',
    title: 'Welcome to DockHub',
    body: 'Your personal dashboard for saved websites and tools. Everything stays organized, searchable, and synced to your account across devices.'
  },
  {
    icon: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h6l2 2h10v11H3V6z"/></svg>',
    title: 'Organize with categories',
    body: 'Use "Add Category" to group your sites by topic. Click any category title to rename it inline, or click its icon to pick from the searchable icon library.'
  },
  {
    icon: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4z"/></svg>',
    title: 'Save a bookmark',
    body: 'Select "Add Bookmark" and paste a URL. DockHub fills in a site title and logo automatically, or lets you upload a custom image.'
  },
  {
    icon: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/></svg>',
    title: 'Arrange it your way',
    body: 'Drag cards to reorder them or move them between categories. On touchscreens or keyboards, use the card action menu and category move buttons.'
  },
  {
    icon: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    title: 'Find anything fast',
    body: 'Type in the search bar to filter bookmarks immediately, press Enter to search Google, or press "/" anytime to jump straight to search.'
  },
  {
    icon: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>',
    title: 'Your profile menu',
    body: 'Select your avatar to install DockHub as an app, replay this walkthrough, or sign out.'
  }
];

const tutKey = u => 'dockhub_tut_seen_' + (u ? u.email : 'guest');
function hasSeenTutorial(u) { return !!rd(tutKey(u)); }
function markTutorialSeen(u) { wr(tutKey(u), true); }

function tutorialModal(i) {
  i = Math.max(0, Math.min(TUTORIAL.length - 1, i));
  const t = TUTORIAL[i], last = i === TUTORIAL.length - 1;
  openModal(`<div class="tut-ic">${t.icon}</div>
   <div class="tut-body"><h2 id="mod-title">${esc(t.title)}</h2><p>${esc(t.body)}</p></div>
   <div class="tut-dots" aria-label="Step ${i + 1} of ${TUTORIAL.length}">${TUTORIAL.map((_, k) => `<span class="${k === i ? 'on' : ''}"></span>`).join('')}</div>
   <div class="tut-foot">
     ${last ? '<span></span>' : '<button type="button" class="btn" id="tskip">Skip</button>'}
     <div style="display:flex;gap:8px">${i > 0 ? '<button type="button" class="btn" id="tprev">Back</button>' : ''}<button type="button" class="btn p" id="tnext">${last ? 'Open DockHub' : 'Next'}</button></div>
   </div>`);
  const skipBtn = $('#tskip');
  if (skipBtn) skipBtn.onclick = () => { markTutorialSeen(S.user); closeModal(); };
  if (i > 0) $('#tprev').onclick = () => tutorialModal(i - 1);
  $('#tnext').onclick = () => {
    if (last) { markTutorialSeen(S.user); closeModal(); }
    else tutorialModal(i + 1);
  };
}

function maybeStartTutorial(isNewAccount) {
  if (hasSeenTutorial(S.user)) return;
  if (!isNewAccount) return;
  setTimeout(() => tutorialModal(0), 350);
}
