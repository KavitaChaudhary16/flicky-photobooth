// ---- Frame 7: Have Fun Posing (camera) ----
const shootScreen = $('#screen-shoot');
const camBtn = $('#cam-btn'),
  reviewEl = $('#review'),
  msgEl = $('#cam-msg'),
  cdEl = $('#cd');
const cam = document.createElement('video');
cam.muted = true;
cam.autoplay = true;
cam.playsInline = true;
cam.setAttribute('playsinline', '');
let stream = null,
  camReady = false,
  shotIdx = 0,
  phase = 'idle',
  cdNow = 0,
  pending = null,
  timers = [];
let poseCells = [],
  photoCells = [];
state.shots = [];

function say(t) {
  $('#shoot-status').textContent = t;
}

// Left side: the chosen layout. Pose boxes show the chosen pictures; the box next to each one is where that photo is taken.
function buildShootLayout() {
  const lay = LAYOUTS.find((l) => l.id === state.layout);
  const pv = $('#pv2');
  pv.className = 'pv ' + state.layout + (state.border ? ' bd' : '');
  pv.innerHTML = '';
  poseCells = [];
  photoCells = [];
  for (let k = 0; k < lay.cells; k++) {
    const cell = document.createElement('div');
    cell.className = 'slot static';
    const i = lay.pick.indexOf(k);
    if (i >= 0) {
      cell.classList.add('filled');
      cell.appendChild(poseImg(state.poses[i], cell));
      poseCells[i] = cell;
    } else {
      const j = lay.pick.findIndex((p) => p + 1 === k);
      if (j >= 0) photoCells[j] = cell;
    }
    pv.appendChild(cell);
  }
}

function renderShoot() {
  const err = !msgEl.hidden,
    review = phase === 'review';
  $('#cd-label').hidden = err || review;
  cdEl.hidden = err || review;
  camBtn.hidden = err || review || phase === 'done';
  reviewEl.hidden = err || !review;
  camBtn.disabled = !camReady || phase !== 'idle';
  $$('span', cdEl).forEach((sp, i) =>
    sp.classList.toggle('on', phase === 'counting' && cdNow === 3 - i),
  );
  poseCells.forEach((c, i) =>
    c.classList.toggle('active', phase !== 'done' && i === shotIdx),
  );
  photoCells.forEach((c, i) =>
    c.classList.toggle('active', phase !== 'done' && i === shotIdx),
  );
}

function placeCam() {
  const c = photoCells[shotIdx];
  if (c && camReady && (phase === 'idle' || phase === 'counting')) {
    if (cam.parentNode !== c) c.appendChild(cam);
    const p = cam.play();
    if (p && p.catch) p.catch(() => {}); // moving a video pauses it, so start it again
  }
}

// Tell the person what is actually wrong with the camera
function camProblem(e) {
  const name = (e && e.name) || '';
  if (!window.isSecureContext)
    return 'The camera only works on a secure page (https:// or localhost). Open the site using HTTPS or localhost.';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Camera access is blocked. Check this site’s camera permission in your browser, choose Allow, then press Try again.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError')
    return 'No camera was found on this device.';
  if (name === 'NotReadableError' || name === 'AbortError')
    return 'Your camera is being used by another app. Close it, then press Try again.';
  return "We couldn't open your camera. Please check your browser settings, then try again.";
}

async function startCamera() {
  msgEl.hidden = true;
  camReady = false;
  renderShoot();
  say('Starting camera...');
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const err = new Error('no mediaDevices');
      err.name = 'SecurityError';
      throw err;
    }
    let st;
    try {
      st = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
    } catch (e1) {
      if (e1 && e1.name === 'OverconstrainedError')
        st = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      else throw e1;
    }
    if (!shootScreen.classList.contains('active')) {
      st.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = st;
    cam.srcObject = st;
    camReady = true;
    placeCam();
    try {
      await cam.play();
    } catch (e2) {}
    say('Camera ready. Press the camera button.');
  } catch (e) {
    $('#cam-msg-text').textContent = camProblem(e);
    msgEl.hidden = false;
  }
  renderShoot();
}

