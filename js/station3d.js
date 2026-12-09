// ===== Shared tiny 3D engine (canvas 2D, no libraries) – the space station (part 5) and the living module (part 6) =====
// Meshes are lists of flat faces. Each frame: rotate (yaw around Y, pitch around X), perspective-project, drop the
// faces that look away, sort far-to-near (painter's algorithm) and fill with simple light shading.
// Two cameras: 'orbit' (look at the model from outside: drag turns it 360° and up/down, pinch/wheel = zoom) and
// 'free' (stand inside at `pos` and look around: drag turns the head; walk with walkTo). Tap = pick a face, sprite or mark.
// Faces crossing the near plane are clipped, so walls that pass behind the camera still draw.
const S3 = (() => {
  const V = (x, y, z) => [x, y, z];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };

  // ---------- mesh builders (local frame: a = along, b = out, c = side) ----------
  // f(points, color, opts) -> face; opts: { glow, alpha, tag }
  const face = (pts, color, o = {}) => ({ pts, color, glow: o.glow || 0, alpha: o.alpha || 1, tag: o.tag, two: o.two, flat: o.flat, bias: o.bias, block: o.block });
  // make every face of a closed, roughly convex mesh wind outward (away from its centre c), so culling works
  const orient = (faces, c) => faces.map(f => { const P = f.pts, n = cross(sub(P[1], P[0]), sub(P[2], P[0]));
    const m = P.reduce((a, q) => add(a, q), [0, 0, 0]).map(v => v / P.length); if (dot(n, sub(m, c)) < 0) f.pts = [...P].reverse(); return f; });
  function box(c, s, color, o) {   // centre c, sizes s=[sx,sy,sz]
    const [x, y, z] = c, [a, b, d] = s.map(v => v / 2);
    const p = [[x - a, y - b, z - d], [x + a, y - b, z - d], [x + a, y + b, z - d], [x - a, y + b, z - d], [x - a, y - b, z + d], [x + a, y - b, z + d], [x + a, y + b, z + d], [x - a, y + b, z + d]];
    return orient([[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]].map(q => face(q.map(i => p[i]), color, o)), c);
  }
  // cylinder along an axis 0=x 1=y 2=z
  function cyl(c, r, len, axis, color, o = {}) {
    const n = o.n || 14, out = [], ring = (h) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, u = Math.cos(t) * r, v = Math.sin(t) * r;
      const p = axis === 0 ? [h, u, v] : axis === 1 ? [u, h, v] : [u, v, h]; return add(c, p); });
    const A = ring(-len / 2), B = ring(len / 2);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; out.push(face([A[i], A[j], B[j], B[i]], o.band && i % 2 ? o.band : color, { ...o, glow: o.band && i % 2 ? o.glow : 0 })); }
    if (!o.open) { out.push(face([...A].reverse(), o.cap || color, o)); out.push(face(B, o.cap || color, o)); }
    return o.open ? out.map(f => (f.two = true, f)) : orient(out, c);
  }
  function sphere(c, r, color, o = {}) {
    const la = o.la || 7, lo = o.lo || 12, top = o.half ? 0.5 : 1, out = [];
    const P = (i, j) => { const th = (1 - i / la * top) * Math.PI, ph = j / lo * Math.PI * 2; return add(c, [r * Math.sin(th) * Math.cos(ph), -r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)]); };
    for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) {
      const pts = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)].filter((p, k, arr) => k === 0 || Math.hypot(...sub(p, arr[k - 1])) > 1e-6);
      if (pts.length >= 3) out.push(face(pts, o.alt && (i + j) % 2 ? o.alt : color, o));
    }
    if (o.half) out.push(face(Array.from({ length: lo }, (_, j) => P(la, j)), o.base || color, o));
    return orient(out, o.half ? add(c, [0, r * 0.3, 0]) : c);
  }
  function cone(c, r, h, axis, color, o = {}) {   // base at c, tip at c + h along axis
    const n = o.n || 12, out = [], tip = add(c, axis === 0 ? [h, 0, 0] : axis === 1 ? [0, h, 0] : [0, 0, h]);
    const ring = Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, u = Math.cos(t) * r, v = Math.sin(t) * r; return add(c, axis === 0 ? [0, u, v] : axis === 1 ? [u, 0, v] : [u, v, 0]); });
    for (let i = 0; i < n; i++) out.push(face([ring[(i + 1) % n], ring[i], tip], color, { ...o, two: true }));
    out.push(face([...ring], color, { ...o, two: true }));
    return out;
  }
  function torus(c, R, r, color, o = {}) {   // around the x axis
    const n = o.n || 20, m = 6, out = [];
    const P = (i, j) => { const t = i / n * Math.PI * 2, s = j / m * Math.PI * 2, rr = R + r * Math.cos(s); return add(c, [r * Math.sin(s), rr * Math.cos(t), rr * Math.sin(t)]); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) out.push(face([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], o.band && j === 0 && i % 2 ? o.band : color, { ...o, two: true, glow: o.band && j === 0 && i % 2 ? 1 : 0 }));
    return out;
  }
  // put a mesh built in a local frame (a, b, c) into the world: origin + a*A + b*B + c*C
  function place(faces, origin, A, B, C) {
    return faces.map(f => ({ ...f, pts: f.pts.map(p => add(origin, add(mul(A, p[0]), add(mul(B, p[1]), mul(C, p[2]))))) }));
  }

  // ---------- the sky behind the station: a detailed Earth, the Moon and the Sun ----------
  // The Earth and the Moon are drawn per pixel once (procedural: 3D noise for continents, deserts, ice, clouds,
  // city lights on the night side, sun glint on the oceans) and cached by size; each frame only copies the images.
  const SKY = (() => {
    const perm = new Uint8Array(512); { let x = 1234567; for (let i = 0; i < 256; i++) perm[i] = i; for (let i = 255; i > 0; i--) { x = (x * 1103515245 + 12345) & 0x7fffffff; const j = x % (i + 1), t = perm[i]; perm[i] = perm[j]; perm[j] = t; } for (let i = 0; i < 256; i++) perm[i + 256] = perm[i]; }
    const hsh = (x, y, z) => perm[(perm[(perm[x & 255] + y) & 255] + z) & 255] / 255;
    const fade = (t) => t * t * (3 - 2 * t);
    function noise(x, y, z) {
      const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
      const L = (a, b, t) => a + (b - a) * t;
      return L(L(L(hsh(X, Y, Z), hsh(X + 1, Y, Z), u), L(hsh(X, Y + 1, Z), hsh(X + 1, Y + 1, Z), u), v),
               L(L(hsh(X, Y, Z + 1), hsh(X + 1, Y, Z + 1), u), L(hsh(X, Y + 1, Z + 1), hsh(X + 1, Y + 1, Z + 1), u), v), w);
    }
    const fbm = (x, y, z, o = 5) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f, z * f); n += a; a *= 0.5; f *= 2.03; } return s / n; };
    const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // equirectangular textures, built once
    let earthTex = null, moonTex = null;
    function buildEarth() {
      const TW = 720, TH = 360, rgb = new Uint8ClampedArray(TW * TH * 3), cl = new Uint8ClampedArray(TW * TH), city = new Uint8ClampedArray(TW * TH), sea = new Uint8Array(TW * TH);
      for (let j = 0; j < TH; j++) { const lat = (0.5 - (j + 0.5) / TH) * Math.PI, cy = Math.cos(lat), sy = Math.sin(lat);
        for (let i = 0; i < TW; i++) {
          const lon = ((i + 0.5) / TW - 0.5) * Math.PI * 2, x = cy * Math.sin(lon), y = sy, z = cy * Math.cos(lon), k = j * TW + i;
          const h = fbm(x * 1.7 + 3, y * 1.7, z * 1.7 - 2, 6), alat = Math.abs(lat) * 180 / Math.PI;
          let r, g, b;
          if (h < 0.535) {   // ocean: deeper away from the coast
            const d = sstep(0.38, 0.535, h); r = 8 + 22 * d; g = 40 + 70 * d; b = 95 + 70 * d; sea[k] = 1;
            if (alat > 72) { r = g = b = 235; sea[k] = 0; }
          } else {
            const m = fbm(x * 3.1 + 11, y * 3.1 + 5, z * 3.1, 4), dry = sstep(0.45, 0.62, m) * (1 - Math.abs(alat - 24) / 30 > 0 ? 1 : 0.35);
            const hi = sstep(0.62, 0.75, h);
            r = 50 + 140 * dry + 60 * hi; g = 105 + 60 * dry + 40 * hi - 20 * (1 - dry); b = 45 + 50 * dry + 50 * hi;
            if (alat > 62) { const ice = sstep(62, 70, alat); r += (240 - r) * ice; g += (244 - g) * ice; b += (250 - b) * ice; }
            city[k] = fbm(x * 9, y * 9 + 4, z * 9, 3) > 0.66 && alat < 60 ? 255 : 0;
          }
          rgb[k * 3] = r; rgb[k * 3 + 1] = g; rgb[k * 3 + 2] = b;
          const c = fbm(x * 2.6 + 30, y * 4.2, z * 2.6 + 7, 5);
          cl[k] = 255 * sstep(0.52, 0.72, c) * 0.92;
        } }
      return { TW, TH, rgb, cl, city, sea };
    }
    function buildMoon() {
      const TW = 256, TH = 128, g = new Uint8ClampedArray(TW * TH);
      const craters = Array.from({ length: 40 }, (_, i) => { const a = hsh(i, 3, 7) * Math.PI * 2, e = (hsh(i, 9, 1) - 0.5) * 2.6; return [Math.cos(e / 2) * Math.sin(a), Math.sin(e / 2), Math.cos(e / 2) * Math.cos(a), 0.04 + hsh(i, 5, 5) * 0.16]; });
      for (let j = 0; j < TH; j++) { const lat = (0.5 - (j + 0.5) / TH) * Math.PI, cy = Math.cos(lat), sy = Math.sin(lat);
        for (let i = 0; i < TW; i++) { const lon = ((i + 0.5) / TW - 0.5) * Math.PI * 2, x = cy * Math.sin(lon), y = sy, z = cy * Math.cos(lon);
          let v = 150 + 70 * (fbm(x * 2 + 1, y * 2, z * 2, 4) - 0.5) - 60 * sstep(0.5, 0.62, fbm(x * 1.3 + 8, y * 1.3, z * 1.3, 3));   // dark "seas"
          for (const [cx, cy2, cz, r] of craters) { const d = Math.hypot(x - cx, y - cy2, z - cz); if (d < r) v -= 30 * (1 - d / r); else if (d < r * 1.15) v += 25; }
          g[j * TW + i] = v; } }
      return { TW, TH, g };
    }
    const cache = {};
    // draw a lit sphere into a canvas of diameter D; light comes from L (x right, y up, z towards us)
    function sphere(kind, D) {
      const key = kind + D; if (cache[key]) return cache[key];
      if (kind === 'earth' && !earthTex) earthTex = buildEarth();
      if (kind === 'moon' && !moonTex) moonTex = buildMoon();
      const cv = document.createElement('canvas'); cv.width = cv.height = D;
      const c = cv.getContext('2d'), img = c.createImageData(D, D), px = img.data, R = D / 2;
      const L = norm(kind === 'earth' ? [-0.75, 0.45, 0.5] : [-0.45, 0.25, 0.85]), Hh = norm(add(L, [0, 0, 1])), rot = kind === 'earth' ? 1.2 : 0.3;
      for (let py = 0; py < D; py++) for (let qx = 0; qx < D; qx++) {
        const nx = (qx + 0.5 - R) / R, ny = (R - py - 0.5) / R, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2), lon = Math.atan2(nx, nz) + rot, lat = Math.asin(ny);
        const dif = nx * L[0] + ny * L[1] + nz * L[2], o = (py * D + qx) * 4, edge = Math.min(1, (1 - Math.sqrt(r2)) * R / 1.5);
        let r, g, b;
        if (kind === 'earth') {
          const T = earthTex, u = ((lon / (Math.PI * 2) + 0.5) % 1 + 1) % 1, v = 0.5 - lat / Math.PI;
          // bilinear sampling, so the texture stays smooth on a big screen
          const fx = u * T.TW - 0.5, fy = Math.max(0, Math.min(T.TH - 1.001, v * T.TH - 0.5)), x0 = Math.floor(fx), y0 = fy | 0, ax = fx - x0, ay = fy - y0;
          const i00 = y0 * T.TW + ((x0 % T.TW) + T.TW) % T.TW, i10 = y0 * T.TW + ((x0 + 1) % T.TW + T.TW) % T.TW, i01 = i00 + T.TW, i11 = i10 + T.TW;
          const bl = (A, s, c) => (A[i00 * s + c] * (1 - ax) + A[i10 * s + c] * ax) * (1 - ay) + (A[i01 * s + c] * (1 - ax) + A[i11 * s + c] * ax) * ay;
          const k = ay < 0.5 ? (ax < 0.5 ? i00 : i10) : (ax < 0.5 ? i01 : i11);
          const day = Math.max(0, Math.min(1, dif * 3 + 0.25)), lit = 0.06 + 0.94 * Math.max(0, dif) ** 0.8;
          r = bl(T.rgb, 3, 0) * lit; g = bl(T.rgb, 3, 1) * lit; b = bl(T.rgb, 3, 2) * lit;
          if (T.sea[k]) { const sp = Math.max(0, nx * Hh[0] + ny * Hh[1] + nz * Hh[2]) ** 60 * 0.9; r += 255 * sp; g += 240 * sp; b += 220 * sp; }
          if (T.city[k] && day < 0.3) { const n = (0.3 - day) / 0.3; r += 255 * n * 0.8; g += 190 * n * 0.8; b += 90 * n * 0.6; }
          const a = bl(T.cl, 1, 0) / 255, cs = 0.1 + 0.9 * Math.max(0, dif); r += (255 * cs - r) * a; g += (255 * cs - g) * a; b += (255 * cs - b) * a;
          const rim = Math.pow(1 - nz, 3) * Math.max(0.15, day); r += 90 * rim; g += 150 * rim; b += 255 * rim;   // the thin blue atmosphere at the edge
        } else {
          const T = moonTex, u = ((lon / (Math.PI * 2) + 0.5) % 1 + 1) % 1, v = 0.5 - lat / Math.PI;
          const m = T.g[Math.min(T.TH - 1, v * T.TH | 0) * T.TW + Math.min(T.TW - 1, u * T.TW | 0)], lit = 0.04 + 0.96 * Math.max(0, dif);
          r = m * lit * 1.02; g = m * lit; b = m * lit * 0.96;
        }
        px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255 * edge;
      }
      c.putImageData(img, 0, 0);
      return (cache[key] = cv);
    }
    return { sphere };
  })();

  // ---------- the viewer ----------
  function viewer(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    const st = { mode: opts.mode || 'orbit', pos: opts.pos || [0, 0, 0], yaw: opts.yaw ?? -0.6, pitch: opts.pitch ?? 0.35, dist: opts.dist ?? 26,
      faces: [], marks: [], sprites: [], spin: opts.spin ?? 0.004, idle: 0, onTap: null, drawn: [], onFrame: null, fov: opts.fov || 1.35 };
    let W = 0, H = 0, dpr = 1, alive = true, tw = null;
    const stars = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random() * 1.4 + 0.3, Math.random()]);
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; }
    const light = norm(opts.light || [-0.45, 0.8, -0.5]), amb = opts.ambient ?? 0.55;
    const near = () => (st.mode === 'free' ? 0.12 : 0.6);
    function toCam(p) {   // world -> camera space (x right, y up, z forward)
      const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const q = st.mode === 'free' ? sub(p, st.pos) : p;
      let x = q[0] * cy - q[2] * sy, z = q[0] * sy + q[2] * cy, y = q[1];
      const y2 = y * cp - z * sp; z = y * sp + z * cp; y = y2;
      if (st.mode !== 'free') z += st.dist;
      return [x, y, z];
    }
    const scr = (c) => { const f = Math.min(W, H) * st.fov / c[2]; return { x: W / 2 + c[0] * f, y: H / 2 - c[1] * f, z: c[2], cam: c }; };
    function project(p) { const c = toCam(p); return c[2] < near() ? { x: 0, y: 0, z: c[2], cam: c } : scr(c); }
    function clip(C) {   // Sutherland–Hodgman against the near plane, in camera space
      const n = near(), out = [];
      for (let i = 0; i < C.length; i++) {
        const a = C[i], b = C[(i + 1) % C.length], ia = a[2] >= n, ib = b[2] >= n;
        if (ia) out.push(a);
        if (ia !== ib) { const t = (n - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, n]); }
      }
      return out;
    }
    function background() {
      if (opts.bg === false) { ctx.fillStyle = opts.bgColor || '#0b1030'; ctx.fillRect(0, 0, W, H); return; }
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060918'); g.addColorStop(1, '#141a3a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (const [sx, sy2, r, k] of stars) {   // stars drift with the view so turning feels real
        const x = ((sx * W * 3 - st.yaw * W * 0.5) % W + W) % W, y = ((sy2 * H * 3 + st.pitch * H * 0.6) % H + H) % H;
        ctx.globalAlpha = 0.4 + 0.6 * k; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      const wrap = (a) => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI, U = Math.min(W, H);
      // the Sun – far, bright, slides around as the view turns (azimuth 2.2, a bit above)
      const sd = wrap(2.2 - st.yaw);
      if (Math.abs(sd) < 1.6) {
        const sx = W / 2 + sd * W * 0.75, sy = H * 0.22 + st.pitch * H * 0.9, sr = U * 0.05;
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 7); sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(0.12, 'rgba(255,236,170,.9)'); sg.addColorStop(0.35, 'rgba(255,200,90,.25)'); sg.addColorStop(1, 'rgba(255,170,60,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr * 7, 0, 7); ctx.fill();
        ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
      }
      // the Moon (azimuth -1.3)
      const md = wrap(-1.3 - st.yaw);
      if (Math.abs(md) < 1.6) {
        const mr = U * 0.055, mx = W / 2 + md * W * 0.75, my = H * 0.3 + st.pitch * H * 0.9, D = Math.max(16, Math.round(mr * 2 * dpr));
        ctx.drawImage(SKY.sphere('moon', D), mx - mr, my - mr, mr * 2, mr * 2);
      }
      // the Earth, huge and below the station (slides sideways as the view turns), with its glowing atmosphere
      const er = Math.max(W, H) * 0.7, ex = W * 0.5 - Math.sin(st.yaw) * W * 0.6, ey = H * 0.45 + er + st.pitch * H * 0.5;
      if (ey - er < H + 20) {
        const halo = ctx.createRadialGradient(ex, ey, er * 0.97, ex, ey, er * 1.08); halo.addColorStop(0, 'rgba(120,190,255,.55)'); halo.addColorStop(1, 'rgba(120,190,255,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(ex, ey, er * 1.08, 0, 7); ctx.fill();
        const D = Math.min(1024, Math.round(er * 2 * dpr / 64) * 64);
        if (earthImg && earthImg.width === D) ctx.drawImage(earthImg, ex - er, ey - er, er * 2, er * 2);
        else {
          const eg = ctx.createRadialGradient(ex - er * .3, ey - er * .4, er * .1, ex, ey, er); eg.addColorStop(0, '#7fd0f0'); eg.addColorStop(.7, '#1f6fb0'); eg.addColorStop(1, '#0b3a75');
          ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill();
          if (!earthBusy) { earthBusy = true; setTimeout(() => { earthImg = SKY.sphere('earth', D); earthBusy = false; }, 30); }   // draw the detailed Earth once, after the first frame
        }
      }
    }
    let earthImg = null, earthBusy = false;
    function draw(now) {
      if (!alive || !canvas.isConnected) { alive = false; return; }
      if (canvas.clientWidth !== W || canvas.clientHeight !== H) size();
      if (tw) stepTween(now);
      if (st.onFrame) st.onFrame(now, st);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      background();
      const list = [];
      for (const f of st.faces) {
        const C = clip(f.pts.map(toCam)); if (C.length < 3) continue;
        const nc = cross(sub(C[1], C[0]), sub(C[2], C[0])), ctr = C.reduce((a, q) => add(a, q), [0, 0, 0]).map(v => v / C.length);
        const facing = dot(nc, ctr) < 0;
        if (!facing && !f.two && f.alpha >= 1) continue;
        let nw = norm(cross(sub(f.pts[1], f.pts[0]), sub(f.pts[2], f.pts[0]))); if (!facing) nw = mul(nw, -1);
        list.push({ f, P: C.map(scr), z: f.bias ? ctr[2] + f.bias : ctr[2], l: amb + (1 - amb) * Math.max(0, dot(nw, light)) });
      }
      for (const sp of st.sprites) {   // emoji sprites (furniture, items) live among the faces
        const c = toCam(sp.pos); if (c[2] < near() + 0.05) continue;
        const q = scr(c), px = sp.size * Math.min(W, H) * st.fov / c[2];
        list.push({ sp, q, px, z: c[2] - (sp.front || 0) });
      }
      list.sort((a, b) => b.z - a.z);
      for (const it of list) {
        if (it.sp) {
          if (it.px < 3) continue;
          ctx.font = `${it.px.toFixed(0)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.globalAlpha = it.sp.alpha ?? 1; ctx.fillText(it.sp.e, it.q.x, it.q.y); ctx.globalAlpha = 1;
          if (it.sp.ring) { ctx.strokeStyle = 'rgba(255,200,60,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(it.q.x, it.q.y, it.px * 0.62, 0, 7); ctx.stroke(); }
          it.r = it.px * 0.55; continue;
        }
        const [r, g2, b] = hex(it.f.color), k = it.f.glow ? 1.1 : it.l;
        ctx.fillStyle = `rgba(${Math.min(255, r * k) | 0},${Math.min(255, g2 * k) | 0},${Math.min(255, b * k) | 0},${it.f.alpha})`;
        ctx.beginPath(); it.P.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.fill();
        if (!it.f.flat) { ctx.strokeStyle = 'rgba(10,14,35,.18)'; ctx.lineWidth = 0.6; ctx.stroke(); }
      }
      st.drawn = list;
      st.markScreen = st.marks.map(m => ({ m, p: project(st.center ? sub(m.pos, st.center) : m.pos) }));   // build slots
      const t = performance.now() / 400;
      for (const { m, p } of st.markScreen) {
        if (p.z < near()) continue;
        const rr = 11 + Math.sin(t + m.i) * 2;
        ctx.fillStyle = 'rgba(255,200,60,.85)'; ctx.strokeStyle = '#2d3454'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 7); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#2d3454'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x - 5, p.y); ctx.lineTo(p.x + 5, p.y); ctx.moveTo(p.x, p.y - 5); ctx.lineTo(p.x, p.y + 5); ctx.stroke();
      }
      if (st.idle > 0) st.idle--; else if (!tw) st.yaw += st.spin;
      requestAnimationFrame(draw);
    }
    // ---------- smooth camera moves (the intro fly-in, walking inside) ----------
    const lerpAng = (a, b, k) => { let d = ((b - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI; return a + d * k; };
    function tween(to, ms, done) { tw = { from: { yaw: st.yaw, pitch: st.pitch, dist: st.dist, pos: [...st.pos] }, to, ms, t0: null, done, spins: to.spins || 0 }; }
    function stepTween(now) {
      if (tw.t0 === null) tw.t0 = now;
      const k0 = Math.min(1, (now - tw.t0) / tw.ms), k = k0 < .5 ? 2 * k0 * k0 : 1 - Math.pow(-2 * k0 + 2, 2) / 2;
      const F = tw.from, T = tw.to;
      if (T.yaw != null) st.yaw = tw.spins ? F.yaw + (T.yaw + tw.spins * Math.PI * 2 - F.yaw) * k : lerpAng(F.yaw, T.yaw, k);
      if (T.pitch != null) st.pitch = F.pitch + (T.pitch - F.pitch) * k;
      if (T.dist != null) st.dist = F.dist + (T.dist - F.dist) * k;
      if (T.pos) st.pos = F.pos.map((v, i) => v + (T.pos[i] - v) * k);
      if (k0 >= 1) { const d = tw.done; tw = null; if (d) d(); }
    }
    // ---------- input: drag to turn, pinch / wheel to zoom, tap to pick ----------
    const ptrs = new Map(); let pinch0 = 0, dist0 = 0, moved = 0, last = null;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; last = [e.clientX, e.clientY];
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = st.mode === 'free' ? st.fov : st.dist; } });
    canvas.addEventListener('pointermove', (e) => {
      if (!ptrs.has(e.pointerId) || st.locked) return;
      ptrs.set(e.pointerId, [e.clientX, e.clientY]); st.idle = 240;
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch0) { if (st.mode === 'free') st.fov = Math.max(0.8, Math.min(2.4, dist0 * d / pinch0)); else st.dist = clampD(dist0 * pinch0 / d); } moved = 99; return; }
      const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      const k = st.mode === 'free' ? 0.006 : 0.01;
      st.yaw -= dx * k; st.pitch = Math.max(-1.45, Math.min(1.45, st.pitch + dy * k));
    });
    const up = (e) => {
      if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0;
      if (moved < 8 && ptrs.size === 0 && st.onTap && !st.locked) { const r = canvas.getBoundingClientRect(); st.onTap(pickAt(e.clientX - r.left, e.clientY - r.top)); }
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', (e) => { ptrs.delete(e.pointerId); pinch0 = 0; });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (st.locked) return;
      if (st.mode === 'free') st.fov = Math.max(0.8, Math.min(2.4, st.fov * (e.deltaY > 0 ? 0.9 : 1.1))); else st.dist = clampD(st.dist * (e.deltaY > 0 ? 1.1 : 0.9)); st.idle = 240; }, { passive: false });
    const clampD = (d) => Math.max(opts.minDist || 10, Math.min(opts.maxDist || 60, d));
    function inside(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { if ((P[i].y > y) !== (P[j].y > y) && x < (P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x) c = !c; } return c; }
    function pickAt(x, y) {
      if (st.markScreen) { let best = null, bd = 30; for (const { m, p } of st.markScreen) { const d = Math.hypot(p.x - x, p.y - y); if (p.z > near() && d < bd) { bd = d; best = m; } } if (best) return { mark: best }; }
      for (let i = st.drawn.length - 1; i >= 0; i--) {
        const it = st.drawn[i];
        if (it.sp) { if (it.sp.tag != null && Math.hypot(it.q.x - x, it.q.y - y) < Math.max(18, it.r)) return { sprite: it.sp.tag }; continue; }
        if (it.f.tag != null && inside(it.P, x, y)) return { tag: it.f.tag };
        if (it.f.tag == null && it.f.block && inside(it.P, x, y)) return {};
      }
      return {};
    }
    size(); requestAnimationFrame(draw);
    return Object.assign(st, { stop() { alive = false; }, setMarks(m) { st.marks = m; }, setSprites(s) { st.sprites = s; }, pickAt, project, tween,
      setFaces(f, keepCenter) {   // centre the model so it turns around its own middle (orbit); inside, the room keeps its own coordinates
        if (st.mode === 'free' || keepCenter) { st.center = null; st.faces = f; return; }
        let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        f.forEach(fc => fc.pts.forEach(p => { for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } }));
        const c = lo.map((v, k) => (v + hi[k]) / 2); st.center = c;
        st.faces = f.map(fc => ({ ...fc, pts: fc.pts.map(p => sub(p, c)) })); },
      view(yaw, pitch) { st.yaw = yaw; st.pitch = pitch; st.idle = 240; } });
  }
  return { V, add, sub, mul, cross, dot, norm, box, cyl, sphere, cone, torus, place, viewer };
})();
