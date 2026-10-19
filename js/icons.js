/* DockHub: searchable category icon picker */

const ICON_DATA=[
['🌐','web browser internet site'],['📁','folder files general'],['✨','ai magic sparkle new'],['🤖','ai bot robot assistant'],
['🎓','education school university college learn study'],['📚','education books study reading library'],['✏️','education writing notes school'],
['🧪','education science lab chemistry'],['🔬','education science research lab'],['🧮','education math calculator finance'],
['🗒️','notes docs writing'],['📝','notes writing docs blog'],['📖','reading books education library'],
['💻','dev work computer coding'],['⌨️','dev coding programming'],['🖥️','dev work desktop computer'],['🧑‍💻','dev programming work'],
['🐙','dev github code repo'],['🧰','tools utilities work'],['🛠️','tools utilities settings'],['⚙️','settings tools config'],
['💬','social chat messaging communication'],['📱','social mobile apps phone'],['📸','social photography instagram camera'],
['🎥','video entertainment youtube film'],['🎬','entertainment movies film video'],['🎮','gaming games entertainment'],
['🕹️','gaming retro entertainment'],['🎵','music audio entertainment'],['🎧','music audio podcast entertainment'],
['📰','news articles reading media'],['🗞️','news media press'],['📺','entertainment tv streaming video'],
['🛒','shopping ecommerce store cart'],['🛍️','shopping ecommerce store bags'],['💳','finance shopping payments money'],
['💰','finance money savings'],['💵','finance money cash'],['📈','finance stocks investing growth work'],
['📉','finance stocks investing'],['🏦','finance bank money'],['🧾','finance receipts invoices billing'],
['🏥','health medical hospital'],['💊','health medical medicine'],['🩺','health medical doctor'],['🧘','health wellness fitness yoga'],
['💪','fitness health gym workout'],['🏃','fitness health running sports'],['⚽','sports football games'],['🏀','sports basketball games'],
['🏈','sports football games'],['🎾','sports tennis games'],
['✈️','travel flights airport'],['🧳','travel luggage trip'],['🗺️','travel maps navigation'],['🏨','travel hotel booking'],
['🍔','food restaurant delivery'],['🍕','food restaurant delivery'],['☕','food coffee drinks cafe'],['🍳','food cooking recipes'],
['🏠','home personal general'],['🏡','home personal real estate'],['🔑','security passwords keys'],['🔒','security privacy passwords'],
['🛡️','security privacy protection'],['☁️','cloud storage hosting'],['🗄️','cloud storage files archive'],
['🎨','design art creative'],['🖌️','design art creative drawing'],['🖼️','design art gallery images'],['📐','design tools drafting'],
['🧬','science biology research'],['🔭','science astronomy space'],['🧠','science psychology ai brain learning'],
['📊','work analytics data charts'],['📅','calendar schedule planning'],['🗓️','calendar schedule planning'],['⏰','productivity time reminders'],
['✅','productivity tasks todo checklist'],['📌','productivity notes pinned bookmarks'],['📎','productivity files attachments'],
['💼','work business office career'],['🏢','work business office company'],['🤝','work business networking meetings'],
['⚖️','legal law government'],['🏛️','government legal institution'],['🗳️','government politics voting'],
['🙏','religion spirituality faith'],['🕌','religion faith mosque'],['⛪','religion faith church'],
['🐾','pets animals'],['🐶','pets animals dogs'],['🐱','pets animals cats'],
['🧸','kids children family'],['👶','kids family baby'],['🎁','kids gifts shopping'],
['🌤️','weather forecast climate'],['🌦️','weather forecast rain'],['🎙️','podcast audio recording communication'],
['📡','communication network broadcast'],['🚗','travel transport cars'],['🚌','travel transport commute'],
['🧵','misc other general'],['📦','shopping delivery packages'],['🗂️','organization files folders']
];
const ICONS=ICON_DATA.map(x=>x[0]);
function iconPickerHTML(current,id){return `<div class="ipick"><input class="ipick-q" placeholder="Search icons… (e.g. education, finance, dev)" autocomplete="off">
  <div class="ipick-grid" id="${id}">${ICON_DATA.map(([e,k])=>`<button class="ic" data-i="${e}" data-k="${esc(k)}" style="${e===current?'border-color:var(--ac)':''}">${e}</button>`).join('')}</div></div>`}
function wireIconPicker(root,onPick){
  const q=root.querySelector('.ipick-q'),grid=root.querySelector('.ipick-grid');
  q.oninput=()=>{const v=q.value.trim().toLowerCase();grid.querySelectorAll('.ic').forEach(b=>{b.style.display=(!v||b.dataset.k.includes(v)||b.textContent.includes(v))?'':'none'})};
  grid.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;grid.querySelectorAll('.ic').forEach(x=>x.style.borderColor='');b.style.borderColor='var(--ac)';onPick(b.dataset.i)};
  setTimeout(()=>q.focus(),50);
}
