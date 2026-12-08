/**
 * DS: the monogram as a built object. The D lies on the ground as a low frame;
 * the S is a standing ribbon that, at rest, hovers lifted out of it, its slot
 * in the D left empty and marked by a dashed guide. That is the 404: the piece
 * that belongs here is not where it should be. Bring the pointer over the D
 * and the S settles home, each block on its own spring; move away and it
 * lifts out again, the far end higher, so it leans. The slider is how high it
 * floats at rest.
 *
 * The pattern: a continuous field (Terrain), read as a distance from the D.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rrect, unproj, spring, stepS,
  mk, open, pointer, put, register, disposer, solid,
} = HL;

const K = 0.45; // svg units of the source mark to world units
const W = (s) => (s - 130) * K;
const DZ = 6, SZ = 5, BEVEL = 1.1;

/** A rounded bar from a to b (world points), as [ring, inner], any angle. */
function bar(ax, ay, bx, by, w, r) {
  const len = Math.hypot(bx - ax, by - ay) + w * 0.5;
  const a = Math.atan2(by - ay, bx - ax), c = Math.cos(a), s = Math.sin(a);
  const cx = (ax + bx) / 2, cy = (ay + by) / 2;
  const rot = (q) => q.map((p) => ({
    u: cx + p.u * c - p.v * s, v: cy + p.u * s + p.v * c,
    nu: p.nu * c - p.nv * s, nv: p.nu * s + p.nv * c,
  }));
  return [
    rot(rrect(-len / 2, -w / 2, len / 2, w / 2, r, 4)),
    rot(rrect(-len / 2 + BEVEL, -w / 2 + BEVEL, len / 2 - BEVEL, w / 2 - BEVEL, Math.max(0.5, r - BEVEL), 4)),
  ];
}

// The D: a straight back, two arms and a bowl of six blocks, from the source's proportions.
const D_PARTS = [
  [46, 34, 46, 226, 32], // back
  [62, 46, 132, 46, 32], // top arm
  [62, 214, 132, 214, 32], // bottom arm
];
for (let k = 0; k < 8; k++) {
  const a0 = (-90 + k * 22.5) * Math.PI / 180, a1 = (-90 + (k + 1) * 22.5) * Math.PI / 180;
  D_PARTS.push([130 + 84 * Math.cos(a0), 130 + 84 * Math.sin(a0), 130 + 84 * Math.cos(a1), 130 + 84 * Math.sin(a1), 32]);
}
// The S: its centreline in the source, top terminal to bottom terminal.
const S_KNOTS = [[190, 98], [166, 77], [138, 79], [120, 98], [130, 118], [160, 131], [184, 152], [180, 182], [154, 203], [122, 200], [96, 178]];
/** Catmull-Rom through the knots, three steps a span, so the ribbon bends instead of kinking. */
const S_LINE = (() => {
  const out = [], q = S_KNOTS, m = q.length;
  for (let i = 0; i < m - 1; i++) {
    const p0 = q[Math.max(0, i - 1)], p1 = q[i], p2 = q[i + 1], p3 = q[Math.min(m - 1, i + 2)];
    for (let t = 0; t < 1; t += 1 / 3) {
      const t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(q[m - 1]);
  return out;
})();

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let L = value, over = null;
  const C = Cam(45, 0.5, 2.55);
  fit(C, [[W(30), W(30), 0], [W(230), W(230), 0], [W(230), W(30), 0], [W(30), W(230), 0], [W(96), W(178), DZ + 50 + SZ]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const toWorld = (p) => [W(p[0]), W(p[1])];
  const dBlocks = D_PARTS.map(([ax, ay, bx, by, w]) => {
    const [ring, inner] = bar(W(ax), W(ay), W(bx), W(by), w * K, 3);
    return { ring, inner, key: W(ax) + W(ay) + W(bx) + W(by) };
  }).sort((a, b) => a.key - b.key);
  for (const b of dBlocks) put(solid(g), prism(P, front, b.ring, b.inner, 0, DZ));

  // The empty slot: where the S belongs, as a dashed guide on the D, painted before the S.
  mk("path", { class: "dash nf", d: open(S_LINE.map((p) => P(...toWorld(p), DZ))) }, g);

  const n = S_LINE.length - 1;
  const sBlocks = [];
  for (let k = 0; k < n; k++) {
    const [ax, ay] = toWorld(S_LINE[k]), [bx, by] = toWorld(S_LINE[k + 1]);
    const [ring, inner] = bar(ax, ay, bx, by, 24 * K, 1.6);
    const lean = 0.45 + 0.55 * (k / (n - 1)); // the bottom terminal floats highest: a lean, not a flat lift
    sBlocks.push({ ring, inner, lean, key: ax + ay + bx + by, sp: spring(L * lean, { eps: 0.03 }), drawn: NaN });
  }
  sBlocks.sort((a, b) => a.key - b.key);
  for (const b of sBlocks) { b.el = solid(g); b.el.sil.classList.add("hi"); }

  function draw(b) {
    const z = Math.max(DZ, DZ + b.sp.x);
    if (z === b.drawn) return;
    b.drawn = z;
    put(b.el, prism(P, front, b.ring, b.inner, z, z + SZ));
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const b of sBlocks) { if (stepS(b.sp, dt)) m = true; draw(b); }
    return m;
  });
  bag.add(B.unregister);

  // Distance from the D's centre on the ground, which never moves (rule 01).
  function retarget() {
    let pull = 1;
    if (over) {
      const d = Math.hypot(over[0] - W(130), over[1] - W(130)) / (100 * K);
      pull = clamp((d - 0.55) / 0.7, 0, 1);
      read.textContent = pull < 0.05 ? "slot · 1" : "slot · 0";
    } else read.textContent = "rest";
    for (const b of sBlocks) b.sp.t = L * b.lean * pull;
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  sBlocks.forEach(draw);
  read.textContent = "rest";

  return {
    set: (v) => { L = v; retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "ds",
  means: "The S of the DS mark floats out of its slot in the D, and settles home when the pointer comes over it.",
  rules: [1, 3, 5, 6, 9],
  range: [22, 36, 50],
  tour: [[200, 150], [210, 190], [330, 110], null],
  mount,
});