function stopShoot() {
  timers.forEach(clearTimeout);
  timers = [];
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  camReady = false;
  cam.srcObject = null;
  cam.remove();
}

function enterShoot() {
  state.shots = Array(state.photos).fill(null);
  shotIdx = 0;
  phase = 'idle';
  cdNow = 0;
  pending = null;
  shootScreen.dataset.bs = state.borderStyle;
  buildShootLayout();
  show('shoot');
  renderShoot();
  startCamera();
}

function startCountdown() {
  phase = 'counting';
  placeCam();
  let n = 3;
  const tick = () => {
    cdNow = n;
    sfx('beep', n);
    say(String(n));
    renderShoot();
    if (n === 1) timers.push(setTimeout(capture, 1000));
    else {
      n--;
      timers.push(setTimeout(tick, 1000));
    }
  };
  tick();
}

// Take the picture: crop the camera view from the centre so it has exactly the shape of the box. Saved the right way round (not mirrored).
function capture() {
  const cell = photoCells[shotIdx],
    r = cell.getBoundingClientRect(),
    ar = r.width / r.height;
  const vw = cam.videoWidth,
    vh = cam.videoHeight;
  let sw = vw,
    sh = vw / ar;
  if (vw / vh > ar) {
    sh = vh;
    sw = vh * ar;
  }
  const sx = (vw - sw) / 2,
    sy = (vh - sh) / 2,
    k = Math.min(1, 1200 / Math.max(sw, sh));
  const cv = document.createElement('canvas');
  cv.width = Math.round(sw * k);
  cv.height = Math.round(sh * k);
  cv.getContext('2d').drawImage(cam, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  pending = cv.toDataURL('image/jpeg', 0.92);
  sfx('shutter');
  const img = new Image();
  img.alt = 'Photo ' + (shotIdx + 1);
  img.src = pending;
  cell.appendChild(img);
  cell.classList.add('filled');
  cdNow = 0;
  phase = 'review';
  say('Photo taken. Retry or Looks good?');
  renderShoot();
}

camBtn.addEventListener('click', () => {
  if (camBtn.disabled || !cam.videoWidth) return; // wait until the camera picture is really showing
  sfx('tick');
  camBtn.disabled = true;
  startCountdown();
});

$('#retry').addEventListener('click', () => {
  sfx('tick');
  const cell = photoCells[shotIdx];
  $$('img', cell).forEach((i) => i.remove());
  cell.classList.remove('filled');
  pending = null;
  phase = 'idle';
  placeCam();
  renderShoot();
});

$('#good').addEventListener('click', () => {
  sfx('tick');
  state.shots[shotIdx] = pending;
  pending = null;
  if (shotIdx < state.shots.length - 1) {
    shotIdx++;
    startCountdown(); // the timer starts again by itself for the next photo
  } else {
    phase = 'done';
    renderShoot();
    say('All photos taken.');
    enterResult();
  }
});

$('#cam-retry').addEventListener('click', () => {
  sfx('tick');
  startCamera();
});

// Back: warn first if photos would be lost
const leaveModal = $('#leave-modal');
function closeLeaveModal(restoreFocus = true) {
  leaveModal.hidden = true;
  if (restoreFocus) $('#shoot-back').focus();
}
$('#shoot-back').addEventListener('click', () => {
  const taken =
    state.shots.some(Boolean) || phase === 'counting' || phase === 'review';
  if (taken) {
    leaveModal.hidden = false;
    $('#lm-stay').focus();
  } else show('poses');
});
$('#lm-stay').addEventListener('click', () => closeLeaveModal());
$('#lm-leave').addEventListener('click', () => {
  closeLeaveModal(false);
  show('poses');
});
leaveModal.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeLeaveModal();
  } else if (e.key === 'Tab') {
    const first = $('#lm-stay'),
      last = $('#lm-leave');
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});
