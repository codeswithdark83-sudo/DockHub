/* DockHub: top-level wiring and boot sequence (loaded last) */

const tg=()=>{S.dark=!S.dark;save();render()};
$('#theme').onclick=tg;$('#bt').onclick=tg;
$('#addBm').onclick=()=>bmModal();$('#bb').onclick=()=>bmModal();
$('#addCat').onclick=catModal;$('#bc').onclick=catModal;
$('#bq').onclick=()=>{scrollTo({top:0,behavior:'smooth'});$('#q').focus()};

if(sb)sb.auth.onAuthStateChange((ev,ses)=>{const u=mk(ses&&ses.user);
  if(u){hideGate();if(!S.user||S.user.id!==u.id)setTimeout(()=>applyUser(u),0)}
  else{if(S.user)setTimeout(()=>applyUser(null),0);showGate()}});

if(sb){renderGate('in');$('#gate').classList.add('show')}
async function boot(){
  render();
  await new Promise(r=>setTimeout(r,1400));
  const sp=$('#splash');sp.classList.add('out');setTimeout(()=>sp.remove(),650);
}
boot();
