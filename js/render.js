/* DockHub: main dashboard renderer, clock, pinned bar, SVG UI icons, menus and modal helpers */

const UI_ICONS = {
  sun: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  user: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>',
  grip: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
  up: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
  down: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
  chevron: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  dots: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3-1-7z"/></svg>',
  sortAz: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m4 17 4 4 4-4M8 3v18M15 5h5l-5 6h5M15 19l2.5-6 2.5 6M15.8 17h3.4"/></svg>',
  external: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16"/></svg>',
  alert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>'
};

let releaseModalTrap = null;

function formatClockParts() {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: !S.clock24 });
  const date = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  return { iso: now.toISOString(), time, date };
}

function updateClock() {
  const el = $('#dock-clock');
  if (!el) return;
  const { iso, time, date } = formatClockParts();
  el.setAttribute('datetime', iso);
  el.innerHTML = `<b>${esc(time)}</b><span>${esc(date)}</span>`;
}

function render() {
  document.documentElement.dataset.theme = S.dark ? 'dark' : 'light';
  document.documentElement.dataset.accent = S.accent || 'vermilion';
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', S.dark ? '#111315' : '#F6F5F0');

  const themeBtn = $('#theme');
  themeBtn.innerHTML = S.dark ? UI_ICONS.sun : UI_ICONS.moon;
  themeBtn.setAttribute('aria-label', S.dark ? 'Switch to light theme' : 'Switch to dark theme');
  themeBtn.title = S.dark ? 'Switch to light theme' : 'Switch to dark theme';

  const u = $('#user');
  u.className = 'av' + (S.user ? ' on' : '');
  if (S.user) {
    u.textContent = S.user.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    u.title = S.user.email;
    u.setAttribute('aria-label', 'Account menu for ' + S.user.name);
  } else {
    u.innerHTML = UI_ICONS.user;
    u.title = 'Sign in';
    u.setAttribute('aria-label', 'Sign in or configure sync');
  }

  const totalBm = S.cats.reduce((acc, c) => acc + c.items.length, 0);
  const allOpen = S.cats.length > 0 && S.cats.every(c => c.open);
  const syncLabel = !S.user ? 'Local browser storage'
    : S.loadingCloud ? 'Loading cloud dock...'
    : S.syncState === 'syncing' ? 'Syncing...'
    : S.syncState === 'error' ? 'Sync error'
    : 'Synced';
  const syncCls = !S.user ? ''
    : (S.loadingCloud || S.syncState === 'syncing') ? 'busy'
    : S.syncState === 'error' ? 'err'
    : 'ok';

  const clock = formatClockParts();
  const ql = q.trim().toLowerCase().replace(/^#/, '');
  const pinnedList = [];
  S.cats.forEach(c => c.items.forEach(i => { if (i.pinned) pinnedList.push({ c, i }); }));
  const recentList = getRecentItems();
  const allTags = getAllTags();
  if (activeTag && !allTags.some(([t]) => t === activeTag)) activeTag = '';
  const filtering = !!(ql || activeTag);

  let html = '';
  let shown = 0;

  html += `<div class="dock-bar">
    <div class="dock-top">
      <div class="dock-head">
        <h1 class="dock-title">Personal Dock</h1>
        <div class="dock-meta">
          <span>${S.cats.length} ${S.cats.length === 1 ? 'category' : 'categories'} &middot; ${totalBm} ${totalBm === 1 ? 'bookmark' : 'bookmarks'}</span>
          <span class="sync-pill ${syncCls}"><span class="sync-dot" aria-hidden="true"></span>${esc(syncLabel)}</span>
        </div>
      </div>
      <time id="dock-clock" class="dock-clock" datetime="${esc(clock.iso)}"><b>${esc(clock.time)}</b><span>${esc(clock.date)}</span></time>
    </div>
    <div class="dock-tools">
      ${!filtering && S.cats.length > 1 ? `<div class="jump-list" aria-label="Jump to category">${S.cats.map(c => `<button type="button" class="jump-chip" data-jump="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div>` : ''}
      ${!filtering && S.cats.length ? `<button type="button" class="btn sm" id="toggleAll">${allOpen ? 'Collapse all' : 'Expand all'}</button>` : ''}
      <button type="button" class="btn sm" data-act="importexport">Import / Export</button>
      <button type="button" class="btn sm" data-act="prefs">Preferences</button>
      <button type="button" class="btn sm" data-act="shortcuts" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">?</button>
    </div>
  </div>`;

  if (!filtering && pinnedList.length) {
    html += `<section class="pin-bar" aria-label="Pinned quick launch">
      <span class="pin-label">Pinned</span>
      <div class="pin-list">
        ${pinnedList.map(({ c, i }) => `<div class="pin-item">
          <a class="pin-link" href="${esc(i.url)}" target="_blank" rel="noopener" data-bm-id="${esc(i.id)}">${fav(i.title, i.url, i.logo)}<span>${esc(i.title)}</span></a>
          <button type="button" class="pin-unpin" data-act="unpin" data-c="${esc(c.id)}" data-b="${esc(i.id)}" aria-label="Unpin ${esc(i.title)}" title="Unpin">&times;</button>
        </div>`).join('')}
      </div>
    </section>`;
  }

  if (!filtering && recentList.length) {
    html += `<section class="recent-bar" aria-label="Recently used links">
      <span class="pin-label">Recent</span>
      <div class="pin-list">
        ${recentList.map(({ i }) => `<div class="pin-item">
          <a class="pin-link" href="${esc(i.url)}" target="_blank" rel="noopener" data-bm-id="${esc(i.id)}">${fav(i.title, i.url, i.logo)}<span>${esc(i.title)}</span></a>
        </div>`).join('')}
      </div>
      <button type="button" class="btn sm recent-clear" data-act="clearrecent" aria-label="Clear recent links">Clear</button>
    </section>`;
  }

  if (allTags.length) {
    html += `<section class="tag-bar" aria-label="Filter by tag">
      <span class="pin-label">Tags</span>
      <div class="tag-list">
        <button type="button" class="tag-chip" data-tag="" aria-pressed="${!activeTag ? 'true' : 'false'}">All</button>
        ${allTags.map(([t, count]) => `<button type="button" class="tag-chip" data-tag="${esc(t)}" aria-pressed="${activeTag === t ? 'true' : 'false'}">#${esc(t)} <span class="tag-cnt">${count}</span></button>`).join('')}
      </div>
    </section>`;
  }

  if (S.loadingCloud) {
    html += `<div class="status-banner" role="status"><div class="status-banner-msg"><span>Loading your synced categories and bookmarks from Supabase...</span></div></div>`;
  }

  if (S.syncError) {
    html += `<div class="status-banner is-error" role="alert">
      <div class="status-banner-msg">${UI_ICONS.alert}<span>${esc(S.syncError)}</span></div>
      <div style="display:flex;gap:8px">
        <button type="button" class="btn sm" data-act="retry-sync">Retry sync</button>
        <button type="button" class="btn sm" data-act="dismiss-err">Dismiss</button>
      </div>
    </div>`;
  }

  if (ql) {
    const ws = resolveWebSearch(q.trim());
    html += `<button type="button" class="web" data-web>${UI_ICONS.search}<span>Search ${esc(ws.engine.name)} for <b>"${esc(ws.query)}"</b></span></button>`;
  }

  let gridCards = '';
  S.cats.forEach((c, ci) => {
    const its = filtering ? c.items.filter(i => {
      const tags = Array.isArray(i.tags) ? i.tags : [];
      if (activeTag && !tags.includes(activeTag)) return false;
      if (ql) {
        const hay = (i.title + ' ' + host(i.url) + ' ' + tags.join(' ')).toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    }) : c.items;
    if (filtering && !its.length) return;
    shown++;
    const idxStr = String(ci + 1).padStart(2, '0');
    const isOpen = !!(c.open || filtering);
    const bodyId = 'cat-body-' + c.id;
    gridCards += `<section class="cat ${isOpen ? '' : 'closed'}" id="cat-${esc(c.id)}" data-c="${esc(c.id)}" draggable="true">
      <div class="ch">
        <span class="cidx" aria-hidden="true">${idxStr}</span>
        <span class="grip" title="Drag to reorder category" aria-hidden="true">${UI_ICONS.grip}</span>
        <button type="button" class="ci" data-act="icon" aria-label="Change icon for ${esc(c.name)}" title="Change icon">${renderCatIcon(c.icon)}</button>
        <h2 class="ct-wrap"><span class="ct" contenteditable="true" role="textbox" aria-label="Rename category ${esc(c.name)}" spellcheck="false" data-act="title">${esc(c.name)}</span></h2>
        <span class="cnt" aria-label="${c.items.length} bookmarks">${c.items.length}</span>
        <div class="cat-acts">
          <button type="button" class="dots" data-act="sortcat" aria-label="Sort ${esc(c.name)} alphabetically" title="Sort A-Z" ${c.items.length < 2 ? 'disabled' : ''}>${UI_ICONS.sortAz}</button>
          <button type="button" class="dots" data-act="openall" aria-label="Open all bookmarks in ${esc(c.name)}" title="Open all links" ${c.items.length ? '' : 'disabled'}>${UI_ICONS.external}</button>
          <button type="button" class="dots mv" data-act="catup" aria-label="Move ${esc(c.name)} up" title="Move category up" ${ci === 0 ? 'disabled' : ''}>${UI_ICONS.up}</button>
          <button type="button" class="dots mv" data-act="catdown" aria-label="Move ${esc(c.name)} down" title="Move category down" ${ci === S.cats.length - 1 ? 'disabled' : ''}>${UI_ICONS.down}</button>
          <button type="button" class="dots" data-act="delcat" aria-label="Delete category ${esc(c.name)}" title="Delete category">${UI_ICONS.trash}</button>
          <button type="button" class="dots o chev" data-act="toggle" aria-expanded="${isOpen ? 'true' : 'false'}" aria-controls="${esc(bodyId)}" aria-label="${isOpen ? 'Collapse' : 'Expand'} ${esc(c.name)}" title="Toggle category">${UI_ICONS.chevron}</button>
        </div>
      </div>
      <div class="body" id="${esc(bodyId)}"><div><div class="items">
        ${its.length ? its.map(i => `
          <div class="card" draggable="true" data-b="${esc(i.id)}">
            <a class="card-link" href="${esc(i.url)}" target="_blank" rel="noopener" data-bm-id="${esc(i.id)}">
              ${fav(i.title, i.url, i.logo)}
              <div class="nm">${esc(i.title)}${i.pinned ? '<span class="card-pin-dot" title="Pinned to Quick Bar" aria-label="Pinned"></span>' : ''}<small>${esc(host(i.url))}</small>${Array.isArray(i.tags) && i.tags.length ? `<div class="card-tags">${i.tags.slice(0, 3).map(t => `<span class="tag-pill">#${esc(t)}</span>`).join('')}</div>` : ''}</div>
            </a>
            <button type="button" class="dots" data-act="menu" aria-label="Actions for ${esc(i.title)}" aria-haspopup="menu" aria-expanded="false">${UI_ICONS.dots}</button>
          </div>`).join('') : '<p class="cat-empty-note">No bookmarks in this category yet.</p>'}
        <button type="button" class="addm" data-act="add">+ Add bookmark</button>
      </div></div></div>
    </section>`;
  });

  if (gridCards) {
    html += `<div class="grid">${gridCards}</div>`;
  } else if (!S.cats.length) {
    html += `<div class="empty">
      <h2>Your dock has no categories yet</h2>
      <p>Create your first category or import bookmarks from a JSON or browser HTML file.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
        <button type="button" class="btn p" data-act="newcat">Add your first category</button>
        <button type="button" class="btn" data-act="importexport">Import bookmarks</button>
      </div>
    </div>`;
  } else if (filtering && !shown) {
    const ws = resolveWebSearch(q.trim());
    html += `<div class="empty">
      <h2>No bookmarks match${ql ? ` "${esc(q.trim())}"` : ''}${activeTag ? ` #${esc(activeTag)}` : ''}</h2>
      <p>${ql ? `Press Enter to search ${esc(ws.engine.name)}, or clear the filters to view all categories.` : 'Clear the selected tag filter to view all bookmarks.'}</p>
      <button type="button" class="btn" data-act="clearq">Clear filters</button>
    </div>`;
  }

  if (!filtering) {
    html += `<section class="guide-sec" aria-labelledby="guide-title">
      <div class="guide-head">
        <div>
          <h2 id="guide-title">How to Use DockHub, Uses &amp; Advantages</h2>
          <p>Reference guide for daily navigation, keyboard shortcuts, and portable backups.</p>
        </div>
        <button type="button" class="btn sm" data-act="toggleguide" aria-expanded="${S.showGuide ? 'true' : 'false'}" aria-controls="guide-body">${S.showGuide ? 'Hide guide' : 'Show guide'}</button>
      </div>
      ${S.showGuide ? `<div class="guide-grid" id="guide-body">
        <div class="guide-col">
          <h3>How to use DockHub</h3>
          <ol class="guide-steps">
            <li><span class="guide-idx" aria-hidden="true">01</span><div><b>Organize categories and links:</b> Select <b>Add Category</b> to create sections, click any category title to rename it inline, or use <b>Add Bookmark</b> with any URL. Brand marks and domain favicons load automatically.</div></li>
            <li><span class="guide-idx" aria-hidden="true">02</span><div><b>Pin, sort, and launch fast:</b> Open a bookmark's menu to <b>Pin to Quick Bar</b>, <b>Copy URL</b>, <b>Edit</b>, or <b>Delete</b> (with a 5-second <b>Undo</b> toast). Category headers include <b>Sort A-Z</b>, <b>Open all links</b>, and reorder controls.</div></li>
            <li><span class="guide-idx" aria-hidden="true">03</span><div><b>Search and navigate by keyboard:</b> Press <code>/</code> to focus search, type a domain plus <code>Enter</code> to open it directly, or prefix queries with <code>g:</code>, <code>ddg:</code>, <code>p:</code>, <code>b:</code>, <code>gh:</code>, or <code>yt:</code>. Press <code>Alt + Arrows</code> to reorder items and <code>?</code> for shortcuts.</div></li>
            <li><span class="guide-idx" aria-hidden="true">04</span><div><b>Customize and back up:</b> Open <b>Preferences</b> to pick an accent color, default search engine, or 24-hour clock. Use <b>Import / Export</b> for DockHub JSON backups or Chrome, Edge, and Firefox HTML bookmark files.</div></li>
          </ol>
        </div>
        <div class="guide-col">
          <h3>Common uses</h3>
          <ul class="guide-points">
            <li><b>Personal browser startpage:</b> Keep daily mail, AI tools, study portals, and finance links in one structured view instead of nested browser folders.</li>
            <li><b>Project and study workspace:</b> Group repositories, documentation, and deployed apps per project and open an entire category in one confirmation click.</li>
            <li><b>Cross-device launchpad:</b> Sign in with Google or email to sync your categories, pinned bar, and theme across desktop and mobile.</li>
          </ul>
          <h3 style="margin-top:16px">Advantages</h3>
          <ul class="guide-points">
            <li><b>No bloat or ad tracking:</b> Runs as plain HTML, CSS, and JavaScript with zero build tools; bookmarks stay in your browser or your own Supabase project.</li>
            <li><b>Accessible and keyboard-ready:</b> Meets WCAG AA contrast across dark, light, and all four accent presets, with focus trapping, live announcements, and 44px mobile touch targets.</li>
            <li><b>Portable and offline-capable:</b> Export or import JSON and HTML anytime, and install DockHub as a Progressive Web App for fast repeat loads.</li>
          </ul>
        </div>
      </div>` : ''}
    </section>`;
  }

  $('#root').innerHTML = html;
}

const find = id => S.cats.find(c => c.id === id);

function closeMenus() {
  document.querySelectorAll('.menu').forEach(m => m.remove());
  document.querySelectorAll('.mo').forEach(x => {
    x.classList.remove('mo');
    if (x.classList.contains('card')) x.style.overflow = '';
  });
  document.querySelectorAll('.dots.o:not(.chev)').forEach(d => {
    d.classList.remove('o');
    d.setAttribute('aria-expanded', 'false');
  });
}

function openModal(h) {
  if (releaseModalTrap) {
    releaseModalTrap();
    releaseModalTrap = null;
  }
  const mod = $('#mod');
  mod.style.maxWidth = '';
  mod.innerHTML = h;
  $('#ov').classList.add('s');
  const firstInput = mod.querySelector('input:not([type="file"]):not([type="radio"]):not([type="checkbox"])');
  releaseModalTrap = trapFocus(mod, closeModal, firstInput);
}

function closeModal() {
  $('#ov').classList.remove('s');
  if (releaseModalTrap) {
    releaseModalTrap();
    releaseModalTrap = null;
  }
}
