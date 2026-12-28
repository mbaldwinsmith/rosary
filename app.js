const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const statusLine = one('#status');
const sets = all('section');
const tabs = all('nav a');
const decades = all('article');
const jumps = all('.jump a');

const bar = one('nav');
function offsets() {
  const sticky = getComputedStyle(bar).position === 'sticky';
  const height = sticky ? bar.offsetHeight : 0;
  document.documentElement.style.setProperty('--bar', height + 'px');
  return height;
}
let barHeight = offsets();
function mark(links, index) {
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function updatePlace() {
  const edge = Math.max(barHeight + 65, Math.min(200, innerHeight * .32));
  const current = Math.max(0, sets.findLastIndex(s => s.getBoundingClientRect().top <= edge));
  const first = current * 5;
  const group = decades.slice(first, first + 5);
  const atEnd = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
  let index = Math.max(0, group.findLastIndex(d => d.getBoundingClientRect().top <= edge));
  if (atEnd) {
    // A tall viewport can fit two final mysteries with the same scroll offset.
    const target = group.findIndex(d => '#' + d.id === location.hash);
    index = target >= 0 && group[target].getBoundingClientRect().top >= barHeight - 1 ? target : 4;
  }
  mark(tabs, current);
  mark(jumps, first + index);
}
new ResizeObserver(() => {barHeight = offsets(); updatePlace();}).observe(bar);
for (const event of ['scroll','hashchange','resize','pageshow']) addEventListener(event,updatePlace,{passive:true});
document.fonts.ready.then(updatePlace);
updatePlace();

const code = one('#code');
const canvas = code.querySelector('canvas');
for (const button of all('.qr')) {
  button.hidden = false;
  button.onclick = () => {
    const ctx = canvas.getContext('2d');
    const data = atob(button.dataset.bits);
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,246,246);
    ctx.fillStyle = '#101010';
    for (let i=0; i<1089; i++) {
      if (data.charCodeAt(i >> 3) & (128 >> (i % 8)))
        ctx.fillRect(24 + i % 33 * 6,24 + Math.floor(i / 33) * 6,6,6);
    }
    one('#caption').textContent = button.getAttribute('aria-label');
    code.showModal();
  };
}

let active;
function closePlayer() {
  if (!active) return;
  active.closest('article').querySelector('.slot').replaceChildren();
  active.setAttribute('aria-expanded','false');
  active.textContent = 'Show player';
  active.setAttribute('aria-label',active.dataset.label);
  active = null;
}
const buttons = all('[data-song]');
for (const button of buttons) {
  button.addEventListener('click', () => {
    const closing = active === button;
    closePlayer();
    if (closing || !navigator.onLine) return;
    active = button;
    button.setAttribute('aria-expanded','true');
    button.dataset.label = button.getAttribute('aria-label');
    button.textContent = 'Hide player';
    button.setAttribute('aria-label',button.dataset.label.replace('Show','Hide'));
    const frame = document.createElement('iframe');
    frame.title = button.dataset.label.slice(5);
    frame.src = 'https://open.spotify.com/embed/track/' + button.dataset.song;
    frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    button.closest('article').querySelector('.slot').append(frame);
    if (frame.getBoundingClientRect().bottom > innerHeight) frame.scrollIntoView({block:'center'});
  });
}

let ready = false;
function connection() {
  document.body.classList.toggle('offline', !navigator.onLine);
  if (!navigator.onLine) closePlayer();
  for (const b of buttons) b.hidden = !navigator.onLine;
  statusLine.textContent = !navigator.onLine ? 'Offline · Audio unavailable'
    : ready ? 'Ready offline · Audio online' : 'Scripture & sacred music';
}
connection();
addEventListener('online',connection);
addEventListener('offline',connection);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready)
    .then(() => { ready = true; connection(); })
    .catch(() => {statusLine.textContent = 'Offline setup failed · Reload to retry';});
}
let promptEvent;
const install = one('#install');
install.hidden = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  promptEvent = event;
});
install.onclick = async () => {
  if (!promptEvent) return one('dialog[aria-labelledby=how]').showModal();
  await promptEvent.prompt();
  promptEvent = null;
};
addEventListener('appinstalled', () => {install.hidden = true;});
