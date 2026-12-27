// Shared choices for the later frames (photo count, border, border design)
const state = { layout: null, photos: 0, border: false, borderStyle: 'classic' };
window.photoboothState = state;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function show(name) {
  if (name !== 'shoot') stopShoot(); // switch the camera off when leaving the photo screen
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
}

// Frame 1 -> Frame 2
$('#start-btn').addEventListener('click', () => show('layout'));

// ---- Frame 2 / 3: Choose Layout ----
const screen = $('#screen-layout');
const nextBtn = $('#next');

// cells = boxes in the layout. pick = which boxes get a "+" (and a pose) on Choose Poses, row-major from 0.
// Only half of the boxes are picked (photos = pick.length); the other boxes stay empty.
const LAYOUTS = [
  { id: 'l1', cells: 6, photos: 3, pick: [0, 2, 4] },    // 2 x 3: first column
  { id: 'l2', cells: 4, photos: 2, pick: [0, 2] },       // strip of 4: boxes 1 and 3
  { id: 'l3', cells: 8, photos: 4, pick: [0, 2, 4, 6] }, // 2 x 4: first column
  { id: 'l4', cells: 2, photos: 1, pick: [0] },          // 2 stacked: box 1
];
const BORDERS = [
  ['classic', 'Classic'], ['film', 'Film strip'], ['hearts', 'Hearts'],
  ['stars', 'Stars'], ['dots', 'Polka dots'], ['gingham', 'Gingham'],
  ['dreamy', 'Dreamy'], ['sunset', 'Sunset'], ['sparkle', 'Sparkle'], ['daisy', 'Daisy'],
  ['cherry', 'Cherry'], ['checker', 'Checker'], ['retro', 'Retro stripes'], ['vintage', 'Vintage paper'],
];

LAYOUTS.forEach(l => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'layout ' + l.id;
  b.setAttribute('role', 'radio');
  b.setAttribute('aria-checked', 'false');
  b.setAttribute('aria-label', l.photos + ' photos');
  b.innerHTML = '<i></i>'.repeat(l.cells);
  b.addEventListener('click', () => {
    state.layout = l.id;
    state.photos = l.photos;
    $$('.layout').forEach(x => {
      const on = x === b;
      x.classList.toggle('sel', on);
      x.setAttribute('aria-checked', on);
    });
    nextBtn.disabled = false;
  });
  $('#layouts').appendChild(b);
});

BORDERS.forEach(([id, label], i) => {
  const s = document.createElement('button');
  s.type = 'button';
  s.className = 'sw';
  s.dataset.bs = id;
  s.setAttribute('role', 'radio');
  s.setAttribute('aria-checked', i === 0);
  s.setAttribute('aria-label', label + ' border');
  s.title = label;
  s.addEventListener('click', () => {
    state.borderStyle = id;
    screen.dataset.bs = id;
    $$('.sw').forEach(x => x.setAttribute('aria-checked', x === s));
  });
  $('#swatches').appendChild(s);
});

$$('.toggle button').forEach(b => {
  b.addEventListener('click', () => {
    state.border = b.dataset.border === 'on';
    screen.classList.toggle('b-mode', state.border);
    $$('.toggle button').forEach(x => x.setAttribute('aria-checked', x === b));
  });
});

nextBtn.addEventListener('click', () => {
  if (nextBtn.disabled) return;
  enterPoses();
});

// ---- Frame 4: Choose Poses ----
const POSE_SETS = [['solo', 'Solo'], ['duo', 'Duo'], ['trio', 'Trio']];
const POSE_COUNTS = { solo: 8, duo: 7, trio: 6 }; // how many pictures each set has
const posesScreen = $('#screen-poses');
const posesNext = $('#poses-next');
let activeSlot = 0;
state.poses = [];

// Pose pictures live in images/ and are named solo-1.jpg ... solo-8.jpg, duo-1.jpg ... duo-7.jpg, trio-1.jpg ... trio-6.jpg
const poseSrc = id => 'images/' + id + '.jpg';
const poseLabel = id => { const [c, n] = id.split('-'); return c[0].toUpperCase() + c.slice(1) + ' ' + n; };

