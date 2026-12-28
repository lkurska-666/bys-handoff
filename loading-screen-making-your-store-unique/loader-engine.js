/* BYS loading screen: one clock moves every part.
   Parts only ever change position, rotation, scale and opacity (plus stroke-dashoffset for drawn lines).
   Real product: call finish() when the build is really done, fail() when it did not finish. */
(function () {
  var STAGE = 1.8, HOLD = 9, MIN = 6, CLOSE = 0.8;
  var starts = [0, 1.8, 3.6, 5.4, 7.2, 9];
  var DONE_AT = { normal: 12, early: 0, slow: 30, wait: Infinity };
  var ease = {
    out: function (p) { return 1 - Math.pow(1 - p, 4); },
    soft: function (p) { return 1 - Math.pow(1 - p, 3); },
    io: function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
    pen: function (p) { return .3 * p + .7 * (p * p * (3 - 2 * p)); },
    sine: function (p) { return .5 - .5 * Math.cos(Math.PI * p); },
    in2: function (p) { return p * p; },
    lin: function (p) { return p; }
  };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var BASE = { x: 0, y: 0, z: 0, rx: 0, ry: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1, d: 1 };

  function create(root, cfg) {
    var intro = cfg.intro || 1.6, Vc = HOLD + intro, Vend = Vc + (cfg.close || CLOSE);
    var at = function (stage) { return stage === 7 ? Vc : starts[stage - 1]; };
    var parts = Object.keys(cfg.parts).map(function (name) {
      var def = cfg.parts[name], cur = Object.assign({}, BASE, def.init), keys = [];
      (def.keys || []).forEach(function (k) {
        keys.push({ stage: k[0], t0: at(k[0]) + k[1], dur: k[2], to: k[3], e: ease[k[4] || 'out'] });
      });
      keys.sort(function (a, b) { return a.t0 - b.t0; });
      return { name: name, init: cur, keys: keys, last: '', lastO: '', lastD: '',
        els: [].slice.call(root.querySelectorAll('[data-p="' + name + '"]')) };
    });
    function pose(part, V) {
      var v = Object.assign({}, part.init);
      for (var i = 0; i < part.keys.length; i++) {
        var k = part.keys[i];
        if (V < k.t0) continue;
        var p = k.e(k.dur ? clamp((V - k.t0) / k.dur, 0, 1) : 1);
        for (var a in k.to) v[a] = v[a] + (k.to[a] - v[a]) * p;
      }
      return v;
    }
    var stageOf = function (V) { return V >= Vc ? 7 : V >= HOLD ? 6 : Math.floor(V / STAGE + 1e-6) + 1; };
    var endOf = function (s) { return s >= 7 ? Vend : s === 6 ? Vc - 1e-4 : starts[s] - 1e-4; };
    function reducedPose(part, V) {           /* motion off: same parts, same moments, only fades */
      var s = stageOf(V), a = pose(part, s > 1 ? endOf(s - 1) : -1), b = pose(part, endOf(s));
      var p = clamp((V - at(s)) / .5, 0, 1), moved = false, k;
      for (k in b) if (k !== 'o' && Math.abs(a[k] - b[k]) > .01) moved = true;
      var out = Object.assign({}, b);
      if (a.o < .01 || (a.d < .01 && b.d > .01) || !moved) out.o = (a.d < .01 ? 0 : a.o) + (b.o - (a.d < .01 ? 0 : a.o)) * p;
      else if (p < .5) { out = Object.assign({}, a); out.o = a.o * (1 - 2 * p); }
      else out.o = b.o * (2 * p - 1);
      return out;
    }
    function write(part, v) {
      var t = 'translate3d(' + v.x.toFixed(2) + 'px,' + v.y.toFixed(2) + 'px,' + v.z.toFixed(2) + 'px)' +
        (v.rx ? ' rotateX(' + v.rx.toFixed(2) + 'deg)' : '') + (v.ry ? ' rotateY(' + v.ry.toFixed(2) + 'deg)' : '') +
        (v.r ? ' rotate(' + v.r.toFixed(2) + 'deg)' : '') +
        (v.s !== 1 || v.sx !== 1 || v.sy !== 1 ? ' scale(' + (v.s * v.sx).toFixed(4) + ',' + (v.s * v.sy).toFixed(4) + ')' : '');
      var o = clamp(v.o, 0, 1).toFixed(3), d = (1 - clamp(v.d, 0, 1)).toFixed(4);
      part.els.forEach(function (el) {
        if (t !== part.last && !el.hasAttribute('data-draw')) el.style.transform = t;
        if (o !== part.lastO) { el.style.opacity = o; }
        if (d !== part.lastD && el.hasAttribute('data-draw')) el.style.strokeDashoffset = d;
      });
      part.last = t; part.lastO = o; part.lastD = d;
    }
    var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var V = 0, T = 0, doneAt = 12, rate = 0, idleT = 0, amp = 0, shown = 0, raf = 0, prev = 0, state = 'idle', failTo = 0, calm = 1, fast = 1;
    var labels = [].slice.call(root.querySelectorAll('[data-stage]'));
    function label(n) {
      if (n === shown) return; shown = n;
      labels.forEach(function (el) {
        var on = +el.getAttribute('data-stage') === n;
        if (cfg.labels === 'list') { el.style.color = on ? '#000000' : '#979797'; }
        else if (cfg.labels === 'wheel') { on ? el.setAttribute('aria-current', 'step') : el.removeAttribute('aria-current'); }
        else {
          el.style.transition = on ? 'opacity 220ms ease 90ms' : 'opacity 110ms ease';
          el.style.opacity = on ? '1' : '0';
          el.setAttribute('aria-hidden', on ? 'false' : 'true');
        }
      });
      cfg.onStage && cfg.onStage(n);
    }
    function render() {
      var red = mq.matches, add = amp > 0 && cfg.idle ? cfg.idle(idleT, red) : null;
      var close = clamp((V - Vc) / .55, 0, 1), k = amp * (1 - ease.io(close));
      parts.forEach(function (part) {
        var v = red ? reducedPose(part, V) : pose(part, V);
        if (add && add[part.name]) for (var a in add[part.name]) if (!red || a === 'o' || a === 'd') v[a] += add[part.name][a] * k;
        write(part, v);
      });
      if (cfg.frame) cfg.frame({ calm: calm, V: V, stage: stageOf(V), red: red, k: k, idleT: idleT, HOLD: HOLD, Vc: Vc, close: close,
        end: endOf(stageOf(V)), into: V - at(stageOf(V)) });
      label(Math.min(6, stageOf(V)));
    }
    function tick(now) {
      raf = 0;
      var dt = clamp((now - prev) / 1000, 0, .1); prev = now;
      if (state === 'run') {
        T += dt;
        if (T >= doneAt) {
          if (V < Vc) {
            /* ready early: speed up gently, but never faster than all the steps in MIN seconds */
            if (!rate) { fast = V < HOLD ? Vc / MIN : 1; rate = T < .1 ? fast : 1; }
            rate += (fast - rate) * Math.min(1, dt * 5);
            V = Math.min(Vc, V + dt * rate);
          } else { V += dt; idleT += dt; if (V >= Vend) { V = Vend; state = 'done'; } }
        } else if (V < Vc - 1e-4) V = Math.min(Vc - 1e-4, V + dt);
        else { idleT += dt; amp = clamp(amp + dt / 1.2, 0, 1); }
        cfg.onTime && cfg.onTime(T);
      } else if (state === 'failing') {
        V = Math.min(failTo, V + dt * 2);                 /* let the part in the air land, then rest */
        amp = Math.max(0, amp - dt / .6);
        calm = Math.max(0, calm - dt / .6);               /* the dot wave fades out instead of freezing */
        if (V >= failTo && amp === 0 && calm === 0) state = 'failed';
      }
      render();
      if (state === 'done') cfg.onDone && cfg.onDone();
      if (state === 'run' || state === 'failing') raf = requestAnimationFrame(tick);
    }
    function go() { cancelAnimationFrame(raf); prev = performance.now(); raf = requestAnimationFrame(tick); }
    var onMq = function () { render(); };
    mq.addEventListener && mq.addEventListener('change', onMq);
    return {
      start: function (mode, stage) {
        V = T = stage > 1 ? starts[stage - 1] : 0;
        doneAt = mode in DONE_AT ? DONE_AT[mode] : 12; rate = idleT = amp = 0; calm = 1; shown = 0; state = 'run'; render(); go();
      },
      finish: function () { doneAt = T; },
      fail: function () {
        if (state === 'done' || state === 'idle') { V = starts[4] - 1e-4; idleT = amp = 0; }
        failTo = Math.min(endOf(stageOf(V)), Vc - 1e-4); if (V > failTo) V = failTo;
        state = 'failing'; go();
      },
      rest: function (v) { state = 'failed'; calm = 0; cancelAnimationFrame(raf); V = v; idleT = amp = 0; render(); },
      seek: function (v, idle) { cancelAnimationFrame(raf); state = 'failed'; calm = 1; V = v; idleT = idle || 0; amp = idle ? 1 : 0; render(); },
      redraw: render,
      destroy: function () { cancelAnimationFrame(raf); mq.removeEventListener && mq.removeEventListener('change', onMq); },
      ease: ease
    };
  }
  window.BYSLoader = { create: create, ease: ease, starts: starts };
})();

