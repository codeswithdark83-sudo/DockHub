/* DockHub: desktop & touch drag-and-drop reordering, tags, recent tracking, and keyboard shortcuts */

let dnd = null, armCat = false;
let tdnd = null, suppressClickUntil = 0;

function moveBookmark(srcCatId, bmId, destCatId, targetBmId, after) {
  const src = find(srcCatId);
  const item = src && src.items.find(i => i.id === bmId);
  const dest = find(destCatId);
  if (!item || !dest) return false;
  src.items = src.items.filter(i => i.id !== bmId);
  let idx = dest.items.length;
  if (targetBmId && targetBmId !== bmId) {
    const foundIdx = dest.items.findIndex(i => i.id === targetBmId);
    if (foundIdx >= 0) idx = after ? foundIdx + 1 : foundIdx;
  }
  dest.items.splice(idx, 0, item);
  return true;
}

function moveCategory(srcCatId, targetCatId, after) {
  if (!targetCatId || srcCatId === targetCatId) return false;
  const from = S.cats.findIndex(c => c.id === srcCatId);
  if (from < 0) return false;
  const item = S.cats[from];
  S.cats.splice(from, 1);
  let idx = S.cats.findIndex(c => c.id === targetCatId);
  if (idx < 0) { S.cats.splice(from, 0, item); return false; }
  if (after) idx++;
  S.cats.splice(idx, 0, item);
  return true;
}

$('#root').addEventListener('mousedown', e => {
  armCat = !!e.target.closest('.grip');
});

$('#root').addEventListener('dragstart', e => {
  const card = e.target.closest('.card');
  if (card) {
    dnd = { type: 'bm', catId: card.closest('.cat').dataset.c, bmId: card.dataset.b };
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', card.dataset.b); } catch (er) {}
    setTimeout(() => card.classList.add('dragging'), 0);
    return;
  }
  const cat = e.target.closest('.cat');
  if (cat) {
    if (!armCat) { e.preventDefault(); return; }
    dnd = { type: 'cat', catId: cat.dataset.c };
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', cat.dataset.c); } catch (er) {}
    cat.classList.add('dragging');
  }
});

$('#root').addEventListener('dragover', e => {
  if (!dnd) return;
  if (dnd.type === 'bm') {
    const card = e.target.closest('.card'), items = e.target.closest('.items');
    if (!card && !items) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    document.querySelectorAll('.card.drag-over').forEach(x => x.classList.remove('drag-over', 'drag-after'));
    if (card && card.dataset.b !== dnd.bmId) {
      const r = card.getBoundingClientRect();
      const after = (e.clientX - r.left) > r.width / 2;
      card.classList.add('drag-over');
      card.classList.toggle('drag-after', after);
    }
  } else if (dnd.type === 'cat') {
    const cat = e.target.closest('.cat');
    if (!cat) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    document.querySelectorAll('.cat.drag-over').forEach(x => x.classList.remove('drag-over', 'drag-after'));
    if (cat.dataset.c !== dnd.catId) {
      const r = cat.getBoundingClientRect();
      const after = (e.clientY - r.top) > r.height / 2;
      cat.classList.add('drag-over');
      cat.classList.toggle('drag-after', after);
    }
  }
});

$('#root').addEventListener('drop', e => {
  if (!dnd) return;
  e.preventDefault();
  if (dnd.type === 'bm') {
    const destCat = e.target.closest('.cat');
    if (!destCat) { dnd = null; return; }
    const card = e.target.closest('.card');
    let after = false;
    if (card && card.dataset.b !== dnd.bmId) {
      const r = card.getBoundingClientRect();
      after = (e.clientX - r.left) > r.width / 2;
    }
    if (moveBookmark(dnd.catId, dnd.bmId, destCat.dataset.c, card ? card.dataset.b : null, after)) {
      save();
      render();
    }
  } else if (dnd.type === 'cat') {
    const cat = e.target.closest('.cat');
    if (!cat || cat.dataset.c === dnd.catId) { dnd = null; return; }
    const r = cat.getBoundingClientRect();
    const after = (e.clientY - r.top) > r.height / 2;
    if (moveCategory(dnd.catId, cat.dataset.c, after)) {
      save();
      render();
    }
  }
  dnd = null;
});

$('#root').addEventListener('dragend', () => {
  document.querySelectorAll('.dragging').forEach(x => x.classList.remove('dragging'));
  document.querySelectorAll('.drag-over').forEach(x => x.classList.remove('drag-over', 'drag-after'));
  dnd = null;
  armCat = false;
});