// Where the face is in each picture (x% y%), so it stays in view when a picture is fitted into a box
const FOCUS = {
  'solo-1': '55% 32%', 'solo-2': '50% 35%', 'solo-3': '56% 28%', 'solo-4': '55% 38%',
  'solo-5': '55% 48%', 'solo-6': '50% 40%', 'solo-7': '50% 48%', 'solo-8': '55% 42%',
  'duo-1': '50% 40%', 'duo-2': '50% 45%', 'duo-3': '50% 40%', 'duo-4': '50% 45%',
  'duo-5': '50% 40%', 'duo-6': '50% 42%', 'duo-7': '50% 45%',
  'trio-1': '50% 40%', 'trio-2': '50% 40%', 'trio-3': '50% 45%', 'trio-4': '50% 45%',
  'trio-5': '50% 40%', 'trio-6': '50% 45%',
};

function poseImg(id, holder) {
  const img = new Image();
  img.alt = '';
  img.style.objectPosition = FOCUS[id] || '50% 30%';
  img.addEventListener('error', () => holder.classList.add('missing')); // shows a labelled placeholder
  img.src = poseSrc(id);
  holder.dataset.label = poseLabel(id);
  return img;
}

// Accordion: one set open at a time
POSE_SETS.forEach(([key, label], i) => {
  const item = document.createElement('section');
  item.className = 'acc-item' + (i === 0 ? ' open' : '');
  item.innerHTML = '<button type="button" class="chip" aria-expanded="' + (i === 0) + '">' + label + ' <span class="chev">&gt;</span></button>' +
                   '<div class="acc-body"><div class="acc-inner"><div class="poses"></div></div></div>';
  const grid = $('.poses', item);
  for (let n = 1; n <= POSE_COUNTS[key]; n++) {
    const id = key + '-' + n;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pose'; b.dataset.id = id; b.setAttribute('aria-label', label + ' pose ' + n);
    b.appendChild(poseImg(id, b));
    b.addEventListener('click', () => assignPose(id));
    grid.appendChild(b);
  }
  $('.chip', item).addEventListener('click', () => {
    const open = !item.classList.contains('open');
    $$('.acc-item').forEach(x => {
      const on = x === item && open;
      x.classList.toggle('open', on);
      $('.chip', x).setAttribute('aria-expanded', on);
    });
  });
  $('#acc').appendChild(item);
});

function renderPoses() {
  const pv = $('#pv');
  const lay = LAYOUTS.find(l => l.id === state.layout);
  pv.innerHTML = '';
  for (let k = 0; k < lay.cells; k++) {
    const i = lay.pick.indexOf(k);
    if (i < 0) { // not a picked box: stays empty, no "+", no photo, no selection
      const dup = document.createElement('div');
      dup.className = 'slot dup';
      pv.appendChild(dup);
      continue;
    }
    const id = state.poses[i];
    const slot = document.createElement('div');
    slot.className = 'slot' + (i === activeSlot ? ' active' : '') + (id ? ' filled' : '');
    slot.setAttribute('role', 'button');
    slot.tabIndex = 0;
    slot.setAttribute('aria-label', 'Photo ' + (i + 1) + (id ? ': ' + poseLabel(id) : ': empty'));
    slot.innerHTML = '<span class="plus"></span>';
    if (id) {
      slot.appendChild(poseImg(id, slot));
      const rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'rm'; rm.textContent = '\u00d7'; rm.setAttribute('aria-label', 'Remove pose from photo ' + (i + 1));
      rm.addEventListener('click', e => { e.stopPropagation(); state.poses[i] = null; activeSlot = i; renderPoses(); });
      slot.appendChild(rm);
    }
    const pick = () => { activeSlot = i; renderPoses(); };
    slot.addEventListener('click', pick);
    slot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    pv.appendChild(slot);
  }
  $$('.pose').forEach(p => p.classList.toggle('used', state.poses.includes(p.dataset.id)));
  posesNext.disabled = !state.poses.every(Boolean);
}

