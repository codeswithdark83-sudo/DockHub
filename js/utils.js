/* DockHub: small DOM / string / URL helpers */

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
const norm=u=>{u=u.trim();if(!u)return '';return /^https?:\/\//i.test(u)?u:'https://'+u};
const nice=u=>{const h=host(u).split('.');const n=h.length>1?h[h.length-2]:h[0]||'';return n?n[0].toUpperCase()+n.slice(1):''};
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h};
