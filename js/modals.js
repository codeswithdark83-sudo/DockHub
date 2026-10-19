/* DockHub: add / edit bookmark and category modals */

function bmModal(catId,edit){
  if(!S.cats.length){catModal();return}
  const b=edit?find(edit.c).items.find(i=>i.id===edit.b):null;
  const cur=edit?edit.c:(catId||S.cats[0].id);
  openModal(`<h3>${b?'Edit bookmark':'Add bookmark'}</h3>
   <label>URL</label><input id="fu" placeholder="github.com" value="${b?esc(b.url):''}">
   <div class="prev" id="pv"></div>
   <label>Nickname / title <span style="opacity:.6">(auto-filled from URL)</span></label><input id="ft" value="${b?esc(b.title):''}">
   <label>Custom logo <span style="opacity:.6">(optional — auto-detected for popular sites)</span></label><div style="display:flex;gap:8px"><input id="fl" type="file" accept="image/*"><button class="btn" id="rl" type="button">Clear</button></div>
   <button class="btn" id="ai" type="button" style="width:100%;margin-top:8px">✨ Auto-generate icon for this site</button>
   <label>Category</label><select id="fc">${S.cats.map(c=>`<option value="${c.id}" ${c.id===cur?'selected':''}>${c.icon} ${esc(c.name)}</option>`).join('')}</select>
   <div class="mf"><button class="btn" data-x>Cancel</button><button class="btn p" id="ok">${b?'Save':'Add'}</button></div>`);
  let touched=!!b,logo=b?b.logo:undefined;const fu=$('#fu'),ft=$('#ft');
  const pv=()=>{const u=norm(fu.value);if(!touched)ft.value=nice(u);$('#pv').innerHTML=u&&host(u)?fav(ft.value||nice(u),u,logo)+`<div><b>${esc(ft.value||nice(u))}</b><div style="color:var(--mut);font-size:12px">${esc(host(u))}</div></div>`:'<span style="color:var(--mut)">Preview appears here…</span>'};
  ft.oninput=()=>{touched=!!ft.value;pv()};fu.oninput=pv;
  $('#fl').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image(),url=URL.createObjectURL(f);im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,64,64);logo=c.toDataURL('image/png');URL.revokeObjectURL(url);pv()};im.src=url};
  $('#ai').onclick=async()=>{const u=norm(fu.value),btn=$('#ai');if(!host(u)){fu.focus();return}
    btn.disabled=true;btn.textContent='Designing icon…';
    try{const sm=window.claude&&await claude.use('sample');if(!sm)throw 0;
      const r=await sm.json(`Design a simple app-icon logo for the website "${host(u)}" (${ft.value||nice(u)}). Return ONLY JSON: {"bg":"#RRGGBB","inner":"..."}. bg = the brand's main color. inner = SVG shapes/paths markup for viewBox 0 0 24 24, mostly white, a simple geometric mark evoking the brand. No text, script, images or styles. Max 600 characters.`,{modelTier:'quick'});
      const bg=/^#[0-9a-f]{6}$/i.test(r.bg)?r.bg:'#6366f1';
      const inner=String(r.inner||'').replace(/<\s*(script|foreignObject|image|style|use)[\s\S]*?(<\/\s*\1\s*>|\/>|$)/gi,'').replace(/\son\w+\s*=/gi,' x=').slice(0,1500);
      logo='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="${bg}"/>${inner}</svg>`);
      pv();btn.textContent='✨ Regenerate icon'}
    catch(e){btn.textContent='Generation unavailable — upload a logo instead'}
    btn.disabled=false};
  $('#rl').onclick=()=>{logo=undefined;$('#fl').value='';pv()};pv();
  const go=()=>{const u=norm(fu.value);if(!host(u)){fu.focus();fu.style.borderColor='#f87171';return}
    const t=ft.value.trim()||nice(u),to=$('#fc').value;
    if(b){const from=find(edit.c);from.items=from.items.filter(i=>i.id!==b.id);find(to).items.push({id:b.id,title:t,url:u,logo})}
    else find(to).items.push({...B(t,u),logo});
    save();closeModal();render()};
  $('#ok').onclick=go;$('#mod').onkeydown=e=>{if(e.key==='Enter')go()};
}
function catModal(){
  let ic=ICONS[0];
  openModal(`<h3>Add category</h3><label>Name</label><input id="cn" placeholder="e.g. Education">
   <label>Icon</label>${iconPickerHTML(ic,'ip')}
   <div class="mf"><button class="btn" data-x>Cancel</button><button class="btn p" id="ok">Create</button></div>`);
  wireIconPicker($('#mod'),e=>ic=e);
  const go=()=>{const n=$('#cn').value.trim();if(!n){$('#cn').focus();return}S.cats.push({id:uid(),name:n,icon:ic,open:true,items:[]});save();closeModal();render()};
  $('#ok').onclick=go;$('#mod').onkeydown=e=>{if(e.key==='Enter')go()};
}
