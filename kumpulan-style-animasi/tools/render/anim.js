// Animation helpers, auto-injected by render.mjs as window.Anim (also loadable via <script>).
// Everything is a pure function of time t (seconds) so renders are deterministic.
(function (g) {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = {
    linear: (k) => k,
    inOut: (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
    out: (k) => 1 - Math.pow(1 - k, 3),
    in: (k) => k * k * k,
    back: (k) => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
    snap: (k) => (k < 1 ? 0 : 1),
  };
  /** eased progress of t inside [t0, t1] */
  const prog = (t, t0, t1, e = ease.inOut) => e(clamp((t - t0) / (t1 - t0)));
  /** keyframes: kf(t, [[0, 0], [1.2, 50, 'out'], [3, 10]]) — easing name applies to the segment ending at that key */
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i]; const [t0, v0] = keys[i - 1];
      if (t <= t1) return lerp(v0, v1, (ease[e] || ease.inOut)(clamp((t - t0) / (t1 - t0))));
    }
    return keys[keys.length - 1][1];
  }
  /** discrete state track: step(t, [[0,'netral'],[2.1,'kaget']]) */
  function step(t, keys) { let v = keys[0][1]; for (const [k, val] of keys) if (t >= k) v = val; return v; }
  /** deterministic pseudo-random in [0,1) */
  const rand = (seed) => { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  /** natural blinking → eyelid closure 0..1 */
  function blink(t, seed = 1, every = 3.2) {
    const n = Math.floor(t / every);
    const at = n * every + rand(n + seed * 7) * (every - 0.4);
    const d = t - at;
    return d >= 0 && d < 0.16 ? Math.sin((d / 0.16) * Math.PI) : 0;
  }
  /** idle breathing/bob in -1..1 */
  const bob = (t, speed = 1, phase = 0) => Math.sin((t * speed * 0.45 + phase) * Math.PI * 2);
  /** talking mouth openness 0..1 inside any [start,end] range */
  function talk(t, ranges, seed = 3) {
    for (const [a, b] of ranges) if (t >= a && t <= b)
      return 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + seed) * Math.sin(t * 7.3 + seed * 2));
    return 0;
  }
  /** shot list player: shots=[{start,end,draw(ctx, localT, t)}]; crossfade seconds (0 = hard cut) */
  function playScenes(ctx, t, shots, fade = 0) {
    const last = shots.length - 1;
    shots.forEach((s, i) => {
      const fin = i === 0 || !fade ? 1 : clamp((t - s.start + fade) / fade);
      const fout = i === last || !fade ? 1 : clamp((s.end + fade - t) / fade);
      const inside = t >= s.start - (i ? fade : 0) && t < s.end + (i === last ? 1e9 : fade);
      if (!inside) return;
      ctx.save(); ctx.globalAlpha = Math.min(fin, fout);
      s.draw(ctx, t - s.start, t); ctx.restore();
    });
  }
  /** camera transform: pan (x,y in px) + zoom around frame centre. Call inside save()/restore(). */
  function camera(ctx, { x = 0, y = 0, zoom = 1 } = {}) {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2 - x, -H / 2 - y);
  }
  /** rounded-rect path helper */
  function rrect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  /** fill + outline current path (style outline helper) */
  function ink(ctx, fill, line, width) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (line && width) { ctx.lineWidth = width; ctx.strokeStyle = line; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
  g.Anim = { clamp, lerp, ease, prog, kf, step, rand, blink, bob, talk, playScenes, camera, rrect, ink };
})(typeof window !== 'undefined' ? window : globalThis);
