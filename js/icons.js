/* DockHub: architectural category SVG icons and searchable icon picker */

const SVG_ICONS = {
  'svg:globe': ['Globe and web', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'],
  'svg:cpu': ['AI and compute', '<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/>'],
  'svg:message': ['Social and chat', '<path d="M4 5h16v11H8l-4 4V5z"/>'],
  'svg:terminal': ['Dev and terminal', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>'],
  'svg:folder': ['Folder and files', '<path d="M3 6h6l2 2h10v11H3V6z"/>'],
  'svg:book': ['Reading and docs', '<path d="M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 0-2 2V5z"/><path d="M4 18h15"/>'],
  'svg:briefcase': ['Work and business', '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>'],
  'svg:shield': ['Security and auth', '<path d="M12 3 4 6v6c0 5 3.4 8.2 8 9 4.6-.8 8-4 8-9V6l-8-3z"/>'],
  'svg:compass': ['Design and media', '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8z"/>'],
  'svg:bank': ['Finance and billing', '<path d="M3 10h18M5 10v8M10 10v8M14 10v8M19 10v8M2 20h20M12 3l10 5H2l10-5z"/>'],
  'svg:calendar': ['Schedule and tasks', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>'],
  'svg:cloud': ['Cloud and infra', '<path d="M7 18h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 8.7 4 4 0 0 0 7 18z"/>']
};

const ICON_DATA = [
  ['svg:globe', 'web browser internet site globe'],
  ['svg:cpu', 'ai compute processor tech'],
  ['svg:message', 'social chat messaging communication'],
  ['svg:terminal', 'dev work computer coding terminal'],
  ['svg:folder', 'folder files general archive'],
  ['svg:book', 'reading books docs education library'],
  ['svg:briefcase', 'work business office career'],
  ['svg:shield', 'security privacy auth protection'],
  ['svg:compass', 'design art travel maps navigation'],
  ['svg:bank', 'finance bank money billing'],
  ['svg:calendar', 'calendar schedule planning tasks'],
  ['svg:cloud', 'cloud storage hosting infra'],
  ['🌐', 'web browser internet site'], ['📁', 'folder files general'], ['✨', 'ai magic sparkle new'], ['🤖', 'ai bot robot assistant'],
  ['🎓', 'education school university college learn study'], ['📚', 'education books study reading library'], ['✏️', 'education writing notes school'],
  ['🧪', 'education science lab chemistry'], ['🔬', 'education science research lab'], ['🧮', 'education math calculator finance'],
  ['🗒️', 'notes docs writing'], ['📝', 'notes writing docs blog'], ['📖', 'reading books education library'],
  ['💻', 'dev work computer coding'], ['⌨️', 'dev coding programming'], ['🖥️', 'dev work desktop computer'], ['🧑‍💻', 'dev programming work'],
  ['🐙', 'dev github code repo'], ['🧰', 'tools utilities work'], ['🛠️', 'tools utilities settings'], ['⚙️', 'settings tools config'],
  ['💬', 'social chat messaging communication'], ['📱', 'social mobile apps phone'], ['📸', 'social photography instagram camera'],
  ['🎥', 'video entertainment youtube film'], ['🎬', 'entertainment movies film video'], ['🎮', 'gaming games entertainment'],
  ['🕹️', 'gaming retro entertainment'], ['🎵', 'music audio entertainment'], ['🎧', 'music audio podcast entertainment'],
  ['📰', 'news articles reading media'], ['🗞️', 'news media press'], ['📺', 'entertainment tv streaming video'],
  ['🛒', 'shopping ecommerce store cart'], ['🛍️', 'shopping ecommerce store bags'], ['💳', 'finance shopping payments money'],
  ['💰', 'finance money savings'], ['💵', 'finance money cash'], ['📈', 'finance stocks investing growth work'],
  ['📉', 'finance stocks investing'], ['🏦', 'finance bank money'], ['🧾', 'finance receipts invoices billing'],
  ['🏥', 'health medical hospital'], ['💊', 'health medical medicine'], ['🩺', 'health medical doctor'], ['🧘', 'health wellness fitness yoga'],
  ['💪', 'fitness health gym workout'], ['🏃', 'fitness health running sports'], ['⚽', 'sports football games'], ['🏀', 'sports basketball games'],
  ['🏈', 'sports football games'], ['🎾', 'sports tennis games'],
  ['✈️', 'travel flights airport'], ['🧳', 'travel luggage trip'], ['🗺️', 'travel maps navigation'], ['🏨', 'travel hotel booking'],
  ['🍔', 'food restaurant delivery'], ['🍕', 'food restaurant delivery'], ['☕', 'food coffee drinks cafe'], ['🍳', 'food cooking recipes'],
  ['🏠', 'home personal general'], ['🏡', 'home personal real estate'], ['🔑', 'security passwords keys'], ['🔒', 'security privacy passwords'],
  ['🛡️', 'security privacy protection'], ['☁️', 'cloud storage hosting'], ['🗄️', 'cloud storage files archive'],
  ['🎨', 'design art creative'], ['🖌️', 'design art creative drawing'], ['🖼️', 'design art gallery images'], ['📐', 'design tools drafting'],
  ['🧬', 'science biology research'], ['🔭', 'science astronomy space'], ['🧠', 'science psychology ai brain learning'],
  ['📊', 'work analytics data charts'], ['📅', 'calendar schedule planning'], ['🗓️', 'calendar schedule planning'], ['⏰', 'productivity time reminders'],
  ['✅', 'productivity tasks todo checklist'], ['📌', 'productivity notes pinned bookmarks'], ['📎', 'productivity files attachments'],
  ['💼', 'work business office career'], ['🏢', 'work business office company'], ['🤝', 'work business networking meetings'],
  ['⚖️', 'legal law government'], ['🏛️', 'government legal institution'], ['🗳️', 'government politics voting'],
  ['🙏', 'religion spirituality faith'], ['🕌', 'religion faith mosque'], ['⛪', 'religion faith church'],
  ['🐾', 'pets animals'], ['🐶', 'pets animals dogs'], ['🐱', 'pets animals cats'],
  ['🧸', 'kids children family'], ['👶', 'kids family baby'], ['🎁', 'kids gifts shopping'],
  ['🌤️', 'weather forecast climate'], ['🌦️', 'weather forecast rain'], ['🎙️', 'podcast audio recording communication'],
  ['📡', 'communication network broadcast'], ['🚗', 'travel transport cars'], ['🚌', 'travel transport commute'],
  ['🧵', 'misc other general'], ['📦', 'shopping delivery packages'], ['🗂️', 'organization files folders']
];

const ICONS = ICON_DATA.map(x => x[0]);

function renderCatIcon(icon) {
  if (SVG_ICONS[icon]) {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${SVG_ICONS[icon][1]}</svg>`;
  }
  return `<span aria-hidden="true">${esc(icon || '')}</span>`;
}

function iconPickerHTML(current, id) {
  return `<div class="ipick">
    <label for="${id}-q" class="sr-only">Search category icons</label>
    <input id="${id}-q" class="ipick-q" placeholder="Search icons (e.g. dev, finance, education)" autocomplete="off">
    <div class="ipick-grid" id="${id}">${ICON_DATA.map(([e, k]) => {
      const label = SVG_ICONS[e] ? SVG_ICONS[e][0] : k;
      return `<button type="button" class="ic" data-i="${esc(e)}" data-k="${esc(k)}" aria-label="${esc(label)}" aria-pressed="${e === current ? 'true' : 'false'}">${renderCatIcon(e)}</button>`;
    }).join('')}</div>
  </div>`;
}

function wireIconPicker(root, onPick) {
  const qEl = root.querySelector('.ipick-q');
  const grid = root.querySelector('.ipick-grid');
  qEl.oninput = () => {
    const v = qEl.value.trim().toLowerCase();
    grid.querySelectorAll('.ic').forEach(b => {
      b.style.display = (!v || b.dataset.k.includes(v) || b.textContent.toLowerCase().includes(v)) ? '' : 'none';
    });
  };
  grid.onclick = e => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    grid.querySelectorAll('.ic').forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    onPick(b.dataset.i);
  };
  setTimeout(() => qEl.focus(), 30);
}
