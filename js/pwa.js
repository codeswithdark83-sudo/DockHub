/* DockHub: install-as-app prompt and service worker registration */

let deferredPrompt=null;
const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e});
window.addEventListener('appinstalled',()=>{deferredPrompt=null});
async function installApp(){
  if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;return}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.navigator.standalone;
  openModal(`<h3>Install DockHub</h3><p class="note">${ios
    ?'Tap the <b>Share</b> icon in Safari\'s toolbar, then choose <b>Add to Home Screen</b>.'
    :'Your browser doesn\'t offer an automatic install prompt right now. Look for an <b>Install app</b> or <b>Add to Home screen</b> option in your browser\'s menu (often the ⋮ or ⋯ icon).'}</p><div class="mf"><button class="btn p" data-x>Got it</button></div>`);
}

if('serviceWorker' in navigator)window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
