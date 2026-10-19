/* DockHub: drag-and-drop reordering and dashboard event wiring */

let dnd=null,armCat=false;
$('#root').addEventListener('mousedown',e=>{armCat=!!e.target.closest('.grip')});
$('#root').addEventListener('dragstart',e=>{
  const card=e.target.closest('.card');
  if(card){dnd={type:'bm',catId:card.closest('.cat').dataset.c,bmId:card.dataset.b};
    e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',card.dataset.b)}catch(er){}
    setTimeout(()=>card.classList.add('dragging'),0);return}
  const cat=e.target.closest('.cat');
  if(cat){if(!armCat){e.preventDefault();return}
    dnd={type:'cat',catId:cat.dataset.c};e.dataTransfer.effectAllowed='move';
    try{e.dataTransfer.setData('text/plain',cat.dataset.c)}catch(er){}
    cat.classList.add('dragging')}
});
$('#root').addEventListener('dragover',e=>{
  if(!dnd)return;
  if(dnd.type==='bm'){
    const card=e.target.closest('.card'),items=e.target.closest('.items');
    if(!card&&!items)return;e.preventDefault();e.dataTransfer.dropEffect='move';
    document.querySelectorAll('.card.drag-over').forEach(x=>x.classList.remove('drag-over','drag-after'));
    if(card&&card.dataset.b!==dnd.bmId){const r=card.getBoundingClientRect();const after=(e.clientX-r.left)>r.width/2;card.classList.add('drag-over');card.classList.toggle('drag-after',after)}
  }else if(dnd.type==='cat'){
    const cat=e.target.closest('.cat');if(!cat)return;e.preventDefault();e.dataTransfer.dropEffect='move';
    document.querySelectorAll('.cat.drag-over').forEach(x=>x.classList.remove('drag-over','drag-after'));
    if(cat.dataset.c!==dnd.catId){const r=cat.getBoundingClientRect();const after=(e.clientY-r.top)>r.height/2;cat.classList.add('drag-over');cat.classList.toggle('drag-after',after)}
  }
});
$('#root').addEventListener('drop',e=>{
  if(!dnd)return;e.preventDefault();
  if(dnd.type==='bm'){
    const destCat=e.target.closest('.cat');if(!destCat)return dnd=null;
    const src=find(dnd.catId),item=src.items.find(i=>i.id===dnd.bmId);if(!item)return dnd=null;
    src.items=src.items.filter(i=>i.id!==dnd.bmId);
    const dest=find(destCat.dataset.c),card=e.target.closest('.card');
    let idx=dest.items.length;
    if(card&&card.dataset.b!==dnd.bmId){idx=dest.items.findIndex(i=>i.id===card.dataset.b);const r=card.getBoundingClientRect();if((e.clientX-r.left)>r.width/2)idx++}
    dest.items.splice(idx,0,item);save();render();
  }else if(dnd.type==='cat'){
    const cat=e.target.closest('.cat');if(!cat||cat.dataset.c===dnd.catId)return dnd=null;
    const from=S.cats.findIndex(c=>c.id===dnd.catId),item=S.cats[from];
    S.cats.splice(from,1);
    let idx=S.cats.findIndex(c=>c.id===cat.dataset.c);const r=cat.getBoundingClientRect();if((e.clientY-r.top)>r.height/2)idx++;
    S.cats.splice(idx,0,item);save();render();
  }
  dnd=null;
});
$('#root').addEventListener('dragend',()=>{document.querySelectorAll('.dragging').forEach(x=>x.classList.remove('dragging'));document.querySelectorAll('.drag-over').forEach(x=>x.classList.remove('drag-over','drag-after'));dnd=null;armCat=false});

$('#root').addEventListener('click',e=>{
  const t=e.target.closest('[data-act],[data-web]');
  if(e.target.closest('.menu')){
    const m=e.target.closest('button[data-m]');if(!m)return;e.preventDefault();e.stopPropagation();
    const cid=e.target.closest('.cat').dataset.c,bid=e.target.closest('.card').dataset.b;
    if(m.dataset.m==='edit'){closeMenus();bmModal(null,{c:cid,b:bid})}
    else if(m.dataset.m==='del'){const c=find(cid);c.items=c.items.filter(i=>i.id!==bid);save();closeMenus();render()}
    else{const c=find(cid),idx=c.items.findIndex(i=>i.id===bid),to=m.dataset.m==='up'?idx-1:idx+1;
      if(to>=0&&to<c.items.length){[c.items[idx],c.items[to]]=[c.items[to],c.items[idx]];save()}
      closeMenus();render()}
    return}
  closeMenus();
  if(!t)return;
  if(t.dataset.web!==undefined){window.open('https://www.google.com/search?q='+encodeURIComponent(q.trim()),'_blank','noopener');return}
  const c=find(e.target.closest('.cat')?.dataset.c),a=t.dataset.act;
  if(a==='menu'){e.preventDefault();e.stopPropagation();const card=t.closest('.card');t.classList.add('o');
    const m=document.createElement('div');m.className='menu';m.innerHTML='<button data-m="edit">✏️ Edit</button><button data-m="up">⬆ Move up</button><button data-m="down">⬇ Move down</button><button data-m="del" class="del">🗑 Delete</button>';card.appendChild(m);card.style.overflow='visible';card.classList.add('mo');t.closest('.cat').classList.add('mo')}
  else if(a==='toggle'){c.open=!c.open;save();e.target.closest('.cat').classList.toggle('closed',!c.open)}
  else if(a==='icon'){const cid=c.id;
    openModal(`<h3>Choose an icon</h3>${iconPickerHTML(c.icon,'ip2')}<div class="mf"><button class="btn p" data-x>Done</button></div>`);
    wireIconPicker($('#mod'),e=>{find(cid).icon=e;save();render()});
  }
  else if(a==='add')bmModal(c.id);
  else if(a==='catup'||a==='catdown'){const idx=S.cats.findIndex(x=>x===c),to=a==='catup'?idx-1:idx+1;
    if(to>=0&&to<S.cats.length){[S.cats[idx],S.cats[to]]=[S.cats[to],S.cats[idx]];save();render()}}
  else if(a==='delcat'){if(!c.items.length||confirm(`Delete “${c.name}” and its ${c.items.length} bookmarks?`)){S.cats=S.cats.filter(x=>x!==c);save();render()}}
});
$('#root').addEventListener('focusout',e=>{if(e.target.dataset.act==='title'){const c=find(e.target.closest('.cat').dataset.c);c.name=e.target.textContent.trim()||c.name;save();e.target.textContent=c.name}});
$('#root').addEventListener('keydown',e=>{if(e.target.dataset.act==='title'&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
$('#root').addEventListener('mousemove',e=>{const c=e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')});
document.addEventListener('click',e=>{if(!e.target.closest('.menu,[data-act=menu]'))closeMenus()});
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov'||e.target.closest('[data-x]'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeMenus()}if(e.key==='/'&&!/INPUT|SELECT/.test(document.activeElement.tagName)&&!document.activeElement.isContentEditable){e.preventDefault();$('#q').focus()}});
$('#q').addEventListener('input',e=>{q=e.target.value;render()});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&q.trim()){const first=document.querySelector('.card');const ql=q.trim();
  if(/^[\w-]+(\.[\w-]+)+/.test(ql)&&!/\s/.test(ql))window.open(norm(ql),'_blank','noopener');
  else window.open('https://www.google.com/search?q='+encodeURIComponent(ql),'_blank','noopener')}});
