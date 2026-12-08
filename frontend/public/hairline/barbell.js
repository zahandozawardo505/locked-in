/**
 * Barbell: a loaded bar lying on a lifting platform. On arrival the three
 * plates a side slide onto the sleeves, biggest first, then the collars slide
 * on and their levers snap shut; the near collar's stroke goes bright once it
 * is locked. The pointer, projected onto the platform, turns the bar towards
 * it on a spring, within a clamped reach. The slider is the reach, in degrees.
 */
const {
  Cam, clamp, fillet, fit, hull, lerp, open, poly, proj, rad, rings, seg, unproj,
  spring, stepS, tdone, tset, tval, tween, disposer, mk, pointer, register,
} = HL;

const H0 = 24, END = 76, SHAFT = 41, ROD = 1.5, SLEEVE = 2.6, SLIDE = 28, STEP = 60;
const BASE = -18, OPEN = 72, PX = 84, PY = 15, PZ = 4;
// right-hand solids, inside out: [s0, s1, radius]; the left side mirrors them
const STOP = [39.5, 43, 4.8], PLATES = [[43.5, 49.5, 24], [50, 55, 18], [55.5, 59.5, 12]], LOCK = [60, 65, 4.6];

/** Points round a disc of radius r standing across the bar at s, in bar space [s, a, b]. */
const disc = (s, r, n) => Array.from({ length: n }, (_, k) => {
  const t = (k / n) * Math.PI * 2;
  return [s, r * Math.cos(t), H0 + r * Math.sin(t)];
});

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value, over = null;

  const C = Cam(45, 0.5, 1.66);
  const cb = Math.cos(rad(BASE)), sb = Math.sin(rad(BASE));
  /** the scene is the platform's frame, turned BASE degrees on the ground */
  const toWorld = (x, y) => [x * cb - y * sb, x * sb + y * cb];
  const ends = [];
  for (const d of [-18, 18]) for (const s of [-END - 16, -43, 43, END + 16]) for (const a of [-24, 24]) for (const b of [0, 2 * H0]) {
    const c = Math.cos(rad(d)), n = Math.sin(rad(d));
    ends.push([...toWorld(s * c - a * n, s * n + a * c), b]);
  }
  for (const x of [-PX, PX]) for (const y of [-PY, PY]) ends.push([...toWorld(x, y), -PZ]);
  fit(C, ends, 200, 170);
  const P = proj(C);
  const Ps = (x, y, z) => P(...toWorld(x, y), z);

  const g = mk("g", {}, svg);

  // the platform: a rounded slab, with the wood centre set between two rubber ends
  const [pr, pi] = rings(-PX, -PY, PX, PY, 5, 1.4);
  const slab = (ring, z) => ring.map((q) => Ps(q.u, q.v, z));
  const sideF = (q) => { const [nx, ny] = toWorld(q.nu, q.nv); return nx + ny > 0; };
  const runF = (ring) => { const i0 = ring.findIndex((q, i) => sideF(q) && !sideF(ring[(i + ring.length - 1) % ring.length])); return ring.slice(i0).concat(ring.slice(0, i0)).filter(sideF); };
  mk("path", { d: poly(hull(slab(pr, -PZ).concat(slab(pr, 0)))), class: "sil" }, g);
  mk("path", { d: open(slab(runF(pi), 0)), class: "nf lo" }, g);
  mk("path", { d: seg(Ps(-36, -PY + 1.4, 0), Ps(-36, PY - 1.4, 0)) + seg(Ps(36, -PY + 1.4, 0), Ps(36, PY - 1.4, 0)), class: "nf lo" }, g);

  // the bar's solids, in paint order (ascending s), each with the rod that runs on from it
  const plates = PLATES.map(([s0, s1, r], i) => ({ s0, s1, r, i, o: tween(SLIDE) }));
  const lock = { s0: LOCK[0], s1: LOCK[1], r: LOCK[2], o: tween(SLIDE), lever: tween(OPEN) };
  const parts = [];
  const add = (kind, src, side) => parts.push({ kind, src, side });
  add("lock", lock, -1);
  for (let i = plates.length - 1; i >= 0; i--) add("plate", plates[i], -1);
  add("stop", { s0: STOP[0], s1: STOP[1], r: STOP[2] }, -1);
  add("stop", { s0: STOP[0], s1: STOP[1], r: STOP[2] }, 1);
  plates.forEach((p) => add("plate", p, 1));
  add("lock", lock, 1);
  const rodBefore = mk("path", { class: "sil" }, g);
  for (const part of parts) {
    part.g = mk("g", {}, g);
    part.sil = mk("path", { class: "sil" }, part.g);
    part.cr = mk("path", { class: "nf lo" }, part.g);
    if (part.kind === "plate") part.hub = mk("path", { class: "nf lo" }, part.g);
    part.rod = mk("path", { class: "sil" }, g);
    if (part.kind === "lock") part.arm = mk("path", { class: "sil" }, g);
  }
  const near = parts[parts.length - 1];

  /** where a part sits along the bar now: its [s0, s1], mirrored for the left side, slid out by its offset */
  function span(part, now) {
    const o = part.src.o ? tval(part.src.o, now) : 0;
    const a = part.src.s0 + o, b = part.src.s1 + o;
    return part.side > 0 ? [a, b] : [-b, -a];
  }

  const yaw = spring(0, { eps: 0.02 });
  let drawn = "";
  function draw(now) {
    const c = Math.cos(rad(yaw.x)), n = Math.sin(rad(yaw.x));
    const B = (s, a, b) => Ps(s * c - a * n, s * n + a * c, b);
    const cyl = (s0, s1, r, k) => poly(hull(disc(s0, r, k).concat(disc(s1, r, k)).map((q) => B(...q))));
    const ring = (s, r, k) => poly(disc(s, r, k).map((q) => B(...q)));
    const rod = (s0, s1) => {
      if (s1 - s0 < 0.2) return "";
      const cut = [s0, -SHAFT, SHAFT, s1].filter((v, i, all) => v >= s0 && v <= s1 && all.indexOf(v) === i);
      return cut.slice(1).map((v, i) => cyl(cut[i], v, Math.abs((cut[i] + v) / 2) < SHAFT ? ROD : SLEEVE, 12)).join("");
    };
    let from = -END;
    const spans = parts.map((part) => span(part, now));
    rodBefore.setAttribute("d", rod(from, spans[0][0]));
    parts.forEach((part, i) => {
      const [s0, s1] = spans[i], r = part.src.r, k = r > 10 ? 40 : 16;
      part.sil.setAttribute("d", cyl(s0, s1, r, k));
      part.cr.setAttribute("d", r > 4 ? ring(s1, r - 1.3, k) : "");
      if (part.hub) part.hub.setAttribute("d", ring(s1, 4.6, 16));
      const next = i + 1 < parts.length ? spans[i + 1][0] : END;
      part.rod.setAttribute("d", rod(s1, next));
      if (part.arm) {
        // the lever, hinged on the collar's outer rim, folds down along its top
        const t = rad(tval(lock.lever, now)), out = part.side > 0 ? s1 : s0, dir = -part.side, top = H0 + r;
        const L = 7.5, w = 1.3, ex = dir * Math.cos(t), ez = Math.sin(t);
        const q = [[out, top + w], [out + ex * L, top + w + ez * L]];
        const corners = [[q[0][0] - ez * w * dir, q[0][1] + Math.abs(ex) * w - w], [q[1][0] - ez * w * dir, q[1][1] + Math.abs(ex) * w - w],
          [q[1][0] + ez * w * dir, q[1][1] - Math.abs(ex) * w - w], [q[0][0] + ez * w * dir, q[0][1] - Math.abs(ex) * w - w]];
        part.arm.setAttribute("d", poly(fillet(corners, [1, 1, 1, 1]).map(([s, b]) => B(s, 0, b + w))));
      }
    });
    const locked = tdone(lock.lever, now);
    near.sil.classList.toggle("hi", locked);
    near.arm.classList.toggle("hi", locked);
    drawn = locked;
  }

  const L = register(stage, (dt, now) => {
    const moving = stepS(yaw, dt);
    draw(now);
    const settling = plates.some((p) => !tdone(p.o, now)) || !tdone(lock.o, now) || !tdone(lock.lever, now);
    return moving || settling;
  });
  bag.add(L.unregister);

  // the arrival: plates slide on from the inside out, then the collars, then the levers snap
  const t0 = performance.now();
  plates.forEach((p) => tset(p.o, 0, t0, p.i * STEP));
  tset(lock.o, 0, t0, plates.length * STEP);
  tset(lock.lever, 0, t0, plates.length * STEP + 420);
  L.wake();

  /** the pointer on the platform's plane, which never moves, turns the bar towards it */
  function aim() {
    if (!over) { yaw.t = 0; read.textContent = "rest"; L.wake(); return; }
    const [wx, wy] = unproj(C, over[0], over[1], 0);
    const x = wx * cb + wy * sb, y = -wx * sb + wy * cb;
    let phi = Math.atan2(y, x) * 180 / Math.PI;
    if (phi > 90) phi -= 180;
    if (phi <= -90) phi += 180;
    yaw.t = clamp(phi, -reach, reach) * clamp(Math.hypot(x, y) / 30, 0, 1);
    read.textContent = `turn ${yaw.t >= 0 ? "+" : "−"}${Math.abs(Math.round(yaw.t))}°`;
    L.wake();
  }

  bag.add(pointer(stage, { move: (p) => { over = p; aim(); }, leave: () => { over = null; aim(); } }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { reach = v; aim(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "barbell",
  means: "A loaded barbell on a platform: plates slide on, the collar locks, and the bar turns towards the pointer.",
  rules: [1, 3, 5, 8],
  range: [6, 12, 18],
  tour: [[330, 200], [70, 130], [210, 260], null],
  mount,
});
