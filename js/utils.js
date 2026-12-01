/* DockHub: small DOM, string, URL, clipboard and accessibility helpers */

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const norm = u => { u = u.trim(); if (!u) return ''; return /^https?:\/\//i.test(u) ? u : 'https://' + u; };
const nice = u => { const h = host(u).split('.'); const n = h.length > 1 ? h[h.length - 2] : h[0] || ''; return n ? n[0].toUpperCase() + n.slice(1) : ''; };
const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

function announce(msg) {
  const el = $('#live-status');
  if (!el) return;
  el.textContent = '';
  setTimeout(() => { el.textContent = msg; }, 20);
}

let toastTimer = null;
function showToast(msg, opts) {
  const { actionLabel = '', onAction = null, duration = 2800 } = opts || {};
  let el = $('#dock-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dock-toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg><span>${esc(msg)}</span>${actionLabel ? `<button type="button" class="toast-btn" id="toast-act">${esc(actionLabel)}</button>` : ''}`;
  el.hidden = false;
  if (actionLabel && typeof onAction === 'function') {
    const actBtn = $('#toast-act');
    if (actBtn) {
      actBtn.onclick = () => {
        clearTimeout(toastTimer);
        el.hidden = true;
        onAction();
      };
    }
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, duration);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) {}
  ta.remove();
  return ok;
}

function trapFocus(container, onClose, initialFocus) {
  const prev = document.activeElement;
  const getFocusable = () => [...container.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter(el => el.offsetParent !== null || el === document.activeElement);

  function onKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;
    const list = getFocusable();
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  container.addEventListener('keydown', onKeydown);
  const target = initialFocus || getFocusable()[0];
  if (target) setTimeout(() => target.focus(), 20);

  return () => {
    container.removeEventListener('keydown', onKeydown);
    if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
      prev.focus();
    }
  };
}