/* Touch drag-and-drop for phones and touchscreens (260ms long-press on card or category header) */
function clearTouchVisuals() {
  document.querySelectorAll('.dragging').forEach(x => x.classList.remove('dragging'));
  document.querySelectorAll('.drag-over').forEach(x => x.classList.remove('drag-over', 'drag-after'));
  document.body.classList.remove('touch-dnd-active');
  if (tdnd && tdnd.ghost) tdnd.ghost.remove();
}

function activateTouchDrag(state) {
  state.active = true;
  const el = state.el;
  const rect = el.getBoundingClientRect();
  const ghost = el.cloneNode(true);
  ghost.classList.add('touch-ghost');
  ghost.style.width = rect.width + 'px';
  ghost.style.left = rect.left + 'px';
  ghost.style.top = rect.top + 'px';
  document.body.appendChild(ghost);
  document.body.classList.add('touch-dnd-active');
  el.classList.add('dragging');
  state.ghost = ghost;
  state.offX = state.startX - rect.left;
  state.offY = state.startY - rect.top;
  if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
}

$('#root').addEventListener('touchstart', e => {
  if (!e.touches || e.touches.length !== 1) return;
  if (e.target.closest('.menu, button, input, select, [contenteditable="true"]')) return;
  const touch = e.touches[0];
  const card = e.target.closest('.card');
  const grip = e.target.closest('.grip');
  const catHeader = e.target.closest('.ch');
  if (!card && !grip && !catHeader) return;

  const state = {
    type: card ? 'bm' : 'cat',
    el: card || e.target.closest('.cat'),
    catId: e.target.closest('.cat').dataset.c,
    bmId: card ? card.dataset.b : null,
    startX: touch.clientX,
    startY: touch.clientY,
    lastX: touch.clientX,
    lastY: touch.clientY,
    active: false,
    ghost: null,
    targetCatId: null,
    targetBmId: null,
    after: false,
    timer: null
  };

  if (grip) {
    activateTouchDrag(state);
  } else {
    state.timer = setTimeout(() => {
      if (tdnd === state && !state.active) activateTouchDrag(state);
    }, 260);
  }
  tdnd = state;
}, { passive: true });

$('#root').addEventListener('touchmove', e => {
  if (!tdnd || !e.touches || !e.touches.length) return;
  const touch = e.touches[0];
  tdnd.lastX = touch.clientX;
  tdnd.lastY = touch.clientY;

  if (!tdnd.active) {
    if (Math.hypot(touch.clientX - tdnd.startX, touch.clientY - tdnd.startY) > 8) {
      clearTimeout(tdnd.timer);
      tdnd = null;
    }
    return;
  }

  e.preventDefault();
  if (tdnd.ghost) {
    tdnd.ghost.style.left = (touch.clientX - tdnd.offX) + 'px';
    tdnd.ghost.style.top = (touch.clientY - tdnd.offY) + 'px';
  }

  if (touch.clientY < 75) window.scrollBy(0, -10);
  else if (touch.clientY > window.innerHeight - 75) window.scrollBy(0, 10);

  document.querySelectorAll('.drag-over').forEach(x => x.classList.remove('drag-over', 'drag-after'));
  const under = document.elementFromPoint(touch.clientX, touch.clientY);
  if (!under) return;

  if (tdnd.type === 'bm') {
    const targetCat = under.closest('.cat');
    const targetCard = under.closest('.card');
    if (targetCat) {
      tdnd.targetCatId = targetCat.dataset.c;
      if (targetCard && targetCard.dataset.b !== tdnd.bmId) {
        const r = targetCard.getBoundingClientRect();
        tdnd.targetBmId = targetCard.dataset.b;
        tdnd.after = (touch.clientX - r.left) > r.width / 2;
        targetCard.classList.add('drag-over');
        targetCard.classList.toggle('drag-after', tdnd.after);
      } else {
        tdnd.targetBmId = null;
        tdnd.after = false;
      }
    }
  } else {
    const targetCat = under.closest('.cat');
    if (targetCat && targetCat.dataset.c !== tdnd.catId) {
      const r = targetCat.getBoundingClientRect();
      tdnd.targetCatId = targetCat.dataset.c;
      tdnd.after = (touch.clientY - r.top) > r.height / 2;
      targetCat.classList.add('drag-over');
      targetCat.classList.toggle('drag-after', tdnd.after);
    }
  }
}, { passive: false });

