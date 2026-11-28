// Stick3D — kit for S03 "3D Stick Explainer": 2D stick characters (billboards) in a 3D toon world.
// Auto-injected by render.mjs (with Three.js r160 as global THREE) when a scene mentions Stick3D.
// Everything is deterministic: drive it only with the time t passed to renderFrame.
//
//   const S = Stick3D.stage({ width: 1080, height: 1920, sky: 'day', sun: [8, 14, 6] });
//   S.add(Stick3D.props.ground({ type: 'grass', size: 80 }));
//   const budi = S.addCharacter(Stick3D.character({ body: '#2E6FD8', hat: 'hardhat' }), [0, 0, 0]);
//   window.renderFrame = (t) => {
//     S.cam(t, [[0, { pos: [0, 1.6, 8], look: [0, 1, 0] }], [4, { pos: [2, 1.2, 4], look: [0, 1.1, 0] }]]);
//     budi.set({ expr: 'smile', blink: Anim.blink(t), talk: Anim.talk(t, [[1, 3]]) });
//     const ctx = S.render(t, { grade: 'day' });          // 2D context of #c — draw captions after this
//     Stick3D.caption(ctx, { kicker: 'Di Jogja:', text: 'Tol numpang di tanah Sultan', highlight: 'tanah Sultan' });
//   };
(function (g) {
  if (!g.THREE) return;
  const T = g.THREE;
  const INK = '#15110F';

  // ---------- palette (S03) ----------
  const C = {
    ink: INK, skin: '#F4DCC0', skinShade: '#E2C3A2',
    skyTop: '#2F7FE0', skyBottom: '#BFE3FA', grass: '#5DBB3A', grassDark: '#3F9A2A', dirt: '#C9A25E', dirtDark: '#B08848',
    asphalt: '#55585E', lane: '#F2F2EE', wall: '#F3F0E6', wallShade: '#D9D4C6', roof: '#F06A1F', roofDark: '#C9501A',
    wood: '#B5793F', woodDark: '#8C5A2B', green: '#1F8A4C', yellow: '#F2C230', blue: '#2E6FD8', concrete: '#B9BCC2', coin: '#F0A830',
  };

  // ---------- helpers ----------
  const col = (c) => new T.Color(c);
  let gradientMap = null;
  function toonGradient() {
    if (gradientMap) return gradientMap;
    const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
    gradientMap = new T.DataTexture(data, 3, 1, T.RGBAFormat);
    gradientMap.minFilter = gradientMap.magFilter = T.NearestFilter; gradientMap.needsUpdate = true;
    return gradientMap;
  }
  const toon = (color, opts = {}) => new T.MeshToonMaterial({ color: col(color), gradientMap: toonGradient(), ...opts });
  function mesh(geo, color, opts = {}) {
    const m = new T.Mesh(geo, color instanceof T.Material ? color : toon(color, opts.mat));
    m.castShadow = opts.cast !== false; m.receiveShadow = opts.receive !== false;
    return m;
  }
  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    if (repeat) { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(repeat[0], repeat[1]); }
    return tx;
  }
  const at = (obj, p = [0, 0, 0], ry = 0, s = 1) => { obj.position.set(p[0], p[1], p[2]); obj.rotation.y = ry; if (s !== 1) obj.scale.setScalar(s); return obj; };
  const group = (...kids) => { const gr = new T.Group(); kids.forEach((k) => k && gr.add(k)); return gr; };
  const rand = (s) => { const x = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

  // ---------- props (units ≈ meters; character ≈ 1.7) ----------
  const props = {
    ground({ type = 'grass', size = 80, color } = {}) {
      const tex = {
        grass: () => canvasTex(256, 256, (x, w, h) => {
          x.fillStyle = color || C.grass; x.fillRect(0, 0, w, h);
          for (let i = 0; i < 900; i++) { x.strokeStyle = rand(i) > 0.5 ? C.grassDark : '#7ED04E'; x.lineWidth = 2;
            const px = rand(i * 3) * w, py = rand(i * 7) * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 1, py - 7); x.stroke(); }
        }, [size / 4, size / 4]),
        dirt: () => canvasTex(256, 256, (x, w, h) => {
          x.fillStyle = color || C.dirt; x.fillRect(0, 0, w, h);
          for (let i = 0; i < 500; i++) { x.fillStyle = rand(i) > 0.5 ? C.dirtDark : '#D8B677'; x.globalAlpha = 0.5; x.fillRect(rand(i * 3) * w, rand(i * 5) * h, 3, 2); }
        }, [size / 6, size / 6]),
        tile: () => canvasTex(256, 256, (x, w, h) => {
          for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#C0623A' : '#F0E6D6'; x.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); }
        }, [size / 2, size / 2]),
        plain: () => null,
      }[type]();
      const m = mesh(new T.PlaneGeometry(size, size), toon(type === 'plain' ? (color || C.grass) : '#ffffff', { map: tex || undefined }), { cast: false });
      m.rotation.x = -Math.PI / 2; m.userData.noOutline = true; return m;
    },
    road({ length = 60, width = 7, lanes = 2, color = C.asphalt } = {}) {
      const tex = canvasTex(256, 512, (x, w, h) => {
        x.fillStyle = color; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 1200; i++) { x.fillStyle = rand(i) > 0.5 ? '#4A4D52' : '#62656B'; x.fillRect(rand(i * 3) * w, rand(i * 5) * h, 2, 2); }
        x.fillStyle = C.lane;
        for (let l = 1; l < lanes; l++) for (let y = 0; y < h; y += 128) x.fillRect((w * l) / lanes - 4, y, 8, 64);
        x.fillRect(6, 0, 6, h); x.fillRect(w - 12, 0, 6, h);
      }, [1, length / 12]);
      const m = mesh(new T.BoxGeometry(width, 0.06, length), toon('#ffffff', { map: tex }), { cast: false });
      m.position.y = 0.03; return m;
    },
    box({ size = [1, 1, 1], color = C.wall, at: p } = {}) { const m = mesh(new T.BoxGeometry(...size), color); m.position.y = size[1] / 2; return p ? at(group(m), p) : m; },
    cylinder({ r = 0.5, h = 1, color = C.concrete, seg = 16 } = {}) { const m = mesh(new T.CylinderGeometry(r, r, h, seg), color); m.position.y = h / 2; return m; },
    house({ w = 6, d = 5, h = 3, wall = C.wall, roof = C.roof, door = C.wood, windows = true } = {}) {
      const gr = group();
      const body = mesh(new T.BoxGeometry(w, h, d), wall); body.position.y = h / 2; gr.add(body);
      const rh = h * 0.55;
      const roofGeo = new T.CylinderGeometry(0.01, Math.max(w, d) * 0.78, rh, 4, 1); roofGeo.rotateY(Math.PI / 4);
      const r = mesh(roofGeo, roof); r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); r.position.y = h + rh / 2; gr.add(r);
      const dr = mesh(new T.BoxGeometry(w * 0.16, h * 0.62, 0.08), door); dr.position.set(-w * 0.15, h * 0.31, d / 2 + 0.04); gr.add(dr);
      if (windows) for (const sx of [0.22, 0.38]) { const wi = mesh(new T.BoxGeometry(w * 0.12, h * 0.25, 0.06), '#5FA8E8'); wi.position.set(w * sx, h * 0.55, d / 2 + 0.03); gr.add(wi); }
      return gr;
    },
    building({ w = 8, d = 6, floors = 4, wall = '#E9E2D2', accent = C.blue } = {}) {
      const gr = group(); const fh = 3;
      const body = mesh(new T.BoxGeometry(w, floors * fh, d), wall); body.position.y = (floors * fh) / 2; gr.add(body);
      for (let f = 0; f < floors; f++) for (let i = 0; i < 4; i++) {
        const wi = mesh(new T.BoxGeometry(w * 0.15, fh * 0.45, 0.06), accent); wi.position.set(-w * 0.36 + i * w * 0.24, f * fh + fh * 0.55, d / 2 + 0.03); gr.add(wi);
      }
      const top = mesh(new T.BoxGeometry(w + 0.3, 0.3, d + 0.3), '#CFC6B4'); top.position.y = floors * fh + 0.15; gr.add(top);
      return gr;
    },
    wall({ length = 12, h = 2.2, t = 0.3, color = C.wall, trim = C.green } = {}) {
      const gr = group(); const m = mesh(new T.BoxGeometry(length, h, t), color); m.position.y = h / 2; gr.add(m);
      if (trim) { const tr = mesh(new T.BoxGeometry(length + 0.05, 0.18, t + 0.06), trim); tr.position.y = h * 0.22; gr.add(tr); const cap = mesh(new T.BoxGeometry(length + 0.1, 0.12, t + 0.1), color); cap.position.y = h + 0.06; gr.add(cap); }
      return gr;
    },
    gate({ w = 6, h = 4.5, wall = C.wall, roof = C.green, trim = C.yellow, door = C.green } = {}) {
      const gr = group();
      const body = mesh(new T.BoxGeometry(w, h, 1.6), wall); body.position.y = h / 2; gr.add(body);
      const dr = mesh(new T.BoxGeometry(w * 0.45, h * 0.62, 0.1), door); dr.position.set(0, h * 0.31, 0.82); gr.add(dr);
      const ins = mesh(new T.BoxGeometry(w * 0.47, h * 0.64, 0.06), trim); ins.position.set(0, h * 0.32, 0.79); gr.add(ins);
      let y = h, rw = w * 1.25;
      for (let i = 0; i < 3; i++) {
        const tier = new T.CylinderGeometry(rw * 0.42, rw * 0.72, 0.9, 4, 1); tier.rotateY(Math.PI / 4);
        const tm = mesh(tier, roof); tm.scale.z = 0.55; tm.position.y = y + 0.45; gr.add(tm);
        const band = mesh(new T.BoxGeometry(rw * 0.62, 0.18, rw * 0.36), trim); band.position.y = y + 0.05; gr.add(band);
        y += 1.0; rw *= 0.68;
      }
      const tip = mesh(new T.ConeGeometry(0.18, 0.7, 8), trim); tip.position.y = y + 0.3; gr.add(tip);
      return gr;
    },
    tree({ h = 4, r = 1.6, leaf = '#3FA548', trunk = C.woodDark, seed = 1 } = {}) {
      const gr = group();
      const tr = mesh(new T.CylinderGeometry(0.16, 0.24, h * 0.6, 8), trunk); tr.position.y = h * 0.3; gr.add(tr);
      for (let i = 0; i < 3; i++) {
        const s = r * (0.75 + rand(seed + i) * 0.35);
        const b = mesh(new T.IcosahedronGeometry(s, 1), leaf, { mat: { flatShading: true } });
        b.position.set((rand(seed * 3 + i) - 0.5) * r, h * 0.62 + i * r * 0.35, (rand(seed * 5 + i) - 0.5) * r * 0.6); b.scale.y = 0.75; gr.add(b);
      }
      return gr;
    },
    palm({ h = 6, seed = 1 } = {}) {
      const gr = group(); const tr = mesh(new T.CylinderGeometry(0.12, 0.2, h, 8), '#9C7A4E'); tr.position.y = h / 2; gr.add(tr);
      for (let i = 0; i < 7; i++) {
        const leaf = mesh(new T.BoxGeometry(2.4, 0.05, 0.5), '#3E9A3A'); leaf.position.set(0, h, 0);
        leaf.rotation.set(0.35 + rand(seed + i) * 0.3, (i / 7) * Math.PI * 2, -0.45); leaf.geometry.translate(1.1, 0, 0); gr.add(leaf);
      }
      return gr;
    },
    sign({ text = 'TEKS', sub = '', w = 3.2, h = 1.4, board = '#F4EFE3', ink = '#1E1E1E', post = '#4A4A4A', postH = 2 } = {}) {
      const gr = group();
      const tex = canvasTex(1024, Math.round(1024 * h / w), (x, W, H) => {
        x.fillStyle = board; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = W * 0.012; x.strokeRect(W * 0.02, H * 0.04, W * 0.96, H * 0.92);
        x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = `900 ${Math.round(H * (sub ? 0.38 : 0.5))}px "Segoe UI", Arial, sans-serif`; x.fillText(text, W / 2, sub ? H * 0.4 : H * 0.52);
        if (sub) { x.font = `700 ${Math.round(H * 0.2)}px "Segoe UI", Arial, sans-serif`; x.fillText(sub, W / 2, H * 0.74); }
      });
      const face = mesh(new T.BoxGeometry(w, h, 0.08), toon('#ffffff', { map: tex })); face.position.y = postH + h / 2;
      // only the front face shows the texture
      face.material = [toon(board), toon(board), toon(board), toon(board), toon('#ffffff', { map: tex }), toon(board)];
      gr.add(face);
      if (postH > 0) for (const sx of [-w * 0.38, w * 0.38]) { const p = mesh(new T.CylinderGeometry(0.06, 0.06, postH + h * 0.5, 8), post); p.position.set(sx, (postH + h * 0.5) / 2, -0.06); gr.add(p); }
      return gr;
    },
    flag({ h = 5, colors = [C.green, C.yellow, C.green] } = {}) {
      const gr = group(); const p = mesh(new T.CylinderGeometry(0.05, 0.05, h, 8), '#5A5A5A'); p.position.y = h / 2; gr.add(p);
      colors.forEach((c, i) => { const b = mesh(new T.BoxGeometry(1.5, 0.3, 0.03), c); b.position.set(0.78, h - 0.2 - i * 0.3, 0); gr.add(b); });
      return gr;
    },
    fence({ length = 8, h = 1, color = C.wood } = {}) {
      const gr = group(); const n = Math.round(length / 0.6);
      for (let i = 0; i <= n; i++) { const p = mesh(new T.BoxGeometry(0.1, h, 0.1), color); p.position.set(-length / 2 + i * (length / n), h / 2, 0); gr.add(p); }
      for (const y of [h * 0.35, h * 0.8]) { const r = mesh(new T.BoxGeometry(length, 0.08, 0.06), color); r.position.y = y; gr.add(r); }
      return gr;
    },
    bench({ w = 2, color = C.wood } = {}) {
      const gr = group(); const top = mesh(new T.BoxGeometry(w, 0.08, 0.45), color); top.position.y = 0.45; gr.add(top);
      for (const sx of [-w * 0.42, w * 0.42]) { const l = mesh(new T.BoxGeometry(0.08, 0.45, 0.4), C.woodDark); l.position.set(sx, 0.225, 0); gr.add(l); }
      return gr;
    },
    desk({ w = 1.6, d = 0.8, color = '#C8763A' } = {}) {
      const gr = group(); const top = mesh(new T.BoxGeometry(w, 0.08, d), color); top.position.y = 0.78; gr.add(top);
      const body = mesh(new T.BoxGeometry(w * 0.95, 0.74, d * 0.9), '#B5652E'); body.position.y = 0.37; gr.add(body);
      return gr;
    },
    coinStack({ n = 8, r = 0.3, color = C.coin } = {}) {
      const gr = group();
      for (let i = 0; i < n; i++) { const c = mesh(new T.CylinderGeometry(r, r, 0.08, 20), color); c.position.set((rand(i) - 0.5) * 0.04, 0.04 + i * 0.085, (rand(i + 9) - 0.5) * 0.04); gr.add(c); }
      return gr;
    },
    car({ color = '#D8463A', w = 1.8, l = 4 } = {}) {
      const gr = group();
      const body = mesh(new T.BoxGeometry(w, 0.7, l), color); body.position.y = 0.65; gr.add(body);
      const cab = mesh(new T.BoxGeometry(w * 0.85, 0.6, l * 0.5), color); cab.position.set(0, 1.25, -l * 0.05); gr.add(cab);
      const glass = mesh(new T.BoxGeometry(w * 0.87, 0.42, l * 0.46), '#8CC7F0'); glass.position.set(0, 1.27, -l * 0.05); gr.add(glass);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const wh = mesh(new T.CylinderGeometry(0.34, 0.34, 0.25, 16), '#222'); wh.rotation.z = Math.PI / 2; wh.position.set(sx * w * 0.5, 0.34, sz * l * 0.32); gr.add(wh); }
      return gr;
    },
    riceField({ w = 30, d = 30, plots = 6 } = {}) {
      const tex = canvasTex(512, 512, (x, W, H) => {
        x.fillStyle = '#4FB82E'; x.fillRect(0, 0, W, H);
        for (let i = 0; i < W; i += 6) { x.fillStyle = i % 12 ? '#62C93C' : '#45A628'; x.fillRect(i, 0, 3, H); }
        x.fillStyle = '#C98A3A'; const s = W / plots;
        for (let i = 0; i <= plots; i++) { x.fillRect(i * s - 3, 0, 6, H); x.fillRect(0, i * s - 3, W, 6); }
      });
      const m = mesh(new T.PlaneGeometry(w, d), toon('#ffffff', { map: tex }), { cast: false }); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.userData.noOutline = true;
      return m;
    },
    cloud({ s = 1, seed = 1 } = {}) {
      const gr = group();
      const cm = new T.MeshToonMaterial({ color: col('#FFFFFF'), emissive: col('#C9D6E6'), emissiveIntensity: 0.75, gradientMap: toonGradient(), fog: false });
      for (let i = 0; i < 5; i++) { const b = mesh(new T.SphereGeometry(1 + rand(seed + i) * 0.6, 24, 16), cm, { cast: false, receive: false });
        b.position.set((i - 2) * 1.1, rand(seed * 2 + i) * 0.5, rand(seed * 3 + i) * 0.4); b.scale.y = 0.7; gr.add(b); }
      gr.scale.setScalar(s); gr.userData.noOutline = true; gr.traverse((o) => (o.userData.noOutline = true));
      return gr;
    },
  };

  // ---------- characters (2D drawn, billboarded) ----------
  const HATS = ['none', 'hardhat', 'hijab', 'cap', 'peci', 'cowboy', 'bowler', 'hair'];
  /** Draw a stick character onto a 2D context (canvas 512x1024 space). spec = identity, st = pose/expression. */
  function drawStick(x, spec, st) {
    const W = 512, H = 1024, lw = 13, ink = INK;
    const headR = 118, cx = W / 2, headY = 250;
    const bodyH = spec.bodyH || 330, bodyW = spec.bodyW || 210, bodyTop = headY + headR - 40, bodyBot = bodyTop + bodyH;
    const legTop = bodyBot - 20, footY = H - 40;
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = ink;
    // legs (stick) with walk swing
    const sw = st.walk ? Math.sin(st.walk * Math.PI * 2) * 34 : 0;
    x.lineWidth = lw;
    for (const [s, k] of [[-1, 1], [1, -1]]) {
      const hip = cx + s * bodyW * 0.18, foot = hip + k * sw;
      x.beginPath(); x.moveTo(hip, legTop); x.lineTo(foot, footY - 14); x.stroke();
      x.fillStyle = ink; x.beginPath(); x.ellipse(foot + s * 8, footY - 6, 26, 13, 0, 0, Math.PI * 2); x.fill();
    }
    // arms
    const arm = (side, pose) => {
      const sx = cx + side * bodyW * 0.42, sy = bodyTop + bodyH * 0.3;
      let ex, ey;
      if (pose === 'wave') { ex = sx + side * 80; ey = sy - 170 + Math.sin((st.t || 0) * 12) * 25; }
      else if (pose === 'point') { ex = sx + side * 150; ey = sy - 40; }
      else if (pose === 'hips') { ex = sx + side * 40; ey = sy + 110; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + side * 70, sy + 60); x.lineTo(ex, ey); x.lineWidth = lw; x.stroke(); return; }
      else if (pose === 'hold') { ex = cx + side * 40; ey = sy + 70; }
      else { ex = sx + side * 34 + (st.walk ? -side * sw * 0.5 : 0); ey = sy + 175; }
      x.lineWidth = lw; x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, ey); x.stroke();
      x.fillStyle = ink; x.beginPath(); x.arc(ex, ey, 17, 0, Math.PI * 2); x.fill();
    };
    // body (egg / bean) = outfit
    x.lineWidth = lw; x.fillStyle = spec.body;
    x.beginPath(); x.ellipse(cx, bodyTop + bodyH / 2, bodyW / 2, bodyH / 2, 0, 0, Math.PI * 2); x.fill();
    if (spec.bodyShade !== false) { // soft one-tone shade on the right
      x.save(); x.clip(); x.fillStyle = 'rgba(0,0,0,0.13)'; x.beginPath(); x.ellipse(cx + bodyW * 0.32, bodyTop + bodyH / 2 + 20, bodyW * 0.35, bodyH * 0.55, 0, 0, Math.PI * 2); x.fill(); x.restore();
      x.beginPath(); x.ellipse(cx, bodyTop + bodyH / 2, bodyW / 2, bodyH / 2, 0, 0, Math.PI * 2);
    }
    x.stroke();
    // outfit details
    const d = spec.details || [];
    x.save(); x.beginPath(); x.ellipse(cx, bodyTop + bodyH / 2, bodyW / 2 - 4, bodyH / 2 - 4, 0, 0, Math.PI * 2); x.clip();
    if (d.includes('vest')) { x.fillStyle = '#F7F3EA'; for (const y of [0.42, 0.62]) x.fillRect(cx - bodyW / 2, bodyTop + bodyH * y, bodyW, 20); }
    if (d.includes('scarf')) { x.fillStyle = spec.scarf || '#2FA84F'; x.fillRect(cx - bodyW / 2, bodyTop, bodyW, 52); }
    if (d.includes('tie')) { x.fillStyle = spec.tie || '#C93A2E'; x.beginPath(); x.moveTo(cx - 14, bodyTop + 20); x.lineTo(cx + 14, bodyTop + 20); x.lineTo(cx + 18, bodyTop + 160); x.lineTo(cx, bodyTop + 185); x.lineTo(cx - 18, bodyTop + 160); x.fill(); }
    if (d.includes('coat')) { x.fillStyle = spec.coat || '#5B3B26'; x.fillRect(cx - bodyW / 2, bodyTop, bodyW * 0.3, bodyH); x.fillRect(cx + bodyW * 0.2, bodyTop, bodyW * 0.3, bodyH); }
    x.restore();
    if (d.includes('buttons')) { x.fillStyle = ink; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx - 6, bodyTop + 90 + i * 70, 7, 0, Math.PI * 2); x.fill(); } }
    if (d.includes('stripe')) { x.lineWidth = 8; x.beginPath(); x.moveTo(cx, bodyTop + 30); x.lineTo(cx, bodyBot - 20); x.stroke(); }
    arm(-1, st.armL || spec.armL || 'down'); arm(1, st.armR || spec.armR || 'down');
    if (spec.prop === 'envelope' || st.prop === 'envelope') { x.fillStyle = '#FFFFFF'; x.lineWidth = 8; x.fillRect(cx + 20, bodyTop + 150, 70, 46); x.strokeRect(cx + 20, bodyTop + 150, 70, 46); x.beginPath(); x.moveTo(cx + 20, bodyTop + 150); x.lineTo(cx + 55, bodyTop + 175); x.lineTo(cx + 90, bodyTop + 150); x.stroke(); }
    // head
    x.lineWidth = lw;
    if (spec.hat === 'hijab') { x.fillStyle = spec.hatColor || '#E77FA0'; x.beginPath(); x.ellipse(cx, headY + 6, headR + 26, headR + 30, 0, 0, Math.PI * 2); x.fill(); x.stroke(); }
    const hg = x.createRadialGradient(cx - 30, headY - 30, 20, cx, headY, headR);
    hg.addColorStop(0, spec.skin || C.skin); hg.addColorStop(1, spec.skinShade || C.skinShade);
    x.fillStyle = hg; x.beginPath(); x.arc(cx, headY, headR, 0, Math.PI * 2); x.fill(); x.stroke();
    // face
    const ex = st.expr || 'neutral', bl = st.blink || 0, look = (st.look || 0) * 18;
    const eyeY = headY + 8, eyeDX = 40;
    x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = 9;
    for (const s of [-1, 1]) {
      const exX = cx + s * eyeDX + look;
      if (ex === 'happy' || ex === 'laugh') { x.beginPath(); x.arc(exX, eyeY + 6, 16, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
      else if (ex === 'shock') { x.fillStyle = '#fff'; x.beginPath(); x.arc(exX, eyeY, 22, 0, Math.PI * 2); x.fill(); x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(exX, eyeY, 7, 0, Math.PI * 2); x.fill(); }
      else if (ex === 'bored' || ex === 'tired') { x.beginPath(); x.moveTo(exX - 16, eyeY); x.lineTo(exX + 16, eyeY); x.stroke(); x.beginPath(); x.arc(exX, eyeY + 4, 6, 0, Math.PI); x.fill(); }
      else { const ry = 11 * (1 - bl * 0.9); x.beginPath(); x.ellipse(exX, eyeY, 9, Math.max(1.5, ry), 0, 0, Math.PI * 2); x.fill(); }
      // brows
      x.lineWidth = 7;
      if (ex === 'angry') { x.beginPath(); x.moveTo(exX - s * 22, eyeY - 34); x.lineTo(exX + s * 14, eyeY - 22); x.stroke(); }
      else if (ex === 'worried' || ex === 'sad') { x.beginPath(); x.moveTo(exX - s * 18, eyeY - 24); x.lineTo(exX + s * 16, eyeY - 34); x.stroke(); }
      else if (ex === 'shock') { x.beginPath(); x.arc(exX, eyeY - 30, 16, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
      x.lineWidth = 9;
    }
    // mouth
    const my = headY + 62 + 0, talk = st.talk || 0;
    if (ex === 'laugh' || talk > 0.05) {
      const o = ex === 'laugh' ? 1 : talk;
      x.fillStyle = '#5A1E1E'; x.beginPath(); x.ellipse(cx + look, my, 30, 8 + o * 22, 0, 0, Math.PI); x.closePath(); x.fill(); x.lineWidth = 7; x.stroke();
      if (ex === 'laugh') { x.fillStyle = '#fff'; x.fillRect(cx + look - 22, my, 44, 9); }
    } else if (ex === 'shock') { x.lineWidth = 8; x.fillStyle = '#5A1E1E'; x.beginPath(); x.ellipse(cx + look, my + 4, 14, 18, 0, 0, Math.PI * 2); x.fill(); x.stroke(); }
    else if (ex === 'sad' || ex === 'worried' || ex === 'angry') { x.lineWidth = 8; x.beginPath(); x.arc(cx + look, my + 22, 22, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); }
    else if (ex === 'neutral' || ex === 'bored' || ex === 'tired') { x.lineWidth = 8; x.beginPath(); x.moveTo(cx + look - 16, my); x.lineTo(cx + look + 16, my); x.stroke(); }
    else { x.lineWidth = 8; x.beginPath(); x.arc(cx + look, my - 14, 24, Math.PI * 0.25, Math.PI * 0.75); x.stroke(); }
    if (spec.mustache) { x.fillStyle = ink; x.beginPath(); x.ellipse(cx + look, my - 16, 34, 11, 0, 0, Math.PI * 2); x.fill(); }
    if (ex === 'worried' || ex === 'sweat') { x.fillStyle = '#7CC6F2'; x.beginPath(); x.ellipse(cx + headR * 0.75, headY - 40, 10, 16, 0, 0, Math.PI * 2); x.fill(); }
    // hats / hair
    x.lineWidth = lw; x.strokeStyle = ink;
    const hc = spec.hatColor;
    if (spec.hat === 'hardhat') {
      x.fillStyle = hc || '#F5B800'; x.beginPath(); x.arc(cx, headY - 30, headR * 0.92, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(cx, headY - 30, headR * 1.08, 16, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.lineWidth = 8; x.beginPath(); x.moveTo(cx, headY - 30 - headR * 0.9); x.lineTo(cx, headY - 34); x.stroke();
    } else if (spec.hat === 'cap') {
      x.fillStyle = hc || '#F2F2F2'; x.beginPath(); x.arc(cx, headY - 34, headR * 0.95, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(cx + headR * 0.55, headY - 34, headR * 0.6, 14, -0.08, 0, Math.PI * 2); x.fill(); x.stroke();
    } else if (spec.hat === 'peci') {
      x.fillStyle = hc || '#1A1A1A'; x.beginPath(); x.moveTo(cx - headR * 0.72, headY - headR * 0.62); x.lineTo(cx - headR * 0.6, headY - headR * 1.12); x.lineTo(cx + headR * 0.6, headY - headR * 1.12); x.lineTo(cx + headR * 0.72, headY - headR * 0.62); x.closePath(); x.fill(); x.stroke();
    } else if (spec.hat === 'cowboy') {
      x.fillStyle = hc || '#C9A877'; x.beginPath(); x.ellipse(cx, headY - headR * 0.72, headR * 1.55, 24, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(cx - headR * 0.7, headY - headR * 0.72); x.quadraticCurveTo(cx - headR * 0.75, headY - headR * 1.55, cx, headY - headR * 1.35); x.quadraticCurveTo(cx + headR * 0.75, headY - headR * 1.55, cx + headR * 0.7, headY - headR * 0.72); x.closePath(); x.fill(); x.stroke();
    } else if (spec.hat === 'bowler') {
      x.fillStyle = hc || '#1F1F1F'; x.beginPath(); x.ellipse(cx, headY - headR * 0.8, headR * 1.0, 16, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.beginPath(); x.arc(cx, headY - headR * 0.82, headR * 0.6, Math.PI, 0); x.fill(); x.stroke();
    } else if (spec.hat === 'hair') {
      x.fillStyle = hc || '#2A211C'; x.beginPath(); x.arc(cx, headY - 6, headR + 4, Math.PI * 1.02, Math.PI * 1.98); x.quadraticCurveTo(cx + headR * 0.5, headY - headR * 0.35, cx - headR * 0.2, headY - headR * 0.5); x.quadraticCurveTo(cx - headR * 0.8, headY - headR * 0.4, cx - headR - 4, headY - 6); x.fill(); x.stroke();
    } else if (spec.hat === 'hijab') {
      x.fillStyle = hc || '#E77FA0'; x.beginPath(); x.arc(cx, headY, headR + 6, Math.PI * 1.05, Math.PI * 1.95); x.quadraticCurveTo(cx, headY - headR * 0.55, cx - headR - 6, headY - 14); x.fill(); x.stroke();
    }
  }

  /** Create a billboard character. spec: {body, bodyW, bodyH, skin, hat, hatColor, details[], prop, mustache, height}. */
  function character(spec = {}) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024;
    const ctx = cv.getContext('2d');
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const h = spec.height || 1.7, w = h / 2;
    const geo = new T.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: T.DoubleSide });
    const plane = new T.Mesh(geo, mat); plane.castShadow = true; plane.receiveShadow = false;
    plane.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.5 });
    plane.layers.set(1); plane.userData.isCharacter = true;
    const root = new T.Group(); root.add(plane); root.userData.isCharacter = true;
    // soft contact shadow under the feet (grounds the billboard like the reference)
    const blob = new T.Mesh(new T.CircleGeometry(w * 0.42, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; blob.scale.y = 0.55; blob.userData.noOutline = true; root.add(blob);
    let key = '';
    const state = { expr: spec.expr || 'smile', blink: 0, talk: 0, walk: 0, look: 0, flip: false };
    const api = {
      object: root, plane, spec, state,
      set(s) { Object.assign(state, s); return api; },
      redraw(t) {
        state.t = t;
        const k = JSON.stringify([state.expr, +state.blink.toFixed(2), +state.talk.toFixed(2), +(state.walk % 1).toFixed(2), state.look, state.armL, state.armR, state.prop, state.armL === 'wave' || state.armR === 'wave' ? +t.toFixed(2) : 0]);
        if (k === key) return; key = k;
        ctx.clearRect(0, 0, 512, 1024); drawStick(ctx, spec, state); tex.needsUpdate = true;
      },
      face(camera) { // billboard: yaw only, so characters stand on the ground
        const p = new T.Vector3(); root.getWorldPosition(p);
        plane.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z) - root.rotation.y;
        plane.scale.x = state.flip ? -1 : 1;
      },
    };
    return api;
  }

  // ---------- outline + composite pass ----------
  const EDGE_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const EDGE_FS = `
    uniform sampler2D tColor; uniform sampler2D tNormal; uniform sampler2D tDepth;
    uniform vec2 res; uniform float thick; uniform vec3 ink; uniform float cn; uniform float cf;
    varying vec2 vUv;
    float lin(float d){ float z = d * 2.0 - 1.0; return (2.0 * cn * cf) / (cf + cn - z * (cf - cn)); }
    void main(){
      vec2 px = thick / res;
      vec3 n0 = texture2D(tNormal, vUv).rgb; float d0 = lin(texture2D(tDepth, vUv).x);
      float e = 0.0;
      vec2 offs[8]; offs[0]=vec2(1,0); offs[1]=vec2(-1,0); offs[2]=vec2(0,1); offs[3]=vec2(0,-1);
      offs[4]=vec2(.7,.7); offs[5]=vec2(-.7,.7); offs[6]=vec2(.7,-.7); offs[7]=vec2(-.7,-.7);
      for (int i = 0; i < 8; i++) {
        vec2 uv = vUv + offs[i] * px;
        vec3 n = texture2D(tNormal, uv).rgb; float d = lin(texture2D(tDepth, uv).x);
        e = max(e, smoothstep(0.18, 0.32, distance(n, n0)));
        e = max(e, smoothstep(0.035, 0.06, abs(d - d0) / max(min(d, d0), 0.001)));
      }
      e *= 1.0 - smoothstep(35.0, 90.0, d0);   // fade ink lines with distance (no dark smear at the horizon)
      vec4 c = texture2D(tColor, vUv);
      gl_FragColor = vec4(mix(c.rgb, ink, e * 0.95), 1.0);
      #include <colorspace_fragment>
    }`;

  function stage(opts = {}) {
    const W = opts.width || 1080, H = opts.height || 1920, rs = opts.renderScale || 1;
    const RW = Math.round(W * rs), RH = Math.round(H * rs);
    const out = document.getElementById('c'); out.width = W; out.height = H;
    const octx = out.getContext('2d');
    const glc = document.createElement('canvas'); glc.width = RW; glc.height = RH;
    const renderer = new T.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true, alpha: false });
    renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(opts.fov || 40, W / H, 0.1, 400);
    camera.layers.enableAll();
    // sky
    const skies = {
      day: [C.skyTop, C.skyBottom], golden: ['#4A3A8C', '#FFB067'], dusk: ['#2B2E6B', '#F08A5D'], night: ['#0E1530', '#2C3E6B'], overcast: ['#8FA6B8', '#DCE4E8'], studio: ['#F2E7D8', '#F2E7D8'],
    };
    const sk = Array.isArray(opts.sky) ? opts.sky : (skies[opts.sky || 'day'] || skies.day);
    scene.background = canvasTex(4, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sk[0]); gr.addColorStop(1, sk[1]); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
    if (opts.fog !== false) scene.fog = new T.Fog(col(sk[1]), opts.fogNear || 40, opts.fogFar || 160);
    // light
    const hemi = new T.HemisphereLight(col('#FFFFFF'), col(opts.groundTint || '#8C7A5A'), opts.ambient ?? 1.4); scene.add(hemi);
    const sun = new T.DirectionalLight(col(opts.sunColor || '#FFF4E0'), opts.sunIntensity ?? 2.2);
    const sp = opts.sun || [6, 18, 10]; sun.position.set(...sp); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; const ext = opts.shadowExtent || 25;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 0.5; sc.far = 120; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
    sc.layers.enableAll();   // characters live on layer 1 but must still cast shadows
    scene.add(sun); scene.add(sun.target);
    // render targets
    const rtColor = new T.WebGLRenderTarget(RW, RH, { samples: 4, type: T.HalfFloatType });
    const depthTex = new T.DepthTexture(RW, RH); depthTex.type = T.UnsignedIntType;
    const rtNormal = new T.WebGLRenderTarget(RW, RH, { depthTexture: depthTex, depthBuffer: true });
    const normalMat = new T.MeshNormalMaterial();
    const depthOnly = new T.MeshBasicMaterial({ colorWrite: false });
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      uniforms: { tColor: { value: rtColor.texture }, tNormal: { value: rtNormal.texture }, tDepth: { value: depthTex },
        res: { value: new T.Vector2(RW, RH) }, thick: { value: (opts.outline ?? 2.6) * rs }, ink: { value: col(INK) }, cn: { value: camera.near }, cf: { value: camera.far } },
      vertexShader: EDGE_VS, fragmentShader: EDGE_FS, depthTest: false, depthWrite: false,
    }));
    const quadScene = new T.Scene(); quadScene.add(quad); const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const chars = [];

    const api = {
      scene, camera, renderer, sun, hemi, width: W, height: H, chars,
      add(obj, p, ry, s) { if (p) at(obj, p, ry, s); scene.add(obj); return obj; },
      addCharacter(ch, p = [0, 0, 0], ry = 0) { at(ch.object, p, ry); scene.add(ch.object); chars.push(ch); return ch; },
      /** camera keyframes: [[t, {pos:[x,y,z], look:[x,y,z], fov}, ease?], ...] */
      cam(t, keys) {
        const k = (sel, i) => keys.map(([tt, v, e]) => [tt, sel(v)[i], e]);
        const pos = [0, 1, 2].map((i) => Anim.kf(t, k((v) => v.pos, i)));
        const look = [0, 1, 2].map((i) => Anim.kf(t, k((v) => v.look || [0, 1, 0], i)));
        camera.position.set(...pos); camera.lookAt(...look);
        if (keys[0][1].fov) { camera.fov = Anim.kf(t, keys.map(([tt, v, e]) => [tt, v.fov || 40, e])); camera.updateProjectionMatrix(); }
        if (opts.shake) camera.position.y += Math.sin(t * 9) * 0.004;
      },
      /** render 3D + ink outlines, composite with grade/vignette onto #c, return 2D ctx for captions */
      render(t, { grade = opts.grade || 'day', vignette = 0.35 } = {}) {
        // keep the sun's shadow box centered on what the camera looks at
        const tgt = new T.Vector3(); camera.getWorldDirection(tgt); tgt.multiplyScalar(12).add(camera.position); tgt.y = 0;
        sun.target.position.copy(tgt); sun.position.set(tgt.x + sp[0], sp[1], tgt.z + sp[2]);
        for (const ch of chars) { ch.redraw(t); ch.face(camera); }
        // 1) color (characters invisible but casting shadows)
        for (const ch of chars) ch.plane.material.colorWrite = false;
        renderer.setRenderTarget(rtColor); renderer.render(scene, camera);
        for (const ch of chars) ch.plane.material.colorWrite = true;
        // 2) normals + depth of the environment only
        camera.layers.set(0); const bg = scene.background, fog = scene.fog; scene.background = null; scene.fog = null;
        scene.overrideMaterial = normalMat; renderer.setClearColor(0x000000, 1);
        const hidden = []; scene.traverse((o) => { if (o.isMesh && o.userData.noOutline && o.visible) { hidden.push(o); o.visible = false; } });
        renderer.setRenderTarget(rtNormal); renderer.render(scene, camera);
        hidden.forEach((o) => (o.visible = true));
        // 3) composite with outlines to screen
        renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
        // 4) depth of environment, then characters on top (occluded correctly)
        scene.overrideMaterial = depthOnly; renderer.autoClearColor = false; renderer.render(scene, camera);
        scene.overrideMaterial = null; scene.background = null; camera.layers.set(1); renderer.autoClear = false; renderer.render(scene, camera);
        renderer.autoClear = true; renderer.autoClearColor = true; camera.layers.enableAll(); scene.background = bg; scene.fog = fog;
        // 5) grade onto the 2D output canvas
        const gp = GRADES[grade] || GRADES.day;
        octx.save(); octx.filter = gp.filter; octx.drawImage(glc, 0, 0, W, H); octx.restore();
        if (gp.tint) { octx.save(); octx.globalCompositeOperation = gp.blend || 'soft-light'; const gr = octx.createLinearGradient(0, 0, 0, H); gp.tint.forEach((c, i) => gr.addColorStop(i / (gp.tint.length - 1), c)); octx.fillStyle = gr; octx.fillRect(0, 0, W, H); octx.restore(); }
        if (vignette) { const v = octx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${vignette})`); octx.fillStyle = v; octx.fillRect(0, 0, W, H); }
        return octx;
      },
    };
    return api;
  }
  const GRADES = {
    day: { filter: 'saturate(1.12) contrast(1.04)' },
    golden: { filter: 'saturate(1.25) contrast(1.08)', tint: ['rgba(120,60,200,0.55)', 'rgba(255,150,60,0.6)', 'rgba(255,120,40,0.5)'], blend: 'soft-light' },
    dusk: { filter: 'saturate(1.2) contrast(1.1) brightness(0.92)', tint: ['rgba(60,40,140,0.6)', 'rgba(240,110,80,0.5)'], blend: 'soft-light' },
    night: { filter: 'saturate(0.9) brightness(0.75) contrast(1.1)', tint: ['rgba(20,40,120,0.6)', 'rgba(40,60,140,0.5)'], blend: 'multiply' },
    flat: { filter: 'none' },
  };

  // ---------- captions (IG-style, 9:16 safe zone: center x=540, y 260–800) ----------
  function caption(ctx, { kicker = '', text = '', highlight = '', x = 540, y = 380, size = 86, maxW = 900, color = '#FFFFFF', hi = '#FF7A1A', a = 1 } = {}) {
    if (!text || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const font = (s, w = 900) => `${w} ${s}px "Segoe UI", "Arial Black", Arial, sans-serif`;
    ctx.font = font(size);
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (ctx.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; }
    if (cur) lines.push(cur);
    let yy = y;
    if (kicker) { ctx.font = font(Math.round(size * 0.42), 700); ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 14; ctx.fillStyle = color; ctx.fillText(kicker, x, yy); yy += size * 1.0; }
    ctx.font = font(size); const hiWords = new Set(highlight.toLowerCase().split(' ').filter(Boolean));
    for (const ln of lines) {
      const parts = ln.split(' '); const total = ctx.measureText(ln).width; let px = x - total / 2;
      ctx.textAlign = 'left';
      for (let i = 0; i < parts.length; i++) {
        const wd = parts[i] + (i < parts.length - 1 ? ' ' : '');
        ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
        ctx.lineWidth = size * 0.1; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.strokeText(wd, px, yy);
        ctx.fillStyle = hiWords.has(parts[i].toLowerCase().replace(/[.,!?]/g, '')) ? hi : color; ctx.fillText(wd, px, yy);
        px += ctx.measureText(wd).width;
      }
      ctx.textAlign = 'center'; yy += size * 1.08;
    }
    ctx.restore();
  }
  /** small pill label, e.g. {label:'Fakta', text:'Tol ini sewa tanah'} */
  function pill(ctx, { label = '', text = '', x = 540, y = 300, a = 1 } = {}) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '700 36px "Segoe UI", Arial, sans-serif';
    const lw = label ? ctx.measureText(label).width + 36 : 0, tw = ctx.measureText(text).width + 40, W = lw + tw, x0 = x - W / 2;
    Anim.rrect(ctx, x0, y - 34, W, 64, 32); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
    if (label) { Anim.rrect(ctx, x0 + 6, y - 28, lw - 6, 52, 26); ctx.fillStyle = '#E8541E'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, x0 + 6 + (lw - 6) / 2, y + 12); }
    ctx.fillStyle = '#1A1A1A'; ctx.textAlign = 'left'; ctx.fillText(text, x0 + lw + 18, y + 12); ctx.restore();
  }

  g.Stick3D = { stage, props, character, drawStick, caption, pill, toon, mesh, canvasTex, palette: C, grades: GRADES, HATS };
})(typeof window !== 'undefined' ? window : globalThis);
