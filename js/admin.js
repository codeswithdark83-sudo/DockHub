/* DockHub: admin dashboard (users list, CSV export) */

async function adminModal(){
  openModal('<h3>Admin dashboard</h3><p class="note">Loading users…</p>');$('#mod').style.maxWidth='760px';
  let rows=null,err='';
  try{const {data,error}=await sb.rpc('admin_list_users');if(error)throw error;
    rows=data.map(r=>({name:r.name,email:r.email,provider:r.provider,joined:Date.parse(r.created_at),lastSeen:r.last_sign_in_at?Date.parse(r.last_sign_in_at):0}))}
  catch(e){err='Could not load users: '+((e&&e.message)||'error')+'. Only the admin account can view this.'}
  const wk=Date.now()-6048e5,f=t=>t?new Date(t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'}):'–',td='padding:8px 6px';
  const stat=(n,l)=>`<div class="prev" style="flex:1;flex-direction:column;align-items:flex-start;gap:2px;margin:0"><b style="font-size:22px">${n}</b><span style="color:var(--mut);font-size:12px">${l}</span></div>`;
  let h='<h3>Admin dashboard</h3>';
  if(rows){h+=`<div style="display:flex;gap:10px;margin-bottom:14px">${stat(rows.length,'Total users')}${stat(rows.filter(r=>r.lastSeen>wk).length,'Active (7 days)')}${stat(rows.filter(r=>r.joined>wk).length,'New (7 days)')}${stat(rows.filter(r=>r.provider==='google').length,'Via Google')}</div>
   <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr style="color:var(--mut);text-align:left"><th style="padding:6px">Name</th><th style="padding:6px">Email</th><th style="padding:6px">Method</th><th style="padding:6px">Joined</th><th style="padding:6px">Last sign-in</th></tr></thead><tbody>${rows.map(r=>`<tr style="border-top:1px solid var(--bd)"><td style="${td}">${esc(r.name||'')}</td><td style="${td}">${esc(r.email||'')}</td><td style="${td}">${esc(r.provider||'')}</td><td style="${td};white-space:nowrap">${f(r.joined)}</td><td style="${td};white-space:nowrap">${f(r.lastSeen)}</td></tr>`).join('')||'<tr><td colspan="5" style="padding:14px;color:var(--mut)">No users yet.</td></tr>'}</tbody></table></div>`}
  else h+=`<div class="err">${esc(err)}</div>`;
  h+=`<div class="mf">${rows?'<button class="btn" id="csv">⬇ Export CSV</button>':''}<button class="btn p" data-x>Close</button></div>`;
  $('#mod').innerHTML=h;
  if(rows)$('#csv').onclick=()=>{const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';const t=['Name,Email,Method,Joined,Last sign-in',...rows.map(r=>[r.name,r.email,r.provider,new Date(r.joined).toISOString(),r.lastSeen?new Date(r.lastSeen).toISOString():''].map(q).join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='dockhub-users.csv';a.click()};
}
