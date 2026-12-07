import React, { useState, useEffect, useRef } from "react";

/**
 * Interactive 3D viewer. The background is transparent so the page
 * background shows through and the viewer blends into the site.
 */
export default function ModelViewer({
  src,
  alt,
  height = 460,
  autoRotate = true,
}) {
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(false);

  const viewer = useRef();
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const el = viewer.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          import("@google/model-viewer").catch(() => setError(true));
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    setProgress(el.loaded ? 1 : 0);
    setError(false);
    const update = (e) => setProgress(e.detail.totalProgress);
    const loaded = () => setProgress(1),
      failed = () => setError(true);
    el.addEventListener("progress", update);
    el.addEventListener("load", loaded);
    el.addEventListener("error", failed);
    return () => {
      io.disconnect();
      el.removeEventListener("progress", update);
      el.removeEventListener("load", loaded);
      el.removeEventListener("error", failed);
    };
  }, [src]);
  return (
    <div className="viewer" style={{ height }}>
      <model-viewer
        src={src}
        camera-orbit={src.endsWith("/eeg-revised-fitted.glb") ? "145deg 74deg auto" : undefined}
        alt={alt}
        camera-controls
        touch-action="pan-y"
        auto-rotate={autoRotate && !reduced ? "" : undefined}
        auto-rotate-delay="2500"
        rotation-per-second="14deg"
        interaction-prompt="none"
        environment-image="neutral"
        exposure="1.15"
        shadow-intensity="0"
        loading="lazy"
        reveal="auto"
        ref={viewer}
        style={{ width: "100%", height: "100%", background: "transparent" }}
      />
      {progress < 1 && !error && (
        <div className="viewer-loading" aria-hidden="true">
          <div className="bar">
            <span style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </div>
      )}
      {error && (
        <div className="viewer-loading muted">
          The 3D model could not be loaded.
        </div>
      )}
      <div className="viewer-hint muted">
        Drag to rotate. Scroll or pinch to zoom.
      </div>
    </div>
  );
}