function finishTouchDrag() {
  if (!tdnd) return;
  clearTimeout(tdnd.timer);
  const state = tdnd;
  tdnd = null;
  if (!state.active) return;

  suppressClickUntil = Date.now() + 400;
  clearTouchVisuals();

  if (state.type === 'bm' && state.targetCatId) {
    if (moveBookmark(state.catId, state.bmId, state.targetCatId, state.targetBmId, state.after)) {
      save();
      render();
      announce('Reordered bookmark');
    }
  } else if (state.type === 'cat' && state.targetCatId) {
    if (moveCategory(state.catId, state.targetCatId, state.after)) {
      save();
      render();
      announce('Reordered category');
    }
  }
}

$('#root').addEventListener('touchend', finishTouchDrag);
$('#root').addEventListener('touchcancel', () => {
  if (!tdnd) return;
  clearTimeout(tdnd.timer);
  clearTouchVisuals();
  tdnd = null;
});

$('#root').addEventListener('click', e => {
  if (Date.now() < suppressClickUntil) {
    e.preventDefault();
    e.stopPropagation();
    return;
  }

  const linkEl = e.target.closest('a[data-bm-id]');
  if (linkEl && !e.target.closest('[data-act="menu"]')) {
    recordRecent(linkEl.dataset.bmId);
    setTimeout(() => render(), 60);
    return;
  }

  const tagBtn = e.target.closest('[data-tag]');
  if (tagBtn) {
    closeMenus();
    const nextTag = tagBtn.dataset.tag;
    activeTag = activeTag === nextTag ? '' : nextTag;
    render();
    return;
  }

  const jumpBtn = e.target.closest('[data-jump]');
  if (jumpBtn) {
    closeMenus();
    const cid = jumpBtn.dataset.jump;
    const cat = find(cid);
    if (cat && !cat.open) {
      cat.open = true;
      save();
      render();
    }
    const sec = document.getElementById('cat-' + cid);
    if (sec) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      sec.classList.add('is-targeted');
      setTimeout(() => sec.classList.remove('is-targeted'), 1200);
    }
    return;
  }

  if (e.target.closest('#toggleAll')) {
    closeMenus();
    const allOpen = S.cats.every(c => c.open);
    S.cats.forEach(c => { c.open = !allOpen; });
    save();
    render();
    announce(allOpen ? 'All categories collapsed' : 'All categories expanded');
    return;
  }

  if (e.target.closest('.menu')) {
    const m = e.target.closest('button[data-m]');
    if (!m) return;
    e.preventDefault();
    e.stopPropagation();
    const cid = e.target.closest('.cat').dataset.c;
    const bid = e.target.closest('.card').dataset.b;
    if (m.dataset.m === 'edit') {
      closeMenus();
      bmModal(null, { c: cid, b: bid });
    } else if (m.dataset.m === 'copy') {
      const c = find(cid);
      const item = c && c.items.find(i => i.id === bid);
      closeMenus();
      if (item) {
        copyText(item.url).then(ok => {
          showToast(ok ? 'Copied URL: ' + (host(item.url) || item.url) : 'Could not copy URL');
          announce(ok ? `Copied URL for ${item.title}` : 'Could not copy URL');
        });
      }
    } else if (m.dataset.m === 'pin') {
      const c = find(cid);
      const item = c && c.items.find(i => i.id === bid);
      if (item) {
        item.pinned = !item.pinned;
        save();
        closeMenus();
        render();
        showToast((item.pinned ? 'Pinned ' : 'Unpinned ') + item.title);
        announce((item.pinned ? 'Pinned ' : 'Unpinned ') + item.title);
      } else {
        closeMenus();
      }
    } else if (m.dataset.m === 'del') {
      const c = find(cid);
      const idx = c.items.findIndex(i => i.id === bid);
      const removed = idx >= 0 ? cp(c.items[idx]) : null;
      c.items = c.items.filter(i => i.id !== bid);
      save();
      closeMenus();
      render();
      if (removed) {
        announce(`Deleted bookmark ${removed.title}`);
        showToast(`Deleted ${removed.title}`, {
          actionLabel: 'Undo',
          duration: 5000,
          onAction: () => {
            const target = find(cid);
            if (!target) return;
            target.items.splice(Math.min(idx, target.items.length), 0, removed);
            save();
            render();
            announce(`Restored bookmark ${removed.title}`);
            showToast(`Restored ${removed.title}`);
          }
        });
      }
    } else {
      const c = find(cid);
      const idx = c.items.findIndex(i => i.id === bid);
      const to = m.dataset.m === 'up' ? idx - 1 : idx + 1;
      if (to >= 0 && to < c.items.length) {
        [c.items[idx], c.items[to]] = [c.items[to], c.items[idx]];
        save();
        announce(`Moved bookmark ${m.dataset.m === 'up' ? 'up' : 'down'}`);
      }
      closeMenus();
      render();
    }
    return;
  }

  closeMenus();
  const t = e.target.closest('[data-act],[data-web]');
  if (!t) return;

  if (t.dataset.web !== undefined) {
    const ws = resolveWebSearch(q.trim());
    window.open(ws.url, '_blank', 'noopener');
    return;
  }

  const a = t.dataset.act;
  if (a === 'newcat') { catModal(); return; }
  if (a === 'importexport') { importExportModal(); return; }
  if (a === 'prefs') { prefsModal(); return; }
  if (a === 'shortcuts') { shortcutsModal(); return; }
  if (a === 'toggleguide') { S.showGuide = !S.showGuide; savePrefs(); render(); return; }
  if (a === 'clearrecent') { clearRecent(); render(); showToast('Cleared recent links'); return; }
  if (a === 'clearq') { q = ''; activeTag = ''; $('#q').value = ''; render(); $('#q').focus(); return; }
  if (a === 'retry-sync') { if (typeof pushNow === 'function') pushNow(true); return; }
  if (a === 'dismiss-err') { S.syncError = ''; render(); return; }
  if (a === 'unpin') {
    const c = find(t.dataset.c);
    const item = c && c.items.find(i => i.id === t.dataset.b);
    if (item) {
      item.pinned = false;
      save();
      render();
      showToast('Unpinned ' + item.title);
      announce('Unpinned ' + item.title);
    }
    return;
  }

  const catEl = e.target.closest('.cat');
  const c = catEl ? find(catEl.dataset.c) : null;
  if (!c) return;

  if (a === 'menu') {
    e.preventDefault();
    e.stopPropagation();
    const card = t.closest('.card');
    const idx = c.items.findIndex(i => i.id === card.dataset.b);
    const item = c.items[idx];
    t.classList.add('o');
    t.setAttribute('aria-expanded', 'true');
    const m = document.createElement('div');
    m.className = 'menu';
    m.setAttribute('role', 'menu');
    m.innerHTML = `<button type="button" role="menuitem" data-m="edit">${UI_ICONS.edit}<span>Edit</span></button>
      <button type="button" role="menuitem" data-m="pin">${UI_ICONS.pin}<span>${item && item.pinned ? 'Unpin' : 'Pin to Quick Bar'}</span></button>
      <button type="button" role="menuitem" data-m="copy">${UI_ICONS.copy}<span>Copy URL</span></button>
      <button type="button" role="menuitem" data-m="up" ${idx <= 0 ? 'disabled' : ''}>${UI_ICONS.up}<span>Move up</span></button>
      <button type="button" role="menuitem" data-m="down" ${idx >= c.items.length - 1 ? 'disabled' : ''}>${UI_ICONS.down}<span>Move down</span></button>
      <button type="button" role="menuitem" data-m="del" class="del">${UI_ICONS.trash}<span>Delete</span></button>`;
    card.appendChild(m);
    card.style.overflow = 'visible';
    card.classList.add('mo');
    catEl.classList.add('mo');
    const firstItem = m.querySelector('button:not([disabled])');
    if (firstItem) firstItem.focus();
  } else if (a === 'toggle') {
    c.open = !c.open;
    save();
    catEl.classList.toggle('closed', !c.open);
    t.setAttribute('aria-expanded', c.open ? 'true' : 'false');
    t.setAttribute('aria-label', `${c.open ? 'Collapse' : 'Expand'} ${c.name}`);
  } else if (a === 'icon') {
    const cid = c.id;
    openModal(`<h2 id="mod-title">Choose category icon</h2>${iconPickerHTML(c.icon, 'ip2')}<div class="mf"><button type="button" class="btn p" data-x>Done</button></div>`);
    wireIconPicker($('#mod'), icon => { find(cid).icon = icon; save(); render(); });
  } else if (a === 'add') {
    bmModal(c.id);
  } else if (a === 'openall') {
    confirmOpenAll(c);
  } else if (a === 'sortcat') {
    if (c.items.length > 1) {
      c.items.sort((x, y) => x.title.localeCompare(y.title, undefined, { sensitivity: 'base' }));
      save();
      render();
      showToast(`Sorted ${c.name} A-Z`);
      announce(`Sorted ${c.name} alphabetically`);
    }
  } else if (a === 'catup' || a === 'catdown') {
    const idx = S.cats.findIndex(x => x === c);
    const to = a === 'catup' ? idx - 1 : idx + 1;
    if (to >= 0 && to < S.cats.length) {
      [S.cats[idx], S.cats[to]] = [S.cats[to], S.cats[idx]];
      save();
      render();
      announce(`Moved ${c.name} ${a === 'catup' ? 'up' : 'down'}`);
    }
  } else if (a === 'delcat') {
    if (!c.items.length) {
      const idx = S.cats.indexOf(c);
      const removedCat = cp(c);
      S.cats = S.cats.filter(x => x !== c);
      save();
      render();
      announce(`Deleted category ${removedCat.name}`);
      showToast(`Deleted ${removedCat.name}`, {
        actionLabel: 'Undo',
        duration: 5000,
        onAction: () => {
          S.cats.splice(Math.min(idx, S.cats.length), 0, removedCat);
          save();
          render();
          announce(`Restored category ${removedCat.name}`);
          showToast(`Restored ${removedCat.name}`);
        }
      });
    } else {
      confirmDeleteCategory(c);
    }
  }
});

