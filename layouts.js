// Shared choices for the later frames (photo count, border, border design)
const state = {
  layout: null,
  photos: 0,
  border: false,
  borderStyle: 'classic',
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function show(name) {
  if (name !== 'shoot') stopShoot(); // switch the camera off when leaving the photo screen
  $$('.screen').forEach((s) =>
    s.classList.toggle('active', s.id === 'screen-' + name),
  );
}

// Frame 1 -> Frame 2
$('#start-btn').addEventListener('click', () => show('layout'));

// ---- Frame 2 / 3: Choose Layout ----
const screen = $('#screen-layout');
const nextBtn = $('#next');

// cells = boxes in the layout. pick = which boxes get a "+" (and a pose) on Choose Poses, row-major from 0.
// Only half of the boxes are picked (photos = pick.length); the other boxes stay empty.
const LAYOUTS = [
  { id: 'l1', cells: 6, photos: 3, pick: [0, 2, 4] }, // 2 x 3: first column
  { id: 'l2', cells: 4, photos: 2, pick: [0, 2] }, // strip of 4: boxes 1 and 3
  { id: 'l3', cells: 8, photos: 4, pick: [0, 2, 4, 6] }, // 2 x 4: first column
  { id: 'l4', cells: 2, photos: 1, pick: [0] }, // 2 stacked: box 1
];
const BORDERS = [
  ['classic', 'Classic'],
  ['film', 'Film strip'],
  ['hearts', 'Hearts'],
  ['stars', 'Stars'],
  ['dots', 'Polka dots'],
  ['gingham', 'Gingham'],
  ['dreamy', 'Dreamy'],
  ['sunset', 'Sunset'],
  ['sparkle', 'Sparkle'],
  ['daisy', 'Daisy'],
  ['cherry', 'Cherry'],
  ['checker', 'Checker'],
  ['retro', 'Retro stripes'],
  ['vintage', 'Vintage paper'],
];

LAYOUTS.forEach((l) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'layout ' + l.id;
  b.setAttribute('role', 'radio');
  b.setAttribute('aria-checked', 'false');
  b.setAttribute(
    'aria-label',
    l.photos + (l.photos === 1 ? ' photo' : ' photos'),
  );
  b.innerHTML = '<i></i>'.repeat(l.cells);
  b.addEventListener('click', () => {
    state.layout = l.id;
    state.photos = l.photos;
    $$('.layout').forEach((x) => {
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
    $$('.sw').forEach((x) => x.setAttribute('aria-checked', x === s));
  });
  $('#swatches').appendChild(s);
});

$$('.toggle button').forEach((b) => {
  b.addEventListener('click', () => {
    state.border = b.dataset.border === 'on';
    screen.classList.toggle('b-mode', state.border);
    $$('.toggle button').forEach((x) =>
      x.setAttribute('aria-checked', x === b),
    );
  });
});

nextBtn.addEventListener('click', () => {
  if (nextBtn.disabled) return;
  enterPoses();
});

// ---- Frame 4: Choose Poses ----
const POSE_SETS = [
  ['solo', 'Solo'],
  ['duo', 'Duo'],
  ['trio', 'Trio'],
];
const POSE_COUNTS = { solo: 8, duo: 7, trio: 6 }; // how many pictures each set has
const posesScreen = $('#screen-poses');
const posesNext = $('#poses-next');
let activeSlot = 0;
state.poses = [];

// Pose pictures live in images/ and are named solo-1.webp ... solo-8.webp, duo-1.webp ... duo-7.webp, trio-1.webp ... trio-6.webp
const poseSrc = (id) => 'images/' + id + '.webp';
const poseLabel = (id) => {
  const [c, n] = id.split('-');
  return c[0].toUpperCase() + c.slice(1) + ' ' + n;
};

// Where the face is in each picture (x% y%), so it stays in view when a picture is fitted into a box
const FOCUS = {
  'solo-1': '50% 40%',
  'solo-2': '50% 40%',
  'solo-3': '50% 40%',
  'solo-4': '50% 40%',
  'solo-5': '50% 40%',
  'solo-6': '50% 40%',
  'solo-7': '50% 40%',
  'solo-8': '50% 40%',
  'duo-1': '50% 40%',
  'duo-2': '50% 40%',
  'duo-3': '50% 40%',
  'duo-4': '50% 40%',
  'duo-5': '50% 40%',
  'duo-6': '50% 40%',
  'duo-7': '50% 40%',
  'trio-1': '50% 40%',
  'trio-2': '50% 40%',
  'trio-3': '50% 40%',
  'trio-4': '50% 40%',
  'trio-5': '50% 40%',
  'trio-6': '50% 40%',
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
  item.innerHTML =
    '<button type="button" class="chip" aria-expanded="' +
    (i === 0) +
    '">' +
    label +
    ' <span class="chev">&gt;</span></button>' +
    '<div class="acc-body"><div class="acc-inner"><div class="poses"></div></div></div>';
  const grid = $('.poses', item);
  for (let n = 1; n <= POSE_COUNTS[key]; n++) {
    const id = key + '-' + n;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pose';
    b.dataset.id = id;
    b.setAttribute('aria-label', label + ' pose ' + n);
    b.appendChild(poseImg(id, b));
    b.addEventListener('click', () => assignPose(id));
    grid.appendChild(b);
  }
  $('.chip', item).addEventListener('click', () => {
    const open = !item.classList.contains('open');
    $$('.acc-item').forEach((x) => {
      const on = x === item && open;
      x.classList.toggle('open', on);
      $('.chip', x).setAttribute('aria-expanded', on);
    });
  });
  $('#acc').appendChild(item);
});

function renderPoses() {
  const pv = $('#pv');
  const lay = LAYOUTS.find((l) => l.id === state.layout);
  pv.innerHTML = '';
  for (let k = 0; k < lay.cells; k++) {
    const i = lay.pick.indexOf(k);
    if (i < 0) {
      // not a picked box: stays empty, no "+", no photo, no selection
      const dup = document.createElement('div');
      dup.className = 'slot dup';
      pv.appendChild(dup);
      continue;
    }
    const id = state.poses[i];
    const slot = document.createElement('div');
    slot.className =
      'slot' + (i === activeSlot ? ' active' : '') + (id ? ' filled' : '');
    slot.setAttribute('role', 'button');
    slot.tabIndex = 0;
    slot.setAttribute(
      'aria-label',
      'Photo ' + (i + 1) + (id ? ': ' + poseLabel(id) : ': empty'),
    );
    slot.innerHTML = '<span class="plus"></span>';
    if (id) {
      slot.appendChild(poseImg(id, slot));
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'rm';
      rm.textContent = '\u00d7';
      rm.setAttribute('aria-label', 'Remove pose from photo ' + (i + 1));
      rm.addEventListener('click', (e) => {
        e.stopPropagation();
        state.poses[i] = null;
        activeSlot = i;
        renderPoses();
      });
      slot.appendChild(rm);
    }
    const pick = () => {
      activeSlot = i;
      renderPoses();
    };
    slot.addEventListener('click', pick);
    slot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick();
      }
    });
    pv.appendChild(slot);
  }
  $$('.pose').forEach((p) =>
    p.classList.toggle('used', state.poses.includes(p.dataset.id)),
  );
  posesNext.disabled = !state.poses.every(Boolean);
}

function assignPose(id) {
  state.poses[activeSlot] = id;
  // move on to the next empty slot, if there is one
  const n = state.poses.length;
  for (let k = 1; k <= n; k++) {
    const j = (activeSlot + k) % n;
    if (!state.poses[j]) {
      activeSlot = j;
      break;
    }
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
$$('.back').forEach((b) =>
  b.addEventListener('click', () => show(b.dataset.back)),
);
