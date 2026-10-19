/* DockHub: Supabase auth, cloud sync, login gate and account modal */

async function pushNow(){if(!sb||!S.user)return;try{await sb.from('user_dashboards').upsert({user_id:S.user.id,categories:S.cats,dark:S.dark,updated_at:new Date().toISOString()})}catch(e){console.error('DockHub: sync failed',e)}}
function sync(){if(!sb||!S.user)return;pushNow()}
const mk=u=>u?{id:u.id,email:(u.email||'').toLowerCase(),name:(u.user_metadata&&(u.user_metadata.name||u.user_metadata.full_name))||(u.email||'').split('@')[0],provider:(u.app_metadata&&u.app_metadata.provider)||'email'}:null;
async function applyUser(u){
  if(!u){load(null);render();return}
  S.user=u;
  try{
    const {data,error}=await sb.from('user_dashboards').select('categories,dark').eq('user_id',u.id).maybeSingle();
    if(error)throw error;
    let isNewAccount=false;
    if(data&&data.categories&&data.categories.length){
      S.cats=data.categories;if(typeof data.dark==='boolean')S.dark=data.dark;
    }else{
      S.cats=cp(DEF);isNewAccount=true;
      await sb.from('user_dashboards').upsert({user_id:u.id,categories:S.cats,dark:S.dark,updated_at:new Date().toISOString()});
    }
    wr(dk(u),{cats:S.cats,dark:S.dark});
    render();
    maybeStartTutorial(isNewAccount);
    return;
  }catch(e){console.error('DockHub: could not load cloud data, using local copy',e);load(u)}
  render()}
async function refreshFromCloud(){if(!sb||!S.user)return;
  try{const {data,error}=await sb.from('user_dashboards').select('categories,dark').eq('user_id',S.user.id).maybeSingle();
    if(!error&&data&&data.categories){S.cats=data.categories;if(typeof data.dark==='boolean')S.dark=data.dark;wr(dk(S.user),{cats:S.cats,dark:S.dark});render()}
  }catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshFromCloud()});
window.addEventListener('focus',refreshFromCloud);
function showGate(){renderGate('in');$('#gate').classList.add('show')}
function hideGate(){$('#gate').classList.remove('show')}
function authFormHTML(up){
  return `<button class="btn gbtn" id="gg">${GLOGO} Continue with Google</button><div class="or">or use email</div>
   ${up?'<label>Name</label><input id="an" autocomplete="name">':''}
   <label>Email</label><input id="ae" type="email" autocomplete="email">
   <label>Password${up?' (min 8 characters)':''}</label><input id="ap" type="password" autocomplete="${up?'new-password':'current-password'}">
   <div class="err" id="er"></div>`;
}
function wireAuthForm(container,up,onDone){
  const $$=s=>container.querySelector(s);
  const er=m=>$$('#er').textContent=m;
  $$('#gg').onclick=async()=>{const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:REDIR}});if(error)er(error.message)};
  const fp=$$('#fp');if(fp)fp.onclick=async()=>{const email=$$('#ae').value.trim();if(!/^\S+@\S+\.\S+$/.test(email))return er('Enter your email above first.');
    const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:REDIR});er(error?error.message:'Password reset email sent.')};
  const go=async()=>{const email=$$('#ae').value.trim().toLowerCase(),pw=$$('#ap').value,name=up?$$('#an').value.trim():'';er('');
    if(!/^\S+@\S+\.\S+$/.test(email))return er('Enter a valid email address.');
    if(up&&!name)return er('Please enter your name.');
    if(up&&pw.length<8)return er('Password must be at least 8 characters.');
    if(!pw)return er('Enter your password.');
    const okBtn=$$('#ok');okBtn.disabled=true;
    try{
      if(up){const {data,error}=await sb.auth.signUp({email,password:pw,options:{data:{name},emailRedirectTo:REDIR}});if(error)throw error;
        if(data.session)onDone();else container.innerHTML=`<h3>Check your inbox</h3><p class="note">We sent a confirmation link to ${esc(email)}. Confirm it, then sign in.</p><div class="mf"><button class="btn p" id="okc">OK</button></div>`,$$('#okc').onclick=()=>renderGate('in')}
      else{const {error}=await sb.auth.signInWithPassword({email,password:pw});if(error)throw error;onDone()}
    }catch(e){er(e.message||'Something went wrong.');okBtn.disabled=false}};
  $$('#ok').onclick=go;container.onkeydown=e=>{if(e.key==='Enter')go()};
}
function renderGate(mode='in'){
  const up=mode==='up';
  $('#gbox').innerHTML=`<div class="logo" style="background:linear-gradient(135deg,var(--ac),var(--ac2));display:grid;place-items:center;box-shadow:0 8px 24px var(--glow)"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="M14 17.5h7M17.5 14v7"/></svg></div>
   <h2>${up?'Create your DockHub account':'Sign in to DockHub'}</h2>
   <p class="lead">An account keeps your categories and bookmarks synced across every device. Sign-in is required to continue.</p>
   ${authFormHTML(up)}
   <div class="mf" style="justify-content:center"><button class="btn p" id="ok" style="width:100%">${up?'Sign up':'Sign in'}</button></div>
   <p class="sw">${up?'Have an account?':'New here?'} <a id="sw">${up?'Sign in':'Create an account'}</a>${up?'':' · <a id="fp">Forgot password?</a>'}</p>
   <p class="ver">DockHub v${VERSION}</p>`;
  $('#sw').onclick=()=>renderGate(up?'in':'up');
  wireAuthForm($('#gbox'),up,()=>{});
}
function authModal(){
  if(sb)return showGate();
  openModal(`<h3>Set up Supabase</h3><p class="note">Sign-in is not configured yet. Open <code>index.html</code>, paste your <b>SUPABASE_URL</b> and <b>SUPABASE_ANON_KEY</b>, and run <code>supabase-setup.sql</code>. See the README for the full steps.</p><div class="mf"><button class="btn p" data-x>OK</button></div>`);
}
$('#user').onclick=()=>{
  if(!S.user)return authModal();
  openModal(`<h3>Your account</h3><div class="prev"><div class="av on" style="width:40px;height:40px">${esc($('#user').textContent)}</div><div><b>${esc(S.user.name)}</b><div style="color:var(--mut);font-size:12px">${esc(S.user.email)} · ${S.user.provider==='google'?'Google':'Email'}</div></div></div>
   <p class="note">Your bookmarks sync to this account across devices.</p>
   <div class="acct-list">${isStandalone()?'':'<button class="btn row" id="ins">Install app<span>›</span></button>'}<button class="btn row" id="tut">Replay tutorial<span>›</span></button>${isAdmin()?'<button class="btn row" id="ad">Admin dashboard<span>›</span></button>':''}<button class="btn row" id="dev">About developer<span>›</span></button></div>
   <div class="mf"><button class="btn" data-x>Close</button><button class="btn p" id="so">Sign out</button></div>
   <p class="ver">DockHub v${VERSION}</p>`);
  if(isAdmin())$('#ad').onclick=adminModal;
  if(!isStandalone())$('#ins').onclick=installApp;
  $('#tut').onclick=()=>tutorialModal(0);
  $('#dev').onclick=()=>window.open(DEV_LINK,'_blank','noopener');
  $('#so').onclick=async()=>{closeModal();await sb.auth.signOut();applyUser(null)};
};
