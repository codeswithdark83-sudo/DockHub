/* DockHub: add / edit bookmark, category and confirmation modals */

function bmModal(catId, edit) {
  if (!S.cats.length) { catModal(); return; }
  const b = edit ? find(edit.c).items.find(i => i.id === edit.b) : null;
  const cur = edit ? edit.c : (catId || S.cats[0].id);
  const hasClaudeAI = !!(window.claude && typeof window.claude.use === 'function');

  openModal(`<h2 id="mod-title">${b ? 'Edit bookmark' : 'Add bookmark'}</h2>
   <label for="fu">URL</label>
   <input id="fu" type="url" placeholder="github.com" value="${b ? esc(b.url) : ''}" aria-describedby="fu-err">
   <div class="err" id="fu-err" role="alert"></div>
   <div class="prev" id="pv"></div>
   <label for="ft">Nickname / title (auto-filled from URL)</label>
   <input id="ft" placeholder="GitHub" value="${b ? esc(b.title) : ''}">
   <label for="fl">Custom logo (optional, auto-detected for popular sites)</label>
   <div style="display:flex;gap:8px;align-items:center"><input id="fl" type="file" accept="image/*"><button class="btn" id="rl" type="button">Clear</button></div>
   ${hasClaudeAI ? '<button class="btn" id="ai" type="button" style="width:100%;margin-top:8px">Auto-generate icon for this site</button>' : ''}
   <label for="fc">Category</label>
   <select id="fc">${S.cats.map(c => `<option value="${esc(c.id)}" ${c.id === cur ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
   <div class="mf"><button type="button" class="btn" data-x>Cancel</button><button type="button" class="btn p" id="ok">${b ? 'Save changes' : 'Add bookmark'}</button></div>`);

  let touched = !!b;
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
    const to = $('#fc').value;
    if (b) {
      const from = find(edit.c);
      from.items = from.items.filter(i => i.id !== b.id);
      find(to).items.push({ id: b.id, title: t, url: u, logo });
      announce(`Updated bookmark ${t}`);
    } else {
      find(to).items.push({ ...B(t, u), logo });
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
    <p class="note">Delete <b>${esc(c.name)}</b> and its ${c.items.length} ${c.items.length === 1 ? 'bookmark' : 'bookmarks'}? This cannot be undone.</p>
    <div class="mf">
      <button type="button" class="btn" data-x>Cancel</button>
      <button type="button" class="btn danger" id="confirm-del">Delete category</button>
    </div>`);
  $('#confirm-del').onclick = () => {
    S.cats = S.cats.filter(x => x !== c);
    save();
    closeModal();
    render();
    announce(`Deleted category ${c.name}`);
  };
}
