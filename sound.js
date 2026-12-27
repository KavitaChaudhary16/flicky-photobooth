// ---- Sounds for Frame 7: soft beeps for 3-2-1, a tick on buttons, a camera click (Web Audio, no files) ----
let actx = null;
function audioCtx() {
  actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  return actx;
}
// unlock sound on the first touch/click so the countdown beeps are allowed to play later
document.addEventListener(
  'pointerdown',
  () => {
    try {
      const c = audioCtx();
      if (c.state === 'suspended') c.resume();
    } catch (e) {}
  },
  { passive: true },
);

function sfxTone(ctx, out, freq, t, dur, vol, type = 'sine') {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function sfx(kind, n) {
  try {
    const ctx = audioCtx();
    const go = () => {
      const t = ctx.currentTime,
        lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3000;
      lp.connect(ctx.destination);
      if (kind === 'tick') sfxTone(ctx, lp, 700, t, 0.09, 0.25, 'triangle');
      if (kind === 'beep') {
        const f = { 3: 523, 2: 587, 1: 659 }[n] || 523;
        sfxTone(ctx, lp, f, t, 0.3, 0.4);
        sfxTone(ctx, lp, f * 2, t, 0.2, 0.1);
      }
      if (kind === 'print') {
        // soft printer: a gentle whirr with little steps, and a small ding at the end
        const dur = 3.0,
          o = ctx.createOscillator(),
          g = ctx.createGain(),
          lfo = ctx.createOscillator(),
          lg = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(90, t);
        o.frequency.linearRampToValueAtTime(115, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.09, t + 0.15);
        g.gain.setValueAtTime(0.09, t + dur - 0.25);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        lfo.frequency.value = 14;
        lg.gain.value = 0.05;
        lfo.connect(lg).connect(g.gain);
        o.connect(g).connect(lp);
        o.start(t);
        lfo.start(t);
        o.stop(t + dur + 0.05);
        lfo.stop(t + dur + 0.05);
        for (let i = 0; i < 10; i++)
          sfxTone(
            ctx,
            lp,
            260 + (i % 3) * 30,
            t + 0.25 + i * 0.28,
            0.05,
            0.16,
            'triangle',
          );
        sfxTone(ctx, lp, 880, t + dur, 0.5, 0.25);
      }
      if (kind === 'shutter') {
        const len = Math.floor(ctx.sampleRate * 0.07),
          buf = ctx.createBuffer(1, len, ctx.sampleRate),
          d = buf.getChannelData(0);
        for (let i = 0; i < len; i++)
          d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = ctx.createBufferSource(),
          bp = ctx.createBiquadFilter(),
          g = ctx.createGain();
        src.buffer = buf;
        bp.type = 'bandpass';
        bp.frequency.value = 2000;
        bp.Q.value = 0.8;
        g.gain.value = 0.9;
        src.connect(bp).connect(g).connect(lp);
        src.start(t);
        sfxTone(ctx, lp, 180, t, 0.1, 0.45, 'triangle');
        sfxTone(ctx, lp, 140, t + 0.11, 0.1, 0.35, 'triangle');
      }
    };
    if (ctx.state === 'suspended')
      ctx
        .resume()
        .then(go)
        .catch(() => {});
    else go();
  } catch (e) {}
}
