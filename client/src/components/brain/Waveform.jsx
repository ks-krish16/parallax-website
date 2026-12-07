import React, { useEffect, useRef } from "react";
const names = ["Fp1", "Fp2", "F3", "F4", "Cz", "P3", "P4", "O1", "O2"];
// Display a continuously sampled synthetic trace with firing-dependent transients.
export default function Waveform({ signals, running }) {
  const canvas = useRef(null),
    clock = useRef(0);
  useEffect(() => {
    const el = canvas.current,
      ctx = el.getContext("2d");
    let frame = 0,
      previous = 0,
      width = 0,
      height = 0;
    function draw(t) {
      if (t - previous >= 32 || !previous) {
        if (previous && running)
          clock.current += Math.min(64, t - previous) / 1000;
        previous = t;
        ctx.clearRect(0, 0, width, height);
        const dx = width / 9;
        names.forEach((name, i) => {
          ctx.fillStyle = "#aab9c7";
          ctx.font = '10px "IBM Plex Mono", monospace';
          ctx.fillText(name, i * dx + 3, 12);
          ctx.beginPath();
          ctx.strokeStyle = i % 3 === 1 ? "#67bfc2" : "#76afe0";
          const span = dx - 8;
          for (let x = 0; x < span; x += 1.5) {
            const s = (x / span) * 11 + clock.current * 3 + i * 4;
            const noise =
              Math.sin(3.7 * s + 1.2 * Math.sin(s * 1.7)) * 0.56 +
              Math.sin(9.4 * s) * 0.2 +
              Math.sin(13.2 * s) * 0.13;
            const envelope =
              1.4 +
              6 * Math.pow(0.5 + 0.5 * Math.sin(1.73 * s + i), 5) +
              signals.channels[i] * 5;
            const y = 34 + noise * envelope;
            if (x === 0) ctx.moveTo(i * dx + x + 3, y);
            else ctx.lineTo(i * dx + x + 3, y);
          }
          ctx.stroke();
        });
      }
      if (running) frame = requestAnimationFrame(draw);
    }
    function resize() {
      width = el.clientWidth;
      height = 50;
      const d = Math.min(devicePixelRatio, 2);
      el.width = width * d;
      el.height = height * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      cancelAnimationFrame(frame);
      previous = 0;
      draw(performance.now());
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [signals, running]);
  return (
    <div className="scope">
      <div className="scope-heading">
        <span className="pulse-icon">∿</span>
        <span>EEG monitor</span>
        <small>Simulated signal</small>
      </div>
      <canvas
        ref={canvas}
        aria-label={"Simulated EEG channels " + names.join(", ")}
      />
    </div>
  );
}
