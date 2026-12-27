// ---- Frame 9: your photo strip ----
// Layout sizes in Figma units (same numbers as the CSS)
const GEO = {
  l1: {
    cols: 2,
    rows: 3,
    nw: 70,
    nh: 69,
    bw: 55,
    bh: 55,
    pt: 3.5,
    pr: 3.5,
    pb: 3.5,
    pl: 3.5,
  },
  l2: {
    cols: 1,
    rows: 4,
    nw: 35,
    nh: 92,
    bw: 31,
    bh: 71,
    pt: 3.5,
    pr: 3.5,
    pb: 3.5,
    pl: 3.5,
  },
  l3: {
    cols: 2,
    rows: 4,
    nw: 70,
    nh: 92,
    bw: 55,
    bh: 71,
    pt: 3.5,
    pr: 3.5,
    pb: 3.5,
    pl: 3.5,
  },
  l4: {
    cols: 1,
    rows: 2,
    nw: 35,
    nh: 46,
    bw: 31,
    bh: 39,
    pt: 3.5,
    pr: 3.5,
    pb: 3.5,
    pl: 3.5,
  },
};

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => {
    t.hidden = true;
  }, 4500);
}

function buildResult() {
  const lay = LAYOUTS.find((l) => l.id === state.layout);
  const pv = $('#pv3');
  pv.className = 'pv ' + state.layout + (state.border ? ' bd' : '');
  pv.innerHTML = '';
  for (let k = 0; k < lay.cells; k++) {
    const cell = document.createElement('div');
    cell.className = 'slot static filled';
    const i = lay.pick.indexOf(k);
    if (i >= 0) cell.appendChild(poseImg(state.poses[i], cell));
    else {
      const j = lay.pick.findIndex((p) => p + 1 === k);
      if (j >= 0 && state.shots[j]) {
        const img = new Image();
        img.alt = 'Photo ' + (j + 1);
        img.src = state.shots[j];
        cell.appendChild(img);
      }
    }
    pv.appendChild(cell);
  }
}

function enterResult() {
  $('#screen-result').dataset.bs = state.borderStyle;
  buildResult();
  show('result');
  const strip = $('#strip');
  strip.classList.remove('print');
  void strip.offsetWidth;
  strip.classList.add('print'); // restart the printing animation
  sfx('print');
}

$('#more-btn').addEventListener('click', () => {
  sfx('tick');
  show('layout');
}); // start again from Choose Layout

// ---- Download: draw the whole strip on a canvas and save it as a high-quality PNG ----
const loadImg = (src) =>
  new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
const svgImg = (svg) =>
  loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
const TILES = {
  hearts:
    "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><path d='M5 8.6C1 5.6 0 4 0 2.6A2.4 2.4 0 0 1 5 1.8 2.4 2.4 0 0 1 10 2.6C10 4 9 5.6 5 8.6Z' fill='#f06292' fill-opacity='.6'/></svg>",
  stars:
    "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><path d='M5 .8 6.2 3.8 9.4 4 6.9 6 7.8 9.2 5 7.4 2.2 9.2 3.1 6 .6 4 3.8 3.8Z' fill='#ffd54f'/></svg>",
  daisy:
    "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><g fill='#fff'><circle cx='5' cy='2.9' r='1.4'/><circle cx='7.1' cy='4.4' r='1.4'/><circle cx='6.3' cy='6.9' r='1.4'/><circle cx='3.7' cy='6.9' r='1.4'/><circle cx='2.9' cy='4.4' r='1.4'/></g><circle cx='5' cy='5' r='1.1' fill='#ffc83d'/></svg>",
  cherry:
    "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><path d='M3 5.4Q4.8 1.4 8.4 1.6M7 5.6Q7.6 3.2 8.4 1.6' stroke='#558b2f' stroke-width='.6' fill='none'/><circle cx='3' cy='7.2' r='2' fill='#d62839'/><circle cx='7' cy='7.4' r='2' fill='#d62839'/></svg>",
  sparkle:
    "<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 10 10'><path d='M5 0Q5.6 4.4 10 5Q5.6 5.6 5 10Q4.4 5.6 0 5Q4.4 4.4 5 0Z' fill='#fff' fill-opacity='.9' transform='scale(.55) translate(4 4)'/></svg>",
};
const TILE_BASE = {
  hearts: ['#ffd9e2', 5],
  stars: ['#243063', 5],
  daisy: ['#cbe8bd', 6],
  cherry: ['#fff1e0', 6],
  sparkle: ['#cbb8ff', 6],
};

