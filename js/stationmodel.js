// ===== Shared model of the space station that the child builds in part 5 ("בונים עיר בחלל!") =====
// Used by part 5 (build mode) and part 6 (the outside cameras and the fly-in animation). Needs station3d.js (S3).
// A saved station is { mods: [{ s: slot, t: module id, c: color }] } plus which of part 5's 6 stages are done.
// ---------- the catalog: modules, stage = the part-5 stage that opens them ----------
const MOD_COLORS = ['#e9eef7', '#ff8a3d', '#22a6b3', '#f05478', '#7c5cd6', '#ffc83c', '#3cb371'];
const MODULES = [
  { id: 'hab', name: 'מגורים', emoji: '🏠', cost: 10, stage: 0, room: true, people: 2 },
  { id: 'solar', name: 'כנף סולרית', emoji: '🔋', cost: 6, stage: 0 },
  { id: 'lab', name: 'מעבדה', emoji: '🔬', cost: 12, stage: 1, room: true, people: 1 },
  { id: 'dock', name: 'תחנת עגינה', emoji: '🚀', cost: 12, stage: 1 },
  { id: 'green', name: 'חממה', emoji: '🌱', cost: 12, stage: 2, room: true, happy: 2 },
  { id: 'dome', name: 'כיפת תצפית', emoji: '🔭', cost: 14, stage: 2, room: true, happy: 2 },
  { id: 'antenna', name: 'אנטנה', emoji: '📡', cost: 8, stage: 3 },
  { id: 'bigsolar', name: 'כנף ענקית', emoji: '☀️', cost: 10, stage: 3 },
  { id: 'cargo', name: 'מחסן משא', emoji: '📦', cost: 8, stage: 4, room: true },
  { id: 'tank', name: 'מכל', emoji: '🧪', cost: 10, stage: 5 },
  { id: 'ring', name: 'טבעת מסתובבת', emoji: '🎡', cost: 25, stage: 5, happy: 3 }
];
const modInfo = (id) => MODULES.find(m => m.id === id);
// ---------- the slots: 5 rings of 4 docking ports along the station's spine ----------
const SLOT_X = [-5, -2.5, 0, 2.5, 5];
const SLOT_DIRS = [[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const SLOTS = SLOT_X.flatMap(x => SLOT_DIRS.map(d => ({ x, d })));
const SPINE_R = 1.15;
function slotFrame(i) {   // origin + local axes (A along the spine, B outward, C sideways)
  const { x, d } = SLOTS[i], B = d, A = [1, 0, 0], C = S3.cross(A, B);
  return { o: [x + 0, d[1] * SPINE_R, d[2] * SPINE_R], A, B, C };
}

// ---------- meshes ----------
const GLOW = '#ffe58a', GLASS = '#9fe3ff';
function moduleMesh(m, tag) {
  const c = m.c || '#e9eef7', o = { tag }, B = S3.box, Y = S3.cyl, SP = S3.sphere, CO = S3.cone;
  if (m.t === 'ring') {    // a big spinning ring around the spine, held by four spokes
    const x = SLOTS[m.s].x;
    return [...S3.torus([x, 0, 0], 4.3, 0.42, c, { ...o, band: GLOW, n: 24 }),
      ...[0, 1, 2, 3].flatMap(k => { const a = k * Math.PI / 2 + Math.PI / 4, cy = Math.cos(a), sz = Math.sin(a);
        return S3.place(B([0, 2.6, 0], [0.18, 3.4, 0.18], '#9aa6c2', o), [x, 0, 0], [1, 0, 0], [0, cy, sz], [0, -sz, cy]); })];
  }
  const f = slotFrame(m.s);
  let L = [];
  switch (m.t) {
    case 'hab': L = [...Y([0, 0.35, 0], 0.45, 0.7, 1, '#9aa6c2', o), ...Y([0, 1.2, 0], 0.95, 1.1, 1, c, o), ...Y([0, 2.05, 0], 0.95, 0.6, 1, '#cfd6e4', { ...o, band: GLOW, glow: 1, open: true }), ...Y([0, 2.85, 0], 0.95, 1.0, 1, c, { ...o, cap: '#cfd6e4' })]; break;
    case 'lab': L = [...Y([0, 0.3, 0], 0.4, 0.6, 1, '#9aa6c2', o), ...B([0, 1.55, 0], [2.0, 1.9, 1.7], c, o), ...B([0, 1.55, 0.86], [1.5, 0.5, 0.04], GLOW, { ...o, glow: 1 }), ...B([0, 2.6, 0], [0.5, 0.2, 0.5], '#f05478', o)]; break;
    case 'dock': L = [...Y([0, 0.9, 0], 0.55, 1.8, 1, c, o), ...Y([0, 1.85, 0], 0.95, 0.25, 1, '#ffc83c', o), ...CO([0, 2.0, 0], 0.55, 0.5, 1, '#2d3454', o)]; break;
    case 'green': L = [...Y([0, 0.3, 0], 1.05, 0.6, 1, c, o), ...SP([0, 0.6, 0], 1.05, '#8ff0b0', { ...o, half: true, alpha: 0.55, la: 4, base: '#7a5230' }),
      ...[[-0.45, 0.3], [0.4, -0.35], [0.1, 0.45], [-0.2, -0.4]].flatMap(([a, z]) => SP([a, 0.95, z], 0.28, '#3cb371', { ...o, la: 3, lo: 6 }))]; break;
    case 'dome': L = [...Y([0, 0.5, 0], 0.35, 1, 1, '#9aa6c2', o), ...SP([0, 1.85, 0], 1.0, GLASS, { ...o, alpha: 0.5, la: 6, lo: 12 }), ...Y([0.1, 2.0, 0], 0.18, 1.1, 0, '#2d3454', o)]; break;
    case 'solar': L = [...B([0, 1.4, 0], [0.18, 2.8, 0.18], '#9aa6c2', o), ...B([0, 2.4, 0], [2.0, 2.6, 0.06], '#1f4fb0', o), ...B([0, 2.4, 0], [0.08, 2.6, 0.08], c, o)]; break;
    case 'bigsolar': L = [...B([0, 1.9, 0], [0.2, 3.8, 0.2], '#9aa6c2', o), ...B([0, 3.2, 1.25], [2.2, 3.0, 0.06], '#1f4fb0', { ...o, two: true }), ...B([0, 3.2, -1.25], [2.2, 3.0, 0.06], '#1f4fb0', o), ...B([0, 3.2, 0], [0.12, 3.0, 2.5], c, o)]; break;
    case 'antenna': L = [...Y([0, 1.2, 0], 0.12, 2.4, 1, '#9aa6c2', o), ...CO([0, 2.6, 0], 1.05, -0.5, 1, c, o), ...SP([0, 2.9, 0], 0.16, '#f05478', { ...o, la: 3, lo: 6 })]; break;
    case 'cargo': L = [[-0.55, 0.55, -0.5], [0.55, 0.55, -0.5], [-0.55, 0.55, 0.55], [0.55, 0.55, 0.55], [0, 1.6, 0]].flatMap(([a, b, z], k) => B([a, b, z], [1, 1, 1], k % 2 ? c : '#c98545', o)); break;
    case 'tank': L = [...Y([0, 0.35, 0], 0.3, 0.7, 1, '#9aa6c2', o), ...SP([0, 1.6, 0], 1.0, c, { ...o, alt: '#cfd6e4', la: 6, lo: 10 })]; break;
  }
  return S3.place(L, f.o, f.A, f.B, f.C);
}
// the station's own parts, one per finished stage (the story of the construction)
function coreMesh(done) {   // done[i] = stage i of part 5 finished
  const stageDone = (i) => !!done[i];
  const out = [], lit = stageDone(5);
  out.push(...S3.cyl([0, 0, 0], SPINE_R, 13, 0, '#e9eef7', { cap: '#9aa6c2', n: 16 }));
  SLOT_X.forEach(x => out.push(...S3.cyl([x, 0, 0], SPINE_R + 0.12, 0.5, 0, '#9aa6c2', { n: 16 })));
  if (lit) [-3.75, -1.25, 1.25, 3.75].forEach(x => out.push(...S3.cyl([x, 0, 0], SPINE_R + 0.03, 0.35, 0, '#cfd6e4', { band: GLOW, glow: 1, open: true, n: 16 })));   // all the lights are on
  if (stageDone(0)) {   // 1. time: the command capsule with a blinking beacon
    out.push(...S3.cone([-6.5, 0, 0], SPINE_R, -1.8, 0, '#ff8a3d'), ...S3.sphere([-8.4, 0, 0], 0.25, GLOW, { glow: 1, la: 3, lo: 6 }));
  }
  if (stageDone(1)) {   // 2. polygons: hexagon frames around the spine
    [-3.75, 3.75].forEach(x => { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, r = 2.0;
      out.push(...S3.place(S3.box([0, 0, 0], [0.16, 0.16, r * 1.02], '#7c5cd6'), [x, r * Math.cos(a) * 0.87, r * Math.sin(a) * 0.87], [1, 0, 0], [0, Math.cos(a), Math.sin(a)], [0, -Math.sin(a), Math.cos(a)])); } });
  }
  if (stageDone(2)) {   // 3. area: a tiled landing deck at the front
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) out.push(...S3.box([7.6 + i * 0.9, -0.1, -1.35 + j * 0.9], [0.86, 0.12, 0.86], (i + j) % 2 ? '#ffc83c' : '#e09a00'));
    out.push(...S3.cyl([6.9, 0, 0], 0.5, 0.8, 0, '#9aa6c2'));
  }
  if (stageDone(3)) {   // 4. symmetry: two mirror-image solar wings on a mast
    out.push(...S3.box([-7.2, 0, 0], [0.2, 0.2, 9.4], '#9aa6c2'));
    [-1, 1].forEach(s => out.push(...S3.box([-7.2, 0, s * 3.1], [2.4, 0.06, 2.8], '#1f4fb0', { two: true }), ...S3.box([-7.2, 0, s * 3.1], [0.06, 0.08, 2.8], '#ffc83c')));
  }
  if (stageDone(4)) [[8.0, 0.45, -0.9], [8.9, 0.45, -0.9], [8.45, 1.35, -0.9]].forEach(([x, y, z], k) => out.push(...S3.box([x, y, z], [0.85, 0.85, 0.85], k % 2 ? '#ff8a3d' : '#c98545')));   // 5. boxes
  if (stageDone(5)) [[9.2, 0.75, 0.9], [8.1, 0.65, 0.95]].forEach(([x, y, z], k) => out.push(...S3.sphere([x, y, z], 0.6 - k * 0.1, k ? '#3cb371' : '#22a6b3', { alt: '#e9eef7', la: 5, lo: 8 })));   // 6. volume
  return out;
}
function stationModelFaces(mods, done) { return [...coreMesh(done), ...mods.map((m, i) => moduleMesh(m, i)).flat()]; }
