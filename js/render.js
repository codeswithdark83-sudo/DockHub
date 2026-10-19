/* DockHub: main dashboard renderer, menus and modal helpers */

function render(){
  document.documentElement.dataset.theme=S.dark?'dark':'light';
  $('#theme').textContent=S.dark?'🌙':'☀️';
  const u=$('#user');u.className='av'+(S.user?' on':'');u.textContent=S.user?S.user.name.split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase():'👤';u.title=S.user?S.user.email:'Sign in';
  const ql=q.trim().toLowerCase();let html='',shown=0;
  if(ql)html+=`<button class="web" data-web>🔎 <span>Search the web for <b>“${esc(q.trim())}”</b></span></button>`;
  S.cats.forEach((c,ci)=>{
    const its=ql?c.items.filter(i=>(i.title+host(i.url)).toLowerCase().includes(ql)):c.items;
    if(ql&&!its.length)return;shown++;
    html+=`<section class="cat ${c.open||ql?'':'closed'}" data-c="${c.id}" draggable="true" style="animation-delay:${ci*60}ms">
      <div class="ch"><span class="grip" title="Drag to reorder category">⠿</span><button class="ci" data-act="icon" title="Change icon">${c.icon}</button>
      <div class="ct" contenteditable="true" spellcheck="false" data-act="title">${esc(c.name)}</div>
      <span class="cnt">${c.items.length}</span>
      <button class="dots mv" data-act="catup" title="Move category up">▲</button><button class="dots mv" data-act="catdown" title="Move category down">▼</button><button class="dots" data-act="delcat" title="Delete category" style="opacity:.6">🗑</button>
      <button class="dots o chev" data-act="toggle" style="opacity:1">▾</button></div>
      <div class="body"><div><div class="items">${its.map((i,k)=>`
        <a class="card" href="${esc(i.url)}" target="_blank" rel="noopener" draggable="true" data-b="${i.id}" style="animation-delay:${k*40}ms">
          ${fav(i.title,i.url,i.logo)}<div class="nm">${esc(i.title)}<small>${esc(host(i.url))}</small></div>
          <button class="dots" data-act="menu" aria-label="Menu">⋮</button></a>`).join('')}
        <button class="addm" data-act="add">+ Add bookmark</button></div></div></div></section>`;
  });
  $('#root').innerHTML=(ql?html.split('</button>')[0]+'</button>':'')?'':'';
  $('#root').innerHTML=(ql?html.match(/<button class="web"[\s\S]*?<\/button>/)[0]:'')+`<div class="grid">${ql?html.replace(/<button class="web"[\s\S]*?<\/button>/,''):html}</div>`+(!S.cats.length?'<div class="empty">No categories yet — add one to get started.</div>':ql&&!shown?'<div class="empty">No bookmarks match. Press Enter to search the web.</div>':'');
}

const find=id=>S.cats.find(c=>c.id===id);
function closeMenus(){document.querySelectorAll('.menu').forEach(m=>m.remove());document.querySelectorAll('.mo').forEach(x=>{x.classList.remove('mo');if(x.classList.contains('card'))x.style.overflow=''});document.querySelectorAll('.dots.o:not(.chev)').forEach(d=>d.classList.remove('o'))}
function openModal(h){$('#mod').style.maxWidth='';$('#mod').innerHTML=h;$('#ov').classList.add('s');const f=$('#mod input');f&&setTimeout(()=>f.focus(),50)}
function closeModal(){$('#ov').classList.remove('s')}