$('#root').addEventListener('keydown', e => {
  if (e.target.dataset.act === 'title' && e.key === 'Enter') {
    e.preventDefault();
    e.target.blur();
    return;
  }

  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const card = e.target.closest('.card');
    if (card) {
      e.preventDefault();
      const cid = card.closest('.cat').dataset.c;
      const bid = card.dataset.b;
      const c = find(cid);
      const idx = c.items.findIndex(i => i.id === bid);
      const dir = (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 1;
      const to = idx + dir;
      if (to >= 0 && to < c.items.length) {
        [c.items[idx], c.items[to]] = [c.items[to], c.items[idx]];
        save();
        render();
        const moved = document.querySelector(`.card[data-b="${bid}"] .card-link`);
        if (moved) moved.focus();
        announce(`Moved ${c.items[to].title} ${dir < 0 ? 'up' : 'down'}`);
      }
      return;
    }

    const catEl = e.target.closest('.cat');
    if (catEl && !e.target.isContentEditable) {
      e.preventDefault();
      const cid = catEl.dataset.c;
      const idx = S.cats.findIndex(x => x.id === cid);
      const dir = (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 1;
      const to = idx + dir;
      if (to >= 0 && to < S.cats.length) {
        [S.cats[idx], S.cats[to]] = [S.cats[to], S.cats[idx]];
        save();
        render();
        const movedBtn = document.querySelector(`.cat[data-c="${cid}"] .ci`);
        if (movedBtn) movedBtn.focus();
        announce(`Moved category ${S.cats[to].name} ${dir < 0 ? 'up' : 'down'}`);
      }
      return;
    }
  }

  const menu = e.target.closest('.menu');
  if (menu) {
    const items = [...menu.querySelectorAll('button:not([disabled])')];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(i + 1) % items.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length].focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      const trigger = menu.closest('.card').querySelector('[data-act="menu"]');
      closeMenus();
      if (trigger) trigger.focus();
    }
  }
});

