const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const statusLine = one('#status');
const sets = all('section');
const tabs = all('nav a');
const decades = all('article');
const jumps = all('.jump a');

function follow(items, links) {
  const item = items.filter(node => node.getBoundingClientRect().top < innerHeight * .34).pop();
  const index = Math.max(0, items.indexOf(item));
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function updatePlace() {
  follow(sets, tabs);
  follow(decades, jumps);
}
addEventListener('scroll', updatePlace, { passive:true });
addEventListener('resize', updatePlace);
updatePlace();

// Each guide code is a 33 by 33 bit matrix with a four-module quiet zone.
for (const panel of all('details')) {
  panel.hidden = false;
  panel.addEventListener('toggle', () => {
    const canvas = panel.querySelector('canvas');
    if (!panel.open || !canvas.dataset.bits) return;
    const ctx = canvas.getContext('2d');
    const data = atob(canvas.dataset.bits);
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,205,205);
    ctx.fillStyle = '#101010';
    for (let i=0; i<1089; i++) {
      if (data.charCodeAt(i >> 3) & (128 >> (i % 8)))
        ctx.fillRect(20 + i % 33 * 5,20 + Math.floor(i / 33) * 5,5,5);
    }
    delete canvas.dataset.bits;
  });
}

let active;
function closePlayer() {
  if (!active) return;
  active.closest('article').querySelector('.slot').replaceChildren();
  active.setAttribute('aria-expanded','false');
  active.textContent = 'Player';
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
    button.textContent = 'Close';
    const frame = document.createElement('iframe');
    frame.title = button.getAttribute('aria-label');
    frame.src = 'https://open.spotify.com/embed/track/' + button.dataset.song;
    frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    button.closest('article').querySelector('.slot').append(frame);
    if (frame.getBoundingClientRect().bottom > innerHeight) frame.scrollIntoView({block:'center'});
  });
}

let ready = false;
function connection() {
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
  if (!promptEvent) return one('dialog').showModal();
  await promptEvent.prompt();
  promptEvent = null;
};
addEventListener('appinstalled', () => {install.hidden = true;});
