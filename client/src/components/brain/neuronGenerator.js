import { Vector3, QuadraticBezierCurve3 } from "three";
import { cfg } from "./config";
const tau = 2 * Math.PI;
// A flattened medial wall preserves a narrow longitudinal fissure.
function cortex(u, v, side, r = 1) {
  const lateral = Math.sin(v) * Math.cos(u);
  const depth = Math.sin(v) * Math.sin(u);
  const height = Math.cos(v);
  const fold =
    0.025 * Math.sin(19 * u + 4 * Math.sin(3 * v)) * Math.sin(v) ** 2 +
    0.032 * Math.sin(21 * v + 3 * Math.sin(5 * u)) * Math.sin(v);
  const x = (0.1 + (1 + lateral) * 0.57) * (1 + 0.08 * depth);
  return new Vector3(
    side * (cfg.gap + 0.63 + (x * (1 + fold) - 0.63) * r),
    r * (height * 1.12 * (1 + 0.17 * depth) + 0.18 * depth + fold),
    r * depth * (1.67 + fold),
  );
}
export function generateNeurons(count) {
  let seed = 27181;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const nodes = [],
    edges = [],
    fibers = [],
    outline = [],
    links = [];
  const segment = (arr, p, q) => arr.push(...p.toArray(), ...q.toArray());
  while (nodes.length < count) {
    const side = nodes.length % 2 ? 1 : -1;
    const p = cortex(
      random() * tau,
      Math.acos(2 * random() - 1),
      side,
      Math.cbrt(random()),
    );
    if (nodes.every((n) => n.distanceToSquared(p) > cfg.separation ** 2))
      nodes.push(p);
  }
  const adjacency = nodes.map(() => []);
  function connect(a, b) {
    if (
      a === b ||
      adjacency[a].some((i) => edges[i].a === b || edges[i].b === b)
    )
      return;
    const p = nodes[a],
      q = nodes[b],
      mid = p.clone().lerp(q, 0.5);
    mid.y += 0.03 + random() * 0.09;
    const curve = new QuadraticBezierCurve3(p, mid, q);
    const id = edges.length;
    edges.push({ a, b, curve, length: p.distanceTo(q) });
    adjacency[a].push(id);
    adjacency[b].push(id);
    const pts = curve.getPoints(5);
    pts.slice(1).forEach((s, j) => segment(links, pts[j], s));
  }
  nodes.forEach((p, i) => {
    const near = nodes
      .map((q, j) => ({ j, d: q.distanceToSquared(p) }))
      .sort((a, b) => a.d - b.d);
    near.slice(1, 4).forEach((n) => connect(i, n.j));
    connect(i, near[5 + Math.floor(random() * 7)].j);
    if (i % 41 === 0) connect(i, near.find((n) => nodes[n.j].x * p.x < 0).j);
    const branches = 3 + Math.floor(random() * 4);
    for (let k = 0; k < branches; k++) {
      const dir = new Vector3(
        random() - 0.5,
        random() - 0.5,
        random() - 0.5,
      ).normalize();
      const elbow = p.clone().addScaledVector(dir, 0.07 + random() * 0.06);
      segment(fibers, p, elbow);
      for (let fork = 0; fork < 2; fork++) {
        const tip = elbow.clone().addScaledVector(dir, 0.06);
        tip.y += (random() - 0.5) * 0.09;
        tip.x += (random() - 0.5) * 0.09;
        segment(fibers, elbow, tip);
      }
    }
  });
  // Close-spaced cortical contours make the silhouette legible at any angle.
  for (const side of [-1, 1])
    for (let row = 1; row < 70; row++) {
      let last;
      for (let col = 0; col <= 144; col++) {
        const u = (tau * col) / 144,
          v = (Math.PI * row) / 70;
        const w =
          v +
          0.034 * Math.sin(5 * u + 7 * v + 1.4 * Math.sin(4 * v)) * Math.sin(v);
        const p = cortex(u, w, side);
        if (last) segment(outline, last, p);
        last = p;
      }
    }
  return { nodes, edges, adjacency, fibers, outline, links };
}