function assignPose(id) {
  state.poses[activeSlot] = id;
  // move on to the next empty slot, if there is one
  const n = state.poses.length;
  for (let k = 1; k <= n; k++) {
    const j = (activeSlot + k) % n;
    if (!state.poses[j]) { activeSlot = j; break; }
  }
  renderPoses();
}

function enterPoses() {
  state.poses = Array(state.photos).fill(null);
  activeSlot = 0;
  posesScreen.dataset.bs = state.borderStyle;
  $('#pv').className = 'pv ' + state.layout + (state.border ? ' bd' : '');
  renderPoses();
  show('poses');
}

posesNext.addEventListener('click', () => {
  if (posesNext.disabled) return;
  enterShoot();
});

// Back buttons
$$('.back').forEach(b => b.addEventListener('click', () => show(b.dataset.back)));

// ---- Sounds for Frame 7: soft beeps for 3-2-1, a tick on buttons, a camera click (Web Audio, no files) ----
let actx = null;
function audioCtx() {
  actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  return actx;
}
// unlock sound on the first touch/click so the countdown beeps are allowed to play later
document.addEventListener('pointerdown', () => { try { const c = audioCtx(); if (c.state === 'suspended') c.resume(); } catch (e) {} }, { passive: true });

function sfxTone(ctx, out, freq, t, dur, vol, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function sfx(kind, n) {
  try {
    const ctx = audioCtx();
    const go = () => {
      const t = ctx.currentTime, lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 3000; lp.connect(ctx.destination);
      if (kind === 'tick') sfxTone(ctx, lp, 700, t, 0.09, 0.25, 'triangle');
      if (kind === 'beep') {
        const f = { 3: 523, 2: 587, 1: 659 }[n] || 523;
        sfxTone(ctx, lp, f, t, 0.3, 0.4); sfxTone(ctx, lp, f * 2, t, 0.2, 0.1);
      }
      if (kind === 'print') { // soft printer: a gentle whirr with little steps, and a small ding at the end
        const dur = 3.0, o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(115, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.15);
        g.gain.setValueAtTime(0.09, t + dur - 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        lfo.frequency.value = 14; lg.gain.value = 0.05; lfo.connect(lg).connect(g.gain);
        o.connect(g).connect(lp); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
        for (let i = 0; i < 10; i++) sfxTone(ctx, lp, 260 + (i % 3) * 30, t + 0.25 + i * 0.28, 0.05, 0.16, 'triangle');
        sfxTone(ctx, lp, 880, t + dur, 0.5, 0.25);
      }
      if (kind === 'shutter') {
        const len = Math.floor(ctx.sampleRate * 0.07), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2000; bp.Q.value = 0.8; g.gain.value = 0.9;
        src.connect(bp).connect(g).connect(lp); src.start(t);
        sfxTone(ctx, lp, 180, t, 0.1, 0.45, 'triangle');
        sfxTone(ctx, lp, 140, t + 0.11, 0.1, 0.35, 'triangle');
      }
    };
    if (ctx.state === 'suspended') ctx.resume().then(go).catch(() => {}); else go();
  } catch (e) {}
}

// ---- Frame 7: Have Fun Posing (camera) ----
const shootScreen = $('#screen-shoot');
const camBtn = $('#cam-btn'), reviewEl = $('#review'), msgEl = $('#cam-msg'), cdEl = $('#cd');
const cam = document.createElement('video');
cam.muted = true; cam.autoplay = true; cam.playsInline = true; cam.setAttribute('playsinline', '');
let stream = null, camReady = false, shotIdx = 0, phase = 'idle', cdNow = 0, pending = null, timers = [];
let poseCells = [], photoCells = [];
state.shots = [];

function say(t) { $('#shoot-status').textContent = t; }

// Left side: the chosen layout. Pose boxes show the chosen pictures; the box next to each one is where that photo is taken.
function buildShootLayout() {
  const lay = LAYOUTS.find(l => l.id === state.layout);
  const pv = $('#pv2');
  pv.className = 'pv ' + state.layout + (state.border ? ' bd' : '');
  pv.innerHTML = '';
  poseCells = []; photoCells = [];
  for (let k = 0; k < lay.cells; k++) {
    const cell = document.createElement('div');
    cell.className = 'slot static';
    const i = lay.pick.indexOf(k);
    if (i >= 0) {
      cell.classList.add('filled');
      cell.appendChild(poseImg(state.poses[i], cell));
      poseCells[i] = cell;
    } else {
      const j = lay.pick.findIndex(p => p + 1 === k);
      if (j >= 0) photoCells[j] = cell;
    }
    pv.appendChild(cell);
  }
}

function renderShoot() {
  const err = !msgEl.hidden, review = phase === 'review';
  $('#cd-label').hidden = err || review; cdEl.hidden = err || review;
  camBtn.hidden = err || review || phase === 'done';
  reviewEl.hidden = err || !review;
  camBtn.disabled = !camReady || phase !== 'idle';
  $$('span', cdEl).forEach((sp, i) => sp.classList.toggle('on', phase === 'counting' && cdNow === 3 - i));
  poseCells.forEach((c, i) => c.classList.toggle('active', phase !== 'done' && i === shotIdx));
  photoCells.forEach((c, i) => c.classList.toggle('active', phase !== 'done' && i === shotIdx));
}

function placeCam() {
  const c = photoCells[shotIdx];
  if (c && camReady && (phase === 'idle' || phase === 'counting')) {
    if (cam.parentNode !== c) c.appendChild(cam);
    const p = cam.play(); if (p && p.catch) p.catch(() => {}); // moving a video pauses it, so start it again
  }
}

// Tell the person what is actually wrong with the camera
function camProblem(e) {
  const name = (e && e.name) || '';
  if (!window.isSecureContext) return 'The camera only works on a secure page (https:// or localhost). Open the site with Live Server, or from an https link.';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return window.self !== window.top
      ? "The camera can't be used inside this preview window. Open the site in its own browser tab, for example with Live Server."
      : 'Camera access is blocked. Click the camera or lock icon in the address bar, choose Allow, then press Try again.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'No camera was found on this device.';
  if (name === 'NotReadableError' || name === 'AbortError') return 'Your camera is being used by another app. Close it, then press Try again.';
  return "We couldn't open your camera. Please check your browser settings, then try again.";
}

async function startCamera() {
  msgEl.hidden = true; camReady = false; renderShoot(); say('Starting camera...');
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { const err = new Error('no mediaDevices'); err.name = 'SecurityError'; throw err; }
    let st;
    try {
      st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    } catch (e1) {
      if (e1 && e1.name === 'OverconstrainedError') st = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      else throw e1;
    }
    if (!shootScreen.classList.contains('active')) { st.getTracks().forEach(t => t.stop()); return; }
    stream = st; cam.srcObject = st; camReady = true; placeCam();
    try { await cam.play(); } catch (e2) {}
    say('Camera ready. Press the camera button.');
  } catch (e) {
    $('#cam-msg-text').textContent = camProblem(e);
    msgEl.hidden = false;
  }
  renderShoot();
}

function stopShoot() {
  timers.forEach(clearTimeout); timers = [];
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null; camReady = false; cam.srcObject = null; cam.remove();
}

function enterShoot() {
  state.shots = Array(state.photos).fill(null);
  shotIdx = 0; phase = 'idle'; cdNow = 0; pending = null;
  shootScreen.dataset.bs = state.borderStyle;
  buildShootLayout();
  show('shoot');
  renderShoot();
  startCamera();
}

function startCountdown() {
  phase = 'counting'; placeCam();
  let n = 3;
  const tick = () => {
    cdNow = n; sfx('beep', n); say(String(n)); renderShoot();
    if (n === 1) timers.push(setTimeout(capture, 1000));
    else { n--; timers.push(setTimeout(tick, 1000)); }
  };
  tick();
}

// Take the picture: crop the camera view from the centre so it has exactly the shape of the box. Saved the right way round (not mirrored).
function capture() {
  const cell = photoCells[shotIdx], r = cell.getBoundingClientRect(), ar = r.width / r.height;
  const vw = cam.videoWidth, vh = cam.videoHeight;
  let sw = vw, sh = vw / ar;
  if (vw / vh > ar) { sh = vh; sw = vh * ar; }
  const sx = (vw - sw) / 2, sy = (vh - sh) / 2, k = Math.min(1, 1200 / Math.max(sw, sh));
  const cv = document.createElement('canvas');
  cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
  cv.getContext('2d').drawImage(cam, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  pending = cv.toDataURL('image/jpeg', 0.92);
  sfx('shutter');
  const img = new Image(); img.alt = 'Photo ' + (shotIdx + 1); img.src = pending; cell.appendChild(img); cell.classList.add('filled');
  cdNow = 0; phase = 'review'; say('Photo taken. Retry or Looks good?');
  renderShoot();
}

camBtn.addEventListener('click', () => {
  if (camBtn.disabled || !cam.videoWidth) return; // wait until the camera picture is really showing
  sfx('tick'); camBtn.disabled = true;
  startCountdown();
});

$('#retry').addEventListener('click', () => {
  sfx('tick');
  const cell = photoCells[shotIdx];
  $$('img', cell).forEach(i => i.remove()); cell.classList.remove('filled');
  pending = null; phase = 'idle'; placeCam(); renderShoot();
});

$('#good').addEventListener('click', () => {
  sfx('tick');
  state.shots[shotIdx] = pending; pending = null;
  if (shotIdx < state.shots.length - 1) {
    shotIdx++;
    startCountdown(); // the timer starts again by itself for the next photo
  } else {
    phase = 'done'; renderShoot(); say('All photos taken.');
    enterResult();
  }
});

$('#cam-retry').addEventListener('click', () => { sfx('tick'); startCamera(); });

// Back: warn first if photos would be lost
const leaveModal = $('#leave-modal');
$('#shoot-back').addEventListener('click', () => {
  const taken = state.shots.some(Boolean) || phase === 'counting' || phase === 'review';
  if (taken) leaveModal.hidden = false; else show('poses');
});
$('#lm-stay').addEventListener('click', () => { leaveModal.hidden = true; });
$('#lm-leave').addEventListener('click', () => { leaveModal.hidden = true; show('poses'); });

// ---- Frame 9: your photo strip ----
// Layout sizes in Figma units (same numbers as the CSS)
const GEO = {
  l1: { cols: 2, rows: 3, nw: 70, nh: 69, bw: 55, bh: 55, pt: 3.5, pr: 3.5, pb: 3.5, pl: 3.5 },
  l2: { cols: 1, rows: 4, nw: 35, nh: 92, bw: 31, bh: 71, pt: 3.5, pr: 3.5, pb: 3.5, pl: 3.5 },
  l3: { cols: 2, rows: 4, nw: 70, nh: 92, bw: 55, bh: 71, pt: 3.5, pr: 3.5, pb: 3.5, pl: 3.5 },
  l4: { cols: 1, rows: 2, nw: 35, nh: 46, bw: 31, bh: 39, pt: 3.5, pr: 3.5, pb: 3.5, pl: 3.5 },
};

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 4500);
}

