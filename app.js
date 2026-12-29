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
// Explicit jumps take precedence over the scroll position until the reader scrolls.
let selected = null;
let anchorY = 0;
function select(index) {
  mark(tabs, Math.floor(index / 5));
  mark(jumps, index);
  decades.forEach((d, i) => d.classList.toggle('current', i === index));
}
function targetIndex(hash) {
  const tab = tabs.findIndex(t => t.hash === hash);
  return tab >= 0 ? tab * 5 : jumps.findIndex(j => j.hash === hash);
}
function anchor(hash) {
  const index = targetIndex(hash);
  if (index < 0) { selected = null; updatePlace(); return; }
  selected = hash;
  select(index);
  const target = document.getElementById(hash.slice(1));
  const jump = target.closest('section').querySelector('.jump');
  const inset = target.matches('article') && getComputedStyle(jump).position === 'sticky'
    ? jump.offsetHeight : 0;
  const top = scrollY + target.getBoundingClientRect().top - barHeight - inset - 6;
  window.scrollTo({top, behavior:'instant'});
  anchorY = scrollY;
}
for (const link of [...tabs, ...jumps]) {
  link.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    anchor(link.hash);
  });
}
function updatePlace() {
  // Small shifts from rounding must not override a deliberate tap.
  if (selected && Math.abs(scrollY - anchorY) < 12) return;
  selected = null;
  const edge = Math.max(barHeight + 65, Math.min(200, innerHeight * .32));
  let index = 0;
  for (let i=0; i<decades.length; i++) {
    const node = i % 5 === 0 ? sets[i / 5] : decades[i];
    if (node.getBoundingClientRect().top > edge) break;
    index = i;
  }
  if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1)
    index = decades.length - 1;
  select(index);
}
addEventListener('scroll', updatePlace, {passive:true});
addEventListener('hashchange', () => anchor(location.hash));
const finalSet = sets[sets.length - 1];
const finalJump = finalSet.querySelector('.jump');
const footer = one('footer');
function sizeEndSpace() {
  const sticky = getComputedStyle(finalJump).position === 'sticky';
  const style = getComputedStyle(finalSet);
  const inset = barHeight + (sticky ? finalJump.offsetHeight : 0)
    + parseFloat(style.paddingBottom) + parseFloat(style.borderBottomWidth)
    + footer.offsetHeight + 5;
  document.documentElement.style.setProperty('--end-inset', inset + 'px');
}
function relayout() {
  barHeight = offsets();
  sizeEndSpace();
  if (selected && Math.abs(scrollY - anchorY) < 12) anchor(selected);
  else updatePlace();
}
const layoutObserver = new ResizeObserver(relayout);
for (const el of [bar, finalJump, footer]) layoutObserver.observe(el);
addEventListener('resize', relayout);
sizeEndSpace();
anchor(location.hash);
document.fonts.ready.then(relayout);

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

// Load Spotify only after a listener requests a recording.
let spotifyApi;
function loadSpotify() {
  if (!spotifyApi) {
    spotifyApi = new Promise(resolve => {
      const script = document.createElement('script');
      const timer = setTimeout(() => resolve(null), 5000);
      window.onSpotifyIframeApiReady = api => {
        clearTimeout(timer);
        spotifyApi = Promise.resolve(api);
        resolve(api);
      };
      script.onerror = () => {
        clearTimeout(timer);
        spotifyApi = null;
        resolve(null);
      };
      script.src = 'https://open.spotify.com/embed/iframe-api/v1';
      document.head.append(script);
    });
  }
  return spotifyApi;
}

let active, controller;
// Spotify reports playback state rather than a separate end event.
// At completion the cursor can stop at the end or return to zero.
function watchCompletion(player, button) {
  const uri = 'spotify:track:' + button.dataset.song;
  let started = false;
  let nearEnd = false;
  player.addListener('playback_started', ({data}) => {
    if (data?.playingURI === uri) started = true;
  });
  player.addListener('playback_update', ({data}) => {
    if (controller !== player || !data || data.isBuffering) return;
    const {playingURI, duration, position, isPaused} = data;
    if (playingURI && playingURI !== uri) return;
    if (!Number.isFinite(position) || position < 0) return;
    if (isPaused === false && duration > 0) started = true;
    if (!started) return;
    const atEnd = duration > 0 && position >= duration;
    const stopped = isPaused && (position === 0 ? nearEnd :
      duration > 0 && duration - position <= 150);
    if (atEnd || stopped) {
      const focused = button.closest('article').querySelector('.slot').contains(document.activeElement);
      closePlayer();
      if (focused) button.focus({preventScroll: true});
      return;
    }
    if (duration > 0) nearEnd = position > 0 && duration - position <= 2000;
  });
}

async function openTrack(button, target) {
  const api = await loadSpotify();
  // Closing or switching removes this particular target, even on a rapid reopen.
  if (!target.isConnected) return;
  const title = button.dataset.label.slice(5);
  const slot = target.parentElement;
  if (api) {
    try {
      api.createController(target, {
        uri: 'spotify:track:' + button.dataset.song, width: '100%', height: 152
      }, player => {
        if (!slot.isConnected) return player.destroy();
        controller = player;
        const frame = slot.querySelector('iframe');
        if (frame) frame.title = title;
        watchCompletion(player, button);
        let requested = false;
        player.addListener('ready', () => {
          if (controller !== player || requested) return;
          requested = true;
          player.play();
        });
      });
      return;
    } catch {
      controller?.destroy();
      controller = null;
    }
  }
  // Retain manual playback if the API script is unavailable.
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.src = 'https://open.spotify.com/embed/track/' + button.dataset.song;
  frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  slot.replaceChildren(frame);
}


function closePlayer() {
  if (!active) return;
  controller?.destroy();
  controller = null;
  active.closest('article').querySelector('.slot').replaceChildren();
  active.setAttribute('aria-expanded','false');
  active.setAttribute('aria-label',active.dataset.label);
  active = null;
}
const buttons = all('[data-song]');
for (const button of buttons) {
  button.addEventListener('click', () => {
    const closing = active === button;
    const rowIndex = buttons.indexOf(button);
    closePlayer();
    if (closing || !navigator.onLine) return;
    active = button;
    selected = null;
    button.setAttribute('aria-expanded','true');
    button.dataset.label = button.getAttribute('aria-label');
    button.setAttribute('aria-label',button.dataset.label.replace('Show','Close'));
    const slot = document.createElement('div');
    button.closest('article').querySelector('.slot').append(slot);
    const target = document.createElement('div');
    target.style.cssText = 'height:152px;margin-top:14px';
    target.textContent = 'Loading Spotify…';
    slot.append(target);
    openTrack(button, target);
    const row = button.closest('.music');
    const bounds = row.getBoundingClientRect();
    const bottom = slot.getBoundingClientRect().bottom;
    if (bottom > innerHeight || bounds.top < barHeight + 55) {
      const move = Math.min(bounds.top - barHeight - 65, bottom - innerHeight + 16);
      scrollBy(0, move);
    }
    selected = jumps[rowIndex].hash;
    anchorY = scrollY;
    select(rowIndex);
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
