const DEFAULT_DOCK_URL = 'https://dock-hub.vercel.app';

function normalizeDockUrl(raw) {
  try {
    const u = new URL(String(raw || DEFAULT_DOCK_URL).trim());
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
  } catch (e) {}
  return DEFAULT_DOCK_URL;
}

const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
if (hasChrome) {
  chrome.storage.local.get({ dockUrl: DEFAULT_DOCK_URL }, ({ dockUrl }) => {
    const target = normalizeDockUrl(dockUrl);
    const fallback = document.getElementById('fallback');
    if (fallback) fallback.href = target;

    if (chrome.tabs && chrome.tabs.getCurrent) {
      chrome.tabs.getCurrent(tab => {
        if (tab && tab.id !== undefined) {
          chrome.tabs.update(tab.id, { url: target });
        } else {
          window.location.replace(target);
        }
      });
    } else {
      window.location.replace(target);
    }
  });
}