function buildResult() {
  const lay = LAYOUTS.find(l => l.id === state.layout);
  const pv = $('#pv3');
  pv.className = 'pv ' + state.layout + (state.border ? ' bd' : '');
  pv.innerHTML = '';
  for (let k = 0; k < lay.cells; k++) {
    const cell = document.createElement('div');
    cell.className = 'slot static filled';
    const i = lay.pick.indexOf(k);
    if (i >= 0) cell.appendChild(poseImg(state.poses[i], cell));
    else {
      const j = lay.pick.findIndex(p => p + 1 === k);
      if (j >= 0 && state.shots[j]) { const img = new Image(); img.alt = 'Photo ' + (j + 1); img.src = state.shots[j]; cell.appendChild(img); }
    }
    pv.appendChild(cell);
  }
}

function enterResult() {
  $('#screen-result').dataset.bs = state.borderStyle;
  buildResult();
  show('result');
  const strip = $('#strip');
  strip.classList.remove('print'); void strip.offsetWidth; strip.classList.add('print'); // restart the printing animation
  sfx('print');
}

$('#more-btn').addEventListener('click', () => { sfx('tick'); show('layout'); }); // start again from Choose Layout

// ---- Download: draw the whole strip on a canvas and save it as a high-quality PNG ----
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const svgImg = svg => loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
const TILES = {
  hearts:  "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><path d='M5 8.6C1 5.6 0 4 0 2.6A2.4 2.4 0 0 1 5 1.8 2.4 2.4 0 0 1 10 2.6C10 4 9 5.6 5 8.6Z' fill='#f06292' fill-opacity='.6'/></svg>",
  stars:   "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><path d='M5 .8 6.2 3.8 9.4 4 6.9 6 7.8 9.2 5 7.4 2.2 9.2 3.1 6 .6 4 3.8 3.8Z' fill='#ffd54f'/></svg>",
  daisy:   "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><g fill='#fff'><circle cx='5' cy='2.9' r='1.4'/><circle cx='7.1' cy='4.4' r='1.4'/><circle cx='6.3' cy='6.9' r='1.4'/><circle cx='3.7' cy='6.9' r='1.4'/><circle cx='2.9' cy='4.4' r='1.4'/></g><circle cx='5' cy='5' r='1.1' fill='#ffc83d'/></svg>",
  cherry:  "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><path d='M3 5.4Q4.8 1.4 8.4 1.6M7 5.6Q7.6 3.2 8.4 1.6' stroke='#558b2f' stroke-width='.6' fill='none'/><circle cx='3' cy='7.2' r='2' fill='#d62839'/><circle cx='7' cy='7.4' r='2' fill='#d62839'/></svg>",
  sparkle: "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><path d='M5 0Q5.6 4.4 10 5Q5.6 5.6 5 10Q4.4 5.6 0 5Q4.4 4.4 5 0Z' fill='#fff' fill-opacity='.9' transform='scale(.55) translate(4 4)'/></svg>",
};
const TILE_BASE = { hearts: ['#ffd9e2', 5], stars: ['#243063', 5], daisy: ['#cbe8bd', 6], cherry: ['#fff1e0', 6], sparkle: ['#cbb8ff', 6] };

