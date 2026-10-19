/* DockHub: first-time user tutorial */

const TUTORIAL=[
  {icon:'👋',title:'Welcome to DockHub',body:'Your own dashboard for every bookmark and tool you use — organized, searchable, and synced to this account on any device. Here\'s a quick look around.'},
  {icon:'🗂️',title:'Organize with categories',body:'Use "+ Add Category" to group your sites — Work, AI Tools, Social and so on. Click a category\'s title to rename it, or its icon to pick from 100+ searchable icons.'},
  {icon:'🔖',title:'Save a bookmark',body:'Use "+ Add Bookmark", paste a URL, and DockHub fills in a title and logo automatically. Pick a category and give it a nickname if you like.'},
  {icon:'🖱️',title:'Arrange it your way',body:'Drag any card to reorder it or move it between categories. On a touch screen, use the ⋮ menu or a category\'s ▲▼ buttons instead.'},
  {icon:'🔎',title:'Find anything fast',body:'Type in the search bar to filter your bookmarks instantly. Press Enter to search the web, or "/" anytime to jump to search.'},
  {icon:'👤',title:'Your profile menu',body:'Tap your avatar to install DockHub as an app, sign out, or replay this tutorial anytime. Your bookmarks follow you to every device you sign into.'},
];
const tutKey=u=>'dockhub_tut_seen_'+(u?u.email:'guest');
function hasSeenTutorial(u){return !!rd(tutKey(u))}
function markTutorialSeen(u){wr(tutKey(u),true)}
function tutorialModal(i){
  i=Math.max(0,Math.min(TUTORIAL.length-1,i));
  const t=TUTORIAL[i],last=i===TUTORIAL.length-1;
  openModal(`<div class="tut-ic">${t.icon}</div><div class="tut-body"><h3>${esc(t.title)}</h3><p>${esc(t.body)}</p></div>
   <div class="tut-dots">${TUTORIAL.map((_,k)=>`<span class="${k===i?'on':''}"></span>`).join('')}</div>
   <div class="tut-foot">
     <button class="btn" id="tskip">${last?'':'Skip'}</button>
     <div style="display:flex;gap:8px">${i>0?'<button class="btn" id="tprev">Back</button>':''}<button class="btn p" id="tnext">${last?'Get started':'Next'}</button></div>
   </div>`);
  $('#tskip').onclick=()=>{markTutorialSeen(S.user);closeModal()};
  if(i>0)$('#tprev').onclick=()=>tutorialModal(i-1);
  $('#tnext').onclick=()=>{if(last){markTutorialSeen(S.user);closeModal()}else tutorialModal(i+1)};
}
function maybeStartTutorial(isNewAccount){
  if(hasSeenTutorial(S.user))return;
  if(!isNewAccount)return; // only auto-run for brand-new accounts; others use "Replay tutorial"
  setTimeout(()=>tutorialModal(0),500);
}
