/* Timeline of this screen. Keys are [stage, delay s, duration s, target, ease]; stages 1-6 are the steps, 7 starts when the store is ready */
function config(root) {
    /* the others move down first, then the new card fades and scales in on the free place */
    const STEP = 76, parts = {}, wait = (i) => i === 1 ? .05 : .28;
    for (let i = 1; i <= 6; i++) {
      const n = i + 1, keys = [[i, wait(i), .65, { s: 1, o: 1 }, 'out']];
      for (let s = n; s <= 6; s++) keys.push([s, 0, .65, { y: (s - i) * STEP }, 'out']);
      parts['c' + i] = { init: { s: .97, o: 0 }, keys };
      /* done: the card stays white, its text turns grey and its icon blurs into a check */
      const grey = (to) => i < 6 ? [[n, 0, .5, to, 'out']] : [];
      parts['g' + i] = { init: { o: 0 }, keys: grey({ o: 1 }) };
      parts['b' + i] = { init: { o: 1 }, keys: grey({ o: 0 }) };
      parts['i' + i] = { init: { o: 1, s: 1 }, keys: [[n, .1, .35, { o: 0, s: .8 }, 'out']] };
      parts['k' + i] = { init: { o: 0, s: .8 }, keys: [[n, .25, .45, { o: 1, s: 1 }, 'out']] };
    }
    /* ready: the last check lands and rests for a moment, the loading content leaves together, the next page arrives. Background and header never move */
    parts.out = { init: {}, keys: [[7, 1.15, .4, { o: 0, s: .97 }, 'soft']] };
    parts.wv = { init: {}, keys: [[7, 1.15, .4, { o: 0 }, 'soft']] };
    parts.nx = { init: { o: 0, s: .97 }, keys: [[7, 1.45, .75, { o: 1, s: 1 }, 'out']] };
    const next = root.querySelector('[data-next]'), header = root.querySelector('[data-hd]');
    next.onscroll = () => { header.style.transform = 'translateY(' + -next.scrollTop + 'px)'; };
    const blurs = [].slice.call(root.querySelectorAll('[data-blur]'));
    /* every new card sends one wave of small dots outwards. The dots stand still on a grid; the wave only passes through them */
    const cv = root.querySelector('[data-wave]'), g = cv.getContext('2d'), GAP = 9;
    let W, H, CX, CY, dpr, dots;
    /* the canvas fills the window; the wave starts behind the newest card. Called again on resize */
    const layout = () => {
      W = root.clientWidth; H = root.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      const list = root.querySelector('ol'), title = root.querySelector('h1');
      const mobile = W < 768, ty = title.offsetTop + title.offsetHeight / 2 + 18;
      CX = W / 2; CY = list.offsetTop + 34;
      /* the wave goes quiet behind the title so the text stays clean */
      const hw = mobile ? 165 : 250, hh = mobile ? 46 : 42;
      const quiet = (x, y) => { const dx = Math.max(0, Math.abs(x - CX) - hw) / 130, dy = Math.max(0, Math.abs(y - ty) - hh) / 60; return Math.min(1, .1 + .9 * Math.min(1, Math.hypot(dx, dy))); };
      dots = [];
      /* the grid is centred, so it does not jump when the window changes */
      for (let y = 4; y < H; y += GAP) for (let x = CX % GAP - GAP; x < W + GAP; x += GAP) {
        const h = Math.sin(Math.round((x - CX) / GAP) * 116.29 + y * 78.233) * 43758.5453;
        dots.push([x, y, 0, h - Math.floor(h), quiet(x, y)]);
      }
    };
    layout();
    const LIFE = 2.6, REACH = 800;
    const wave = (u, power) => {
      if (u <= 0 || u >= LIFE) return;
      const p = u / LIFE, R = 40 + REACH * (1 - Math.pow(1 - p, 1.4)), fade = power * Math.min(1, u / .25) * Math.pow(1 - p, .8);
      for (let i = 0; i < dots.length; i++) {
        const q = dots[i], k = R - Math.hypot(q[0] - CX, q[1] - CY);
        if (k < -16 || k > 118) continue;
        /* a dense front and a thinner line behind it */
        let v = k < 0 ? 1 + k / 16 : k < 58 ? Math.pow(1 - k / 58, 1.2) : k > 88 && k < 116 ? .42 * (1 - Math.abs(k - 102) / 14) : 0;
        v *= .55 + .45 * q[3]; if (v < .09) continue;
        const z = 1 + 2.6 * v;
        g.globalAlpha = Math.min(1, v * 1.15) * fade * q[4];
        g.fillStyle = q[3] > .72 ? '#007B60' : '#00AD94';
        g.fillRect(q[0] - z / 2, q[1] - z / 2, z, z);
      }
    };
    return { layout, parts, labels: 'wheel', intro: 1.2, close: 2.25, idle: () => ({}),
      frame: (f) => {
        next.style.visibility = +next.style.opacity > .001 ? 'visible' : 'hidden';
        if (f.stage < 7 && next.scrollTop) next.scrollTop = 0;
        blurs.forEach((el) => { const o = +el.style.opacity, b = f.red || o > .995 ? 'none' : 'blur(' + ((1 - o) * 6).toFixed(1) + 'px)'; if (el._b !== b) el.style.filter = el._b = b; });
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
        if (f.red) return;
        for (let s = 0; s < 6; s++) wave(f.V + f.idleT - s * 1.8 - .12 - wait(s + 1), f.calm);
        /* while we wait for the build, a softer wave every three seconds */
        const w = f.V + f.idleT - 9 - 2.6; if (w > 0) wave(w % 3, .55 * f.calm);
      } };
  
}
var rootEl = document.getElementById('root'), cfg = config(rootEl);
cfg.onDone = function () { if (LoadingScreen.onDone) LoadingScreen.onDone(); };   /* the next page is fully in */
var loader = window.BYSLoader.create(rootEl, cfg);
addEventListener('resize', function () { cfg.layout(); loader.redraw(); });
function show(failed) { document.getElementById('root').classList.toggle('failed', failed); }
window.LoadingScreen = {
  start: function () { show(false); loader.start('wait', 1); },    /* steps run by timer, "Finishing up" holds until finish() */
  finish: function () { loader.finish(); },                        /* the store is ready: remaining cards land at about 1 s each, then the next page */
  fail: function () { show(true); loader.fail(); },                /* the build did not finish */
  onRetry: null,                                                   /* called on "Try again"; restart your build here */
  onDone: null
};
document.getElementById('again').onclick = function () { LoadingScreen.start(); if (LoadingScreen.onRetry) LoadingScreen.onRetry(); };

/* DEMO ONLY. Delete this block and call LoadingScreen from your build. #ready=12 (default) means the loader leaves at 12 s: finish() is called 1.15 s earlier, for the last check. #ready=0 is the fastest run, #fail=6 means failed after 6 s */
(function () {
  var q = new URLSearchParams(location.hash.slice(1));
  function demo() { if (q.get('fail')) setTimeout(function () { q.delete('fail'); LoadingScreen.fail(); }, q.get('fail') * 1000); else setTimeout(LoadingScreen.finish, Math.max(0, (q.get('ready') || 12) - 1.15) * 1000); }
  /* #state=1..6, ready or failed shows one still state */
  var still = q.get('state');
  if (still) {
    if (still === 'failed') { show(true); loader.rest(9); } else loader.seek(still === 'ready' ? 11.1 : (still - 1) * 1.8 + 1.1);
    LoadingScreen.onRetry = null; document.getElementById('again').onclick = function () { LoadingScreen.onRetry = demo; LoadingScreen.start(); demo(); };
    return;
  }
  LoadingScreen.onRetry = demo; LoadingScreen.start(); demo();
})();