async function paintBorder(ctx, style, W, H, u) {
  const fill = col => { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); };
  if (TILES[style]) {
    const [base, tile] = TILE_BASE[style];
    fill(base);
    const p = ctx.createPattern(await svgImg(TILES[style]), 'repeat');
    p.setTransform(new DOMMatrix().scale(tile * u / 100));
    ctx.fillStyle = p; ctx.fillRect(0, 0, W, H);
  } else if (style === 'film') {
    fill('#222'); ctx.fillStyle = '#f5e6c8';
    for (const x of [0.85 * u, W - 2.65 * u]) for (let y = 2 * u; y < H - 3.2 * u; y += 2.4 * u) ctx.fillRect(x, y, 1.8 * u, 1.2 * u);
  } else if (style === 'dots') {
    fill('#a8dccd'); ctx.fillStyle = '#fff'; const t = 4 * u;
    for (let y = t / 2; y < H + t; y += t) for (let x = t / 2; x < W + t; x += t) { ctx.beginPath(); ctx.arc(x, y, t * 0.21, 0, 7); ctx.fill(); }
  } else if (style === 'vintage') {
    fill('#dcc096'); ctx.fillStyle = 'rgba(110,75,40,.3)'; const t = 2.5 * u;
    for (let y = t / 2; y < H + t; y += t) for (let x = t / 2; x < W + t; x += t) { ctx.beginPath(); ctx.arc(x, y, t * 0.1, 0, 7); ctx.fill(); }
  } else if (style === 'gingham') {
    fill('#fff'); ctx.fillStyle = 'rgba(214,69,80,.45)';
    for (let y = 0; y < H; y += 4 * u) ctx.fillRect(0, y, W, 2 * u);
    for (let x = 0; x < W; x += 4 * u) ctx.fillRect(x, 0, 2 * u, H);
  } else if (style === 'checker') {
    fill('#fff'); ctx.fillStyle = '#161616'; const t = 2 * u;
    for (let r = 0; r * t < H; r++) for (let c = 0; c * t < W; c++) if ((r + c) % 2 === 0) ctx.fillRect(c * t, r * t, t, t);
  } else if (style === 'retro') {
    const cols = ['#e76f51', '#f4a261', '#e9c46a', '#2a9d8f'];
    for (let y = 0, i = 0; y < H; y += 1.5 * u, i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(0, y, W, 1.5 * u + 1); }
  } else if (style === 'dreamy' || style === 'sunset') {
    const g = style === 'dreamy' ? ctx.createLinearGradient(0, 0, W, H) : ctx.createLinearGradient(0, 0, 0, H);
    const stops = style === 'dreamy' ? ['#ffd1e8', '#d7c4ff', '#bfe6ff'] : ['#ffc08a', '#ff7eb3', '#8e7cc3'];
    stops.forEach((col, i) => g.addColorStop(i / 2, col)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  } else fill('#fbf7ee'); // classic
}

