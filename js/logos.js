/* DockHub: built-in brand logos, automatic domain favicons, and fallback tiles */

const W = '#fff', ST = (d, c = W, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const LOGOS = {
  'mail.google.com': ['#EA4335', ST('M4 7l8 6 8-6M4 7v10h16V7z')],
  'drive.google.com': ['#fff', '<path d="M8 4h8l6 10h-8z" fill="#FBBC04"/><path d="M8 4L2 14l4 6 6-10z" fill="#0F9D58"/><path d="M6 20h16l-4-6H2z" fill="#4285F4"/>'],
  'calendar.google.com': ['#4285F4', '<rect x="4" y="5" width="16" height="15" rx="2" fill="#fff"/><rect x="4" y="5" width="16" height="4.5" rx="1" fill="#EA4335"/>' + ST('M8 13h3M13 13h3M8 16.5h3', '#4285F4', 1.8)],
  'docs.google.com': ['#4285F4', '<path d="M6 3h8l4 4v14H6z" fill="#fff"/>' + ST('M9 12h6M9 15h6M9 18h4', '#4285F4', 1.6)],
  'google.com': ['#fff', '<text x="12" y="18" text-anchor="middle" font-size="17" font-weight="700" fill="#4285F4" font-family="Arial,sans-serif">G</text>'],
  'gemini.google.com': ['#fff', '<path d="M12 2c.6 5.5 4.5 9.4 10 10-5.5.6-9.4 4.5-10 10-.6-5.5-4.5-9.4-10-10 5.5-.6 9.4-4.5 10-10z" fill="#4285F4"/>'],
  'youtube.com': ['#FF0000', '<path d="M9.5 7.5v9l7.5-4.5z" fill="#fff"/>'],
  'claude.ai': ['#D97757', ST('M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7', '#fff', 2.4)],
  'chatgpt.com': ['#10A37F', ST('M12 3.5l7.4 4.25v8.5L12 20.5l-7.4-4.25v-8.5z') + '<circle cx="12" cy="12" r="2.4" fill="#fff"/>'],
  'perplexity.ai': ['#20808D', ST('M12 3v18M6 8l6 5 6-5M6 8v8l6 5 6-5V8L12 3z', '#fff', 1.6)],
  'x.com': ['#000', ST('M6 5l12 14M18 5L6 19', '#fff', 2.4)],
  'linkedin.com': ['#0A66C2', '<circle cx="7" cy="7.5" r="1.7" fill="#fff"/><path d="M5.5 10.5h3v8h-3zM11 10.5h2.8v1.2c.6-1 1.6-1.4 2.8-1.4 2.4 0 3 1.6 3 3.8v4.4h-3v-4c0-1 0-1.9-1.2-1.9S14 13.6 14 14.6v3.9h-3z" fill="#fff"/>'],
  'reddit.com': ['#FF4500', '<ellipse cx="12" cy="14" rx="7.5" ry="5" fill="#fff"/><circle cx="9.5" cy="13.5" r="1.3" fill="#FF4500"/><circle cx="14.5" cy="13.5" r="1.3" fill="#FF4500"/><circle cx="17.5" cy="6" r="1.6" fill="#fff"/>' + ST('M12 9.5l1-4.5 4 1', '#fff', 1.4)],
  'instagram.com': ['linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', '<rect x="5" y="5" width="14" height="14" rx="4.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16.3" cy="7.7" r="1.1" fill="#fff"/>'],
  'github.com': ['#181717', '<path d="M6 10c0-4 2.6-6 6-6s6 2 6 6c0 5-2.5 8-6 8s-6-3-6-8z" fill="#fff"/>' + ST('M6.5 6L8 9M17.5 6L16 9', '#fff', 2.4)],
  'stackoverflow.com': ['#F48024', ST('M5 14v5h14v-5M7 16.5h10M7.5 13.2l9.6 2M9 9.8l8.7 4M11.5 6.5l7.5 6', '#fff', 1.9)],
  'notion.so': ['#fff', '<rect x="5" y="4.5" width="14" height="15" rx="2" fill="none" stroke="#111" stroke-width="1.8"/>' + ST('M9 16V8l6 8V8', '#111', 1.8)],
  'figma.com': ['#1e1e1e', '<rect x="7" y="3" width="5" height="6" rx="2.5" fill="#F24E1E"/><rect x="12" y="3" width="5" height="6" rx="2.5" fill="#FF7262"/><rect x="7" y="9" width="5" height="6" rx="2.5" fill="#A259FF"/><circle cx="14.5" cy="12" r="2.5" fill="#1ABCFE"/><path d="M7 18.5A2.5 2.5 0 0 1 9.5 16H12v2.5a2.5 2.5 0 0 1-5 0z" fill="#0ACF83"/>']
};

const brand = u => { const h = host(u); return LOGOS[h] || LOGOS[Object.keys(LOGOS).find(k => h.endsWith('.' + k))]; };

const fav = (t, u, logo) => {
  if (logo) return `<div class="fav" style="background:#fff"><img alt="" width="34" height="34" src="${esc(logo)}"></div>`;
  const b = brand(u);
  if (b) return `<div class="fav" aria-hidden="true" style="background:${b[0]};${b[0] === '#fff' ? 'border:1px solid rgba(0,0,0,.14)' : ''}"><svg viewBox="0 0 24 24">${b[1]}</svg></div>`;
  const domain = host(u);
  const h = hue(domain || t);
  const letter = esc((t || '?')[0].toUpperCase());
  const imgTag = domain ? `<img class="fav-img" alt="" width="34" height="34" loading="lazy" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64">` : '';
  return `<div class="fav fav-auto" aria-hidden="true" style="background:hsl(${h} 58% 29%)"><span class="fav-letter">${letter}</span>${imgTag}</div>`;
};

document.addEventListener('load', e => {
  const img = e.target;
  if (!img || !img.classList || !img.classList.contains('fav-img')) return;
  if (img.naturalWidth > 16) {
    const box = img.closest('.fav-auto');
    if (box) box.classList.add('has-img');
  } else {
    img.remove();
  }
}, true);

document.addEventListener('error', e => {
  const img = e.target;
  if (img && img.classList && img.classList.contains('fav-img')) {
    img.remove();
  }
}, true);