async function paintBorder(ctx, style, W, H, u) {
  const fill = (col) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, W, H);
  };
  if (TILES[style]) {
    const [base, tile] = TILE_BASE[style];
    fill(base);
    const p = ctx.createPattern(await svgImg(TILES[style]), 'repeat');
    p.setTransform(new DOMMatrix().scale((tile * u) / 100));
    ctx.fillStyle = p;
    ctx.fillRect(0, 0, W, H);
  } else if (style === 'film') {
    fill('#222');
    ctx.fillStyle = '#f5e6c8';
    for (const x of [0.85 * u, W - 2.65 * u])
      for (let y = 2 * u; y < H - 3.2 * u; y += 2.4 * u)
        ctx.fillRect(x, y, 1.8 * u, 1.2 * u);
  } else if (style === 'dots') {
    fill('#a8dccd');
    ctx.fillStyle = '#fff';
    const t = 4 * u;
    for (let y = t / 2; y < H + t; y += t)
      for (let x = t / 2; x < W + t; x += t) {
        ctx.beginPath();
        ctx.arc(x, y, t * 0.21, 0, 7);
        ctx.fill();
      }
  } else if (style === 'vintage') {
    fill('#dcc096');
    ctx.fillStyle = 'rgba(110,75,40,.3)';
    const t = 2.5 * u;
    for (let y = t / 2; y < H + t; y += t)
      for (let x = t / 2; x < W + t; x += t) {
        ctx.beginPath();
        ctx.arc(x, y, t * 0.1, 0, 7);
        ctx.fill();
      }
  } else if (style === 'gingham') {
    fill('#fff');
    ctx.fillStyle = 'rgba(214,69,80,.45)';
    for (let y = 0; y < H; y += 4 * u) ctx.fillRect(0, y, W, 2 * u);
    for (let x = 0; x < W; x += 4 * u) ctx.fillRect(x, 0, 2 * u, H);
  } else if (style === 'checker') {
    fill('#fff');
    ctx.fillStyle = '#161616';
    const t = 2 * u;
    for (let r = 0; r * t < H; r++)
      for (let c = 0; c * t < W; c++)
        if ((r + c) % 2 === 0) ctx.fillRect(c * t, r * t, t, t);
  } else if (style === 'retro') {
    const cols = ['#e76f51', '#f4a261', '#e9c46a', '#2a9d8f'];
    for (let y = 0, i = 0; y < H; y += 1.5 * u, i++) {
      ctx.fillStyle = cols[i % 4];
      ctx.fillRect(0, y, W, 1.5 * u + 1);
    }
  } else if (style === 'dreamy' || style === 'sunset') {
    const g =
      style === 'dreamy'
        ? ctx.createLinearGradient(0, 0, W, H)
        : ctx.createLinearGradient(0, 0, 0, H);
    const stops =
      style === 'dreamy'
        ? ['#ffd1e8', '#d7c4ff', '#bfe6ff']
        : ['#ffc08a', '#ff7eb3', '#8e7cc3'];
    stops.forEach((col, i) => g.addColorStop(i / 2, col));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else fill('#fbf7ee'); // classic
}

function parseFocus(f) {
  const m = (f || '').match(/(\d+)%\s+(\d+)%/);
  return m ? [m[1] / 100, m[2] / 100] : [0.5, 0.5];
}
function drawCover(ctx, img, x, y, w, h, fx, fy) {
  const ar = w / h,
    ir = img.width / img.height;
  let sw = img.width,
    sh = img.height;
  if (ir > ar) sw = img.height * ar;
  else sh = img.width / ar;
  ctx.drawImage(
    img,
    (img.width - sw) * fx,
    (img.height - sh) * fy,
    sw,
    sh,
    x,
    y,
    w,
    h,
  );
}

async function buildStripCanvas() {
  const g = GEO[state.layout],
    bd = state.border,
    lay = LAYOUTS.find((l) => l.id === state.layout);
  const W = bd ? g.bw : g.nw,
    H = bd ? g.bh : g.nh,
    u = Math.min(1600 / W, 2400 / H); // high resolution
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * u);
  cv.height = Math.round(H * u);
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  if (bd) await paintBorder(ctx, state.borderStyle, cv.width, cv.height, u);
  const pl = bd ? g.pl : 0,
    pr = bd ? g.pr : 0,
    pt = bd ? g.pt : 0,
    pb = bd ? g.pb : 0;
  const x0 = pl * u,
    y0 = pt * u,
    cw = ((W - pl - pr) * u) / g.cols,
    ch = ((H - pt - pb) * u) / g.rows;
  for (let k = 0; k < lay.cells; k++) {
    const x = x0 + (k % g.cols) * cw,
      y = y0 + Math.floor(k / g.cols) * ch;
    ctx.fillStyle = '#fff';
    ctx.fillRect(x, y, cw, ch);
    let src = null,
      focus = [0.5, 0.5];
    const i = lay.pick.indexOf(k);
    if (i >= 0) {
      src = poseSrc(state.poses[i]);
      focus = parseFocus(FOCUS[state.poses[i]]);
    } else {
      const j = lay.pick.findIndex((p) => p + 1 === k);
      if (j >= 0) src = state.shots[j];
    }
    if (src) {
      try {
        drawCover(ctx, await loadImg(src), x, y, cw, ch, focus[0], focus[1]);
      } catch (e) {
        ctx.fillStyle = '#e6d8bd';
        ctx.fillRect(x, y, cw, ch);
      }
    }
    ctx.strokeStyle = 'rgba(0,0,0,.3)';
    ctx.lineWidth = Math.max(1, 0.4 * u);
    ctx.strokeRect(x, y, cw, ch);
  }
  return cv;
}

$('#dl-btn').addEventListener('click', async () => {
  const btn = $('#dl-btn');
  sfx('tick');
  btn.disabled = true;
  try {
    const cv = await buildStripCanvas();
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    if (!blob) throw new Error('no image');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'photobooth-strip.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Saved! Check your downloads.');
  } catch (e) {
    toast(
      "Couldn't save the picture. Open the site using HTTPS or localhost and try again.",
    );
  }
  btn.disabled = false;
});