$('#root').addEventListener('focusout', e => {
  if (e.target.dataset.act === 'title') {
    const c = find(e.target.closest('.cat').dataset.c);
    const next = e.target.textContent.trim();
    c.name = next || c.name;
    save();
    e.target.textContent = c.name;
  }
});

document.addEventListener('click', e => {
  if (!e.target.closest('.menu,[data-act=menu]')) closeMenus();
});

$('#ov').addEventListener('click', e => {
  if (e.target.id === 'ov' || e.target.closest('[data-x]')) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#ov').classList.contains('s')) closeModal();
    closeMenus();
    return;
  }
  const inField = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
  if (inField) return;
  if (e.key === '/') {
    e.preventDefault();
    $('#q').focus();
  } else if (e.key === '?' && !$('#ov').classList.contains('s') && !$('#gate').classList.contains('show')) {
    e.preventDefault();
    shortcutsModal();
  }
});

$('#q').addEventListener('input', e => {
  q = e.target.value;
  render();
});

$('#q').addEventListener('keydown', e => {
  if (e.key === 'Enter' && q.trim()) {
    const ql = q.trim();
    if (/^[\w-]+(\.[\w-]+)+/.test(ql) && !/\s/.test(ql)) window.open(norm(ql), '_blank', 'noopener');
    else window.open(resolveWebSearch(ql).url, '_blank', 'noopener');
  }
});
