/* DockHub: add / edit bookmark, category, import/export, and confirmation modals */

function bmModal(catId, edit, prefill) {
  if (!S.cats.length) { catModal(); return; }
  const b = edit ? find(edit.c).items.find(i => i.id === edit.b) : null;
  const cur = edit ? edit.c : (catId || S.cats[0].id);
  const initUrl = b ? b.url : (prefill && prefill.url ? prefill.url : '');
  const initTitle = b ? b.title : (prefill && prefill.title ? prefill.title : '');
  const initTags = b && Array.isArray(b.tags) ? b.tags.join(', ') : (prefill && Array.isArray(prefill.tags) ? prefill.tags.join(', ') : '');
  const hasClaudeAI = !!(window.claude && typeof window.claude.use === 'function');

  openModal(`<h2 id="mod-title">${b ? 'Edit bookmark' : 'Add bookmark'}</h2>
   <label for="fu">URL</label>
   <input id="fu" type="url" placeholder="github.com" value="${esc(initUrl)}" aria-describedby="fu-err">
   <div class="err" id="fu-err" role="alert"></div>
   <div class="prev" id="pv"></div>
   <label for="ft">Nickname / title (auto-filled from URL)</label>
   <input id="ft" placeholder="GitHub" value="${esc(initTitle)}">
   <label for="ftags">Tags (optional, comma-separated)</label>
   <input id="ftags" placeholder="e.g. dev, docs, daily" value="${esc(initTags)}">
   <label for="fl">Custom logo (optional, auto-detected for popular sites)</label>
   <div style="display:flex;gap:8px;align-items:center"><input id="fl" type="file" accept="image/*"><button class="btn" id="rl" type="button">Clear</button></div>
   ${hasClaudeAI ? '<button class="btn" id="ai" type="button" style="width:100%;margin-top:8px">Auto-generate icon for this site</button>' : ''}
   <label for="fc">Category</label>
   <select id="fc">${S.cats.map(c => `<option value="${esc(c.id)}" ${c.id === cur ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
   <div class="mf"><button type="button" class="btn" data-x>Cancel</button><button type="button" class="btn p" id="ok">${b ? 'Save changes' : 'Add bookmark'}</button></div>`);

  let touched = !!(b || (prefill && prefill.title));
  let logo = b ? b.logo : undefined;
  const fu = $('#fu');
  const ft = $('#ft');
  const ferr = $('#fu-err');

  const pv = () => {
    const u = norm(fu.value);
    if (!touched) ft.value = nice(u);
    if (u && host(u)) {
      ferr.textContent = '';
      fu.removeAttribute('aria-invalid');
      $('#pv').innerHTML = fav(ft.value || nice(u), u, logo) + `<div><b>${esc(ft.value || nice(u))}</b><div style="color:var(--mut);font-size:12px;font-family:var(--font-mono)">${esc(host(u))}</div></div>`;
    } else {
      $('#pv').innerHTML = '<span style="color:var(--mut)">Bookmark preview appears once you enter a valid domain.</span>';
    }
  };

  ft.oninput = () => { touched = !!ft.value; pv(); };
  fu.oninput = pv;

  $('#fl').onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    const im = new Image();
    const url = URL.createObjectURL(f);
    im.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d');
      const m = Math.min(im.width, im.height);
      x.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, 64, 64);
      logo = c.toDataURL('image/png');
      URL.revokeObjectURL(url);
      pv();
    };
    im.src = url;
  };

  if (hasClaudeAI) {
    $('#ai').onclick = async () => {
      const u = norm(fu.value), btn = $('#ai');
      if (!host(u)) {
        ferr.textContent = 'Enter a valid URL first.';
        fu.setAttribute('aria-invalid', 'true');
        fu.focus();
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Designing icon...';
      try {
        const sm = await claude.use('sample');
        if (!sm) throw 0;
        const r = await sm.json(`Design a simple app-icon logo for the website "${host(u)}" (${ft.value || nice(u)}). Return ONLY JSON: {"bg":"#RRGGBB","inner":"..."}. bg = the brand's main color. inner = SVG shapes/paths markup for viewBox 0 0 24 24, mostly white, a simple geometric mark evoking the brand. No text, script, images or styles. Max 600 characters.`, { modelTier: 'quick' });
        const bg = /^#[0-9a-f]{6}$/i.test(r.bg) ? r.bg : '#B93B14';
        const inner = String(r.inner || '').replace(/<\s*(script|foreignObject|image|style|use)[\s\S]*?(<\/\s*\1\s*>|\/>|$)/gi, '').replace(/\son\w+\s*=/gi, ' x=').slice(0, 1500);
        logo = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="${bg}"/>${inner}</svg>`);
        pv();
        btn.textContent = 'Regenerate icon';
      } catch (e) {
        btn.textContent = 'Generation unavailable; upload a logo instead';
      }
      btn.disabled = false;
    };
  }

  $('#rl').onclick = () => { logo = undefined; $('#fl').value = ''; pv(); };
  pv();

  const go = () => {
    const u = norm(fu.value);
    if (!host(u)) {
      ferr.textContent = 'Please enter a valid website URL (for example, github.com).';
      fu.setAttribute('aria-invalid', 'true');
      fu.focus();
      return;
    }
    const t = ft.value.trim() || nice(u);
    const tags = parseTags($('#ftags').value);
    const to = $('#fc').value;
    if (b) {
      const from = find(edit.c);
      from.items = from.items.filter(i => i.id !== b.id);
      const updated = { id: b.id, title: t, url: u, logo, pinned: !!b.pinned };
      if (tags.length) updated.tags = tags;
      find(to).items.push(updated);
      announce(`Updated bookmark ${t}`);
    } else {
      const created = { ...B(t, u, tags), logo };
      find(to).items.push(created);
      announce(`Added bookmark ${t}`);
    }
    save();
    closeModal();
    render();
  };

  $('#ok').onclick = go;
  $('#mod').onkeydown = e => { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') go(); };
}

function catModal() {
  let ic = ICONS[0];
  openModal(`<h2 id="mod-title">Add category</h2>
   <label for="cn">Category name</label>
   <input id="cn" placeholder="e.g. Education" aria-describedby="cn-err">
   <div class="err" id="cn-err" role="alert"></div>
   <label>Category icon</label>
   ${iconPickerHTML(ic, 'ip')}
   <div class="mf"><button type="button" class="btn" data-x>Cancel</button><button type="button" class="btn p" id="ok">Create category</button></div>`);

  wireIconPicker($('#mod'), e => { ic = e; });
  const go = () => {
    const n = $('#cn').value.trim();
    if (!n) {
      $('#cn-err').textContent = 'Enter a name for the category.';
      $('#cn').setAttribute('aria-invalid', 'true');
      $('#cn').focus();
      return;
    }
    S.cats.push({ id: uid(), name: n, icon: ic, open: true, items: [] });
    save();
    closeModal();
    render();
    announce(`Created category ${n}`);
  };
  $('#ok').onclick = go;
  $('#mod').onkeydown = e => { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && !e.target.classList.contains('ipick-q')) go(); };
}

function confirmDeleteCategory(c) {
  openModal(`<h2 id="mod-title">Delete category</h2>
    <p class="note">Delete <b>${esc(c.name)}</b> and its ${c.items.length} ${c.items.length === 1 ? 'bookmark' : 'bookmarks'}? You can undo right after deleting.</p>
    <div class="mf">
      <button type="button" class="btn" data-x>Cancel</button>
      <button type="button" class="btn danger" id="confirm-del">Delete category</button>
    </div>`);
  $('#confirm-del').onclick = () => {
    const idx = S.cats.indexOf(c);
    const removedCat = cp(c);
    S.cats = S.cats.filter(x => x !== c);
    save();
    closeModal();
    render();
    announce(`Deleted category ${removedCat.name}`);
    showToast(`Deleted ${removedCat.name} (${removedCat.items.length})`, {
      actionLabel: 'Undo',
      duration: 6000,
      onAction: () => {
        S.cats.splice(Math.min(idx, S.cats.length), 0, removedCat);
        save();
        render();
        announce(`Restored category ${removedCat.name}`);
        showToast(`Restored ${removedCat.name}`);
      }
    });
  };
}

function confirmOpenAll(c) {
  const validItems = c.items.filter(i => /^https?:\/\//i.test(i.url));
  if (!validItems.length) {
    showToast('No valid HTTP/HTTPS links in ' + c.name);
    return;
  }
  openModal(`<h2 id="mod-title">Open all bookmarks</h2>
    <p class="note">Open all <b>${validItems.length}</b> ${validItems.length === 1 ? 'bookmark' : 'bookmarks'} in <b>${esc(c.name)}</b> in new tabs? Your browser may ask to allow multiple pop-ups.</p>
    <div class="mf">
      <button type="button" class="btn" data-x>Cancel</button>
      <button type="button" class="btn p" id="confirm-openall">Open ${validItems.length} ${validItems.length === 1 ? 'tab' : 'tabs'}</button>
    </div>`);
  $('#confirm-openall').onclick = () => {
    validItems.forEach(item => window.open(item.url, '_blank', 'noopener'));
    closeModal();
    announce(`Opened ${validItems.length} bookmarks from ${c.name}`);
    showToast(`Opened ${validItems.length} ${validItems.length === 1 ? 'tab' : 'tabs'} from ${c.name}`);
  };
}

function sanitizeHttpUrl(raw) {
  const u = norm(String(raw || ''));
  if (!/^https?:\/\//i.test(u) || !host(u)) return '';
  return u;
}

function sanitizeImportedCategories(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const rawCat of list) {
    if (!rawCat || typeof rawCat !== 'object') continue;
    const name = String(rawCat.name || '').trim().slice(0, 80);
    if (!name) continue;
    const icon = typeof rawCat.icon === 'string' && rawCat.icon.trim() ? rawCat.icon.trim() : 'svg:folder';
    const open = typeof rawCat.open === 'boolean' ? rawCat.open : true;
    const rawItems = Array.isArray(rawCat.items) ? rawCat.items : [];
    const items = [];
    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const url = sanitizeHttpUrl(rawItem.url);
      if (!url) continue;
      const title = String(rawItem.title || '').trim().slice(0, 120) || nice(url);
      const logo = typeof rawItem.logo === 'string' && /^data:image\/(png|jpeg|webp|svg\+xml);/i.test(rawItem.logo) ? rawItem.logo : undefined;
      const tags = parseTags(rawItem.tags);
      const item = { id: uid(), title, url, logo };
      if (rawItem.pinned) item.pinned = true;
      if (tags.length) item.tags = tags;
      items.push(item);
    }
    out.push({ id: uid(), name, icon, open, items });
  }
  return out;
}

function parseNetscapeBookmarksHTML(htmlText) {
  const doc = new DOMParser().parseFromString(htmlText, 'text/html');
  const rootDl = doc.querySelector('dl');
  if (!rootDl) return [];
  const catsMap = new Map();
  const addLink = (folderName, aEl) => {
    const url = sanitizeHttpUrl(aEl.getAttribute('href'));
    if (!url) return;
    const title = (aEl.textContent || '').trim().slice(0, 120) || nice(url);
    const key = folderName || 'Imported Bookmarks';
    if (!catsMap.has(key)) catsMap.set(key, { id: uid(), name: key, icon: 'svg:folder', open: true, items: [] });
    catsMap.get(key).items.push({ id: uid(), title, url });
  };

  function walkDl(dl, currentFolder) {
    for (const child of dl.children) {
      if (child.tagName === 'DT') {
        const h3 = child.querySelector(':scope > h3');
        const subDl = child.querySelector(':scope > dl');
        const link = child.querySelector(':scope > a');
        if (h3 && subDl) {
          walkDl(subDl, h3.textContent.trim().slice(0, 80) || currentFolder);
        } else if (link) {
          addLink(currentFolder, link);
        }
      } else if (child.tagName === 'DL') {
        walkDl(child, currentFolder);
      }
    }
  }

  walkDl(rootDl, 'Imported Bookmarks');
  if (!catsMap.size) {
    doc.querySelectorAll('a[href]').forEach(a => addLink('Imported Bookmarks', a));
  }
  return [...catsMap.values()].filter(c => c.items.length > 0);
}

function parseImportedFile(text, filename) {
  const trimmed = String(text || '').trim();
  if (!trimmed) throw new Error('The selected file is empty.');
  const looksJson = trimmed.startsWith('{') || trimmed.startsWith('[') || /\.json$/i.test(filename || '');
  if (looksJson) {
    let parsed;
    try { parsed = JSON.parse(trimmed); } catch (e) { throw new Error('Invalid JSON syntax.'); }
    const rawCats = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.categories) ? parsed.categories : null);
    if (!rawCats) throw new Error('JSON must be a DockHub export object with a "categories" array.');
    const cats = sanitizeImportedCategories(rawCats);
    if (!cats.length) throw new Error('No valid categories or HTTP/HTTPS bookmarks found in JSON.');
    return cats;
  }
  const htmlCats = parseNetscapeBookmarksHTML(trimmed);
  if (!htmlCats.length) throw new Error('No valid bookmarks found in this HTML file.');
  return htmlCats;
}

function buildNetscapeHTML(cats) {
  const lines = [
    '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    '<TITLE>DockHub Bookmarks</TITLE>',
    '<H1>DockHub Bookmarks</H1>',
    '<DL><p>'
  ];
  for (const c of cats) {
    lines.push(`  <DT><H3>${esc(c.name)}</H3>`);
    lines.push('  <DL><p>');
    for (const item of c.items) {
      lines.push(`    <DT><A HREF="${esc(item.url)}">${esc(item.title)}</A>`);
    }
    lines.push('  </DL><p>');
  }
  lines.push('</DL><p>');
  return lines.join('\n');
}

function triggerDownload(content, filename, mimeType) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importExportModal() {
  const totalBm = S.cats.reduce((acc, c) => acc + c.items.length, 0);
  const stamp = new Date().toISOString().slice(0, 10);

  openModal(`<h2 id="mod-title">Import &amp; Export Bookmarks</h2>
   <div class="io-section">
     <h3>Export backup</h3>
     <p>Download your current ${S.cats.length} ${S.cats.length === 1 ? 'category' : 'categories'} and ${totalBm} ${totalBm === 1 ? 'bookmark' : 'bookmarks'}.</p>
     <div style="display:flex;gap:8px;flex-wrap:wrap">
       <button type="button" class="btn" id="exp-json">${UI_ICONS.download}<span>Export JSON</span></button>
       <button type="button" class="btn" id="exp-html">${UI_ICONS.download}<span>Export HTML</span></button>
     </div>
   </div>
   <div class="io-section">
     <h3>Import from file</h3>
     <p>Supports DockHub JSON backups or Chrome, Edge, and Firefox HTML bookmark exports.</p>
     <label for="imp-file" style="margin-top:0">Select .json or .html file</label>
     <input id="imp-file" type="file" accept=".json,.html,.htm,application/json,text/html" aria-describedby="imp-err">
     <div class="err" id="imp-err" role="alert"></div>
     <div class="prev" id="imp-prev"><span style="color:var(--mut)">Select a file to preview categories and links before importing.</span></div>
     <div class="radio-group" role="radiogroup" aria-label="Import mode">
       <label class="radio-row"><input type="radio" name="imp-mode" value="merge" checked><span>Merge with existing categories (skip duplicate URLs)</span></label>
       <label class="radio-row"><input type="radio" name="imp-mode" value="replace"><span>Replace current dock with imported categories</span></label>
     </div>
   </div>
   <div class="mf">
     <button type="button" class="btn" data-x>Close</button>
     <button type="button" class="btn p" id="imp-go" disabled>Import bookmarks</button>
   </div>`);

  let parsedCats = null;

  $('#exp-json').onclick = () => {
    const payload = JSON.stringify({ app: 'DockHub', version: VERSION, exportedAt: new Date().toISOString(), categories: S.cats }, null, 2);
    triggerDownload(payload, `dockhub-bookmarks-${stamp}.json`, 'application/json');
    showToast(`Exported ${totalBm} bookmarks as JSON`);
  };

  $('#exp-html').onclick = () => {
    triggerDownload(buildNetscapeHTML(S.cats), `dockhub-bookmarks-${stamp}.html`, 'text/html');
    showToast(`Exported ${totalBm} bookmarks as HTML`);
  };

  $('#imp-file').onchange = async e => {
    const file = e.target.files[0];
    const errEl = $('#imp-err');
    const prevEl = $('#imp-prev');
    const goBtn = $('#imp-go');
    errEl.textContent = '';
    parsedCats = null;
    goBtn.disabled = true;
    if (!file) {
      prevEl.innerHTML = '<span style="color:var(--mut)">Select a file to preview categories and links before importing.</span>';
      return;
    }
    try {
      const text = await file.text();
      parsedCats = parseImportedFile(text, file.name);
      const countBm = parsedCats.reduce((acc, c) => acc + c.items.length, 0);
      prevEl.innerHTML = `<div><b>Ready to import:</b> ${parsedCats.length} ${parsedCats.length === 1 ? 'category' : 'categories'} &middot; ${countBm} ${countBm === 1 ? 'bookmark' : 'bookmarks'}</div>`;
      goBtn.disabled = false;
    } catch (err) {
      errEl.textContent = (err && err.message) || 'Could not read this file.';
      prevEl.innerHTML = '<span style="color:var(--mut)">No valid bookmarks loaded.</span>';
    }
  };

  $('#imp-go').onclick = () => {
    if (!parsedCats || !parsedCats.length) return;
    const mode = ($('#mod input[name="imp-mode"]:checked') || {}).value || 'merge';
    let addedCount = 0;
    if (mode === 'replace') {
      S.cats = parsedCats;
      addedCount = parsedCats.reduce((acc, c) => acc + c.items.length, 0);
    } else {
      for (const impCat of parsedCats) {
        const existing = S.cats.find(c => c.name.trim().toLowerCase() === impCat.name.trim().toLowerCase());
        if (existing) {
          const seenUrls = new Set(existing.items.map(i => i.url.toLowerCase()));
          for (const item of impCat.items) {
            if (!seenUrls.has(item.url.toLowerCase())) {
              existing.items.push(item);
              seenUrls.add(item.url.toLowerCase());
              addedCount++;
            }
          }
        } else {
          S.cats.push(impCat);
          addedCount += impCat.items.length;
        }
      }
    }
    save();
    closeModal();
    render();
    announce(`Imported ${addedCount} bookmarks`);
    showToast(`Imported ${addedCount} ${addedCount === 1 ? 'bookmark' : 'bookmarks'}`);
  };
}

function prefsModal() {
  const accentButtons = Object.values(ACCENTS).map(a => {
    const color = S.dark ? a.dark : a.light;
    return `<button type="button" class="accent-btn" data-acc="${esc(a.id)}" aria-pressed="${S.accent === a.id ? 'true' : 'false'}">
      <span class="accent-swatch" style="background:${color}" aria-hidden="true"></span>
      <span>${esc(a.name)}</span>
    </button>`;
  }).join('');

  const engineOptions = Object.values(SEARCH_ENGINES).map(e =>
    `<option value="${esc(e.id)}" ${S.searchEngine === e.id ? 'selected' : ''}>${esc(e.name)} (${esc(e.prefix)} prefix)</option>`
  ).join('');

  openModal(`<h2 id="mod-title">Dock Preferences</h2>
   <div class="io-section" style="margin-top:0">
     <h3>Theme accent</h3>
     <p>Choose a high-contrast accent color for buttons, focus rings, and active markers.</p>
     <div class="accent-grid">${accentButtons}</div>
   </div>
   <div class="io-section">
     <h3>Default web search</h3>
     <p>Used when you press Enter in search or click the web search banner. Quick prefixes like <code>gh:</code> or <code>ddg:</code> override this anytime.</p>
     <label for="pref-se" style="margin-top:0">Default search engine</label>
     <select id="pref-se">${engineOptions}</select>
   </div>
   <div class="io-section">
     <h3>Clock format</h3>
     <label class="radio-row"><input id="pref-24" type="checkbox" ${S.clock24 ? 'checked' : ''}><span>Use 24-hour time format</span></label>
   </div>
   <div class="mf"><button type="button" class="btn p" data-x>Done</button></div>`);

  $('#mod').querySelectorAll('[data-acc]').forEach(btn => {
    btn.onclick = () => {
      S.accent = btn.dataset.acc;
      savePrefs();
      $('#mod').querySelectorAll('[data-acc]').forEach(x => x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'));
      render();
      showToast('Accent updated: ' + ACCENTS[S.accent].name);
    };
  });

  $('#pref-se').onchange = e => {
    S.searchEngine = e.target.value;
    savePrefs();
    render();
    showToast('Default search: ' + SEARCH_ENGINES[S.searchEngine].name);
  };

  $('#pref-24').onchange = e => {
    S.clock24 = !!e.target.checked;
    savePrefs();
    updateClock();
  };
}

function shortcutsModal() {
  const rows = [
    ['Focus search bar', '/'],
    ['Open domain or search web', 'Enter (in search)'],
    ['Quick engine search', 'g:  ddg:  p:  b:  gh:  yt:'],
    ['Reorder focused bookmark or category', 'Alt + Arrow Up / Down'],
    ['Navigate bookmark menu', 'Arrow Up / Down'],
    ['Open keyboard shortcuts', '?'],
    ['Close dialog or menu', 'Esc']
  ];

  openModal(`<h2 id="mod-title">Keyboard Shortcuts</h2>
   <p class="note">Use these keys to navigate, search, and reorder your dock without a mouse.</p>
   <div class="kbd-list">${rows.map(([label, keys]) => `<div class="kbd-row"><span>${esc(label)}</span><kbd>${esc(keys)}</kbd></div>`).join('')}</div>
   <div class="mf"><button type="button" class="btn p" data-x>Close</button></div>`);
}