function parseFocus(f) { const m = (f || '').match(/(\d+)%\s+(\d+)%/); return m ? [m[1] / 100, m[2] / 100] : [.5, .5]; }
function drawCover(ctx, img, x, y, w, h, fx, fy) {
  const ar = w / h, ir = img.width / img.height;
  let sw = img.width, sh = img.height;
  if (ir > ar) sw = img.height * ar; else sh = img.width / ar;
  ctx.drawImage(img, (img.width - sw) * fx, (img.height - sh) * fy, sw, sh, x, y, w, h);
}

async function buildStripCanvas() {
  const g = GEO[state.layout], bd = state.border, lay = LAYOUTS.find(l => l.id === state.layout);
  const W = bd ? g.bw : g.nw, H = bd ? g.bh : g.nh, u = Math.min(1600 / W, 2400 / H); // high resolution
  const cv = document.createElement('canvas'); cv.width = Math.round(W * u); cv.height = Math.round(H * u);
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (bd) await paintBorder(ctx, state.borderStyle, cv.width, cv.height, u);
  const pl = bd ? g.pl : 0, pr = bd ? g.pr : 0, pt = bd ? g.pt : 0, pb = bd ? g.pb : 0;
  const x0 = pl * u, y0 = pt * u, cw = (W - pl - pr) * u / g.cols, ch = (H - pt - pb) * u / g.rows;
  for (let k = 0; k < lay.cells; k++) {
    const x = x0 + (k % g.cols) * cw, y = y0 + Math.floor(k / g.cols) * ch;
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, cw, ch);
    let src = null, focus = [.5, .5];
    const i = lay.pick.indexOf(k);
    if (i >= 0) { src = poseSrc(state.poses[i]); focus = parseFocus(FOCUS[state.poses[i]]); }
    else { const j = lay.pick.findIndex(p => p + 1 === k); if (j >= 0) src = state.shots[j]; }
    if (src) { try { drawCover(ctx, await loadImg(src), x, y, cw, ch, focus[0], focus[1]); } catch (e) { ctx.fillStyle = '#e6d8bd'; ctx.fillRect(x, y, cw, ch); } }
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = Math.max(1, 0.4 * u); ctx.strokeRect(x, y, cw, ch);
  }
  return cv;
}

$('#dl-btn').addEventListener('click', async () => {
  const btn = $('#dl-btn'); sfx('tick'); btn.disabled = true;
  try {
    const cv = await buildStripCanvas();
    const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
    if (!blob) throw new Error('no image');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'photobooth-strip.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Saved! Check your downloads.');
  } catch (e) {
    toast("Couldn't save the picture. Open the site with Live Server (not by double-clicking the file) and try again.");
  }
  btn.disabled = false;
});
