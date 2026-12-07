import React, { useEffect, useRef } from "react";

// A sparse projection of the same signal graph fills the hero behind the text.
export default function NeuralBackdrop({ net, signals, running, level }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas.closest("section");
    const ctx = canvas.getContext("2d");
    const edges = net.edges.filter((_, i) => i % 13 === 0);
    const ids = [...new Set(edges.flatMap(({ a, b }) => [a, b]))];
    let points, paths, timer;
    function draw() {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      ctx.strokeStyle = "#4e7a89";
      ctx.lineWidth = 0.7;
      ctx.stroke(paths);
      ids.forEach((i) => {
        const [x, y] = points[i],
          glow = Math.max(0, 1 - (signals.time - signals.last[i]) / 0.55);
        ctx.fillStyle = glow ? "#aff8ff" : "#668e9d";
        ctx.beginPath();
        ctx.arc(x, y, 1.2 + glow * 2.4, 0, Math.PI * 2);
        ctx.fill();
      });
      for (const p of signals.pulses) {
        if (!edges.includes(p.edge)) continue;
        const [a, b] = [points[p.edge.a], points[p.edge.b]];
        const t = p.reverse ? 1 - p.t : p.t;
        ctx.fillStyle = "#b0e6fd";
        ctx.beginPath();
        ctx.arc(
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t,
          2.2,
          0,
          2 * Math.PI,
        );
        ctx.fill();
      }
    }
    function resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        dpr = Math.min(devicePixelRatio, 1.25);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      points = net.nodes.map((p) => [
        (0.5 + p.z * 0.43 + p.x * 0.12) * w,
        (0.5 + p.y * 0.59 + p.x * 0.12) * h,
      ]);
      paths = new Path2D();
      for (const { a, b } of edges) {
        paths.moveTo(...points[a]);
        paths.lineTo(...points[b]);
      }
      draw();
    }
    function hover(e) {
      if (
        !running ||
        !points ||
        e.target.closest(".brain-stage,button,a,input")
      )
        return;
      const box = canvas.getBoundingClientRect(),
        x = e.clientX - box.left,
        y = e.clientY - box.top;
      const nearest = ids.find(
        (i) => Math.abs(points[i][0] - x) < 9 && Math.abs(points[i][1] - y) < 9,
      );
      if (nearest !== undefined) signals.fire(nearest, level);
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (running) timer = setInterval(draw, 90);
    host?.addEventListener("pointermove", hover);
    return () => {
      observer.disconnect();
      clearInterval(timer);
      host?.removeEventListener("pointermove", hover);
    };
  }, [net, signals, running, level]);
  return <canvas className="neural-backdrop" ref={ref} aria-hidden="true" />;
}
