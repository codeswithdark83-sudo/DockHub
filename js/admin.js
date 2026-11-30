/* DockHub: admin dashboard (users list, CSV export) */

async function adminModal() {
  openModal('<h2 id="mod-title">Admin dashboard</h2><p class="note">Loading registered users...</p>');
  $('#mod').style.maxWidth = '760px';
  let rows = null, err = '';
  try {
    const { data, error } = await sb.rpc('admin_list_users');
    if (error) throw error;
    rows = data.map(r => ({
      name: r.name,
      email: r.email,
      provider: r.provider,
      joined: Date.parse(r.created_at),
      lastSeen: r.last_sign_in_at ? Date.parse(r.last_sign_in_at) : 0
    }));
  } catch (e) {
    err = 'Could not load users: ' + ((e && e.message) || 'error') + '. Only the configured admin account can view this.';
  }

  const wk = Date.now() - 6048e5;
  const fmt = t => t ? new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '-';
  const td = 'padding:9px 8px';
  const stat = (n, l) => `<div class="admin-stat"><b>${n}</b><span>${l}</span></div>`;

  let h = '<h2 id="mod-title">Admin dashboard</h2>';
  if (rows) {
    h += `<div class="admin-stats">${stat(rows.length, 'Total users')}${stat(rows.filter(r => r.lastSeen > wk).length, 'Active (7 days)')}${stat(rows.filter(r => r.joined > wk).length, 'New (7 days)')}${stat(rows.filter(r => r.provider === 'google').length, 'Via Google')}</div>
     <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">
       <thead><tr style="color:var(--mut);text-align:left"><th scope="col" style="padding:6px 8px">Name</th><th scope="col" style="padding:6px 8px">Email</th><th scope="col" style="padding:6px 8px">Method</th><th scope="col" style="padding:6px 8px">Joined</th><th scope="col" style="padding:6px 8px">Last sign-in</th></tr></thead>
       <tbody>${rows.map(r => `<tr style="border-top:1px solid var(--bd)"><td style="${td}">${esc(r.name || '')}</td><td style="${td}">${esc(r.email || '')}</td><td style="${td}">${esc(r.provider || '')}</td><td style="${td};white-space:nowrap">${fmt(r.joined)}</td><td style="${td};white-space:nowrap">${fmt(r.lastSeen)}</td></tr>`).join('') || '<tr><td colspan="5" style="padding:14px;color:var(--mut)">No users registered yet.</td></tr>'}</tbody>
     </table></div>`;
  } else {
    h += `<div class="err" role="alert">${esc(err)}</div>`;
  }
  h += `<div class="mf">${rows ? `<button type="button" class="btn" id="csv">${UI_ICONS.download}<span>Export CSV</span></button>` : '<button type="button" class="btn" id="ad-retry">Retry</button>'}<button type="button" class="btn p" data-x>Close</button></div>`;
  $('#mod').innerHTML = h;

  if ($('#ad-retry')) $('#ad-retry').onclick = adminModal;
  if (rows) {
    $('#csv').onclick = () => {
      const qVal = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const t = ['Name,Email,Method,Joined,Last sign-in', ...rows.map(r => [r.name, r.email, r.provider, new Date(r.joined).toISOString(), r.lastSeen ? new Date(r.lastSeen).toISOString() : ''].map(qVal).join(','))].join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' }));
      a.download = 'dockhub-users.csv';
      a.click();
    };
  }
}
