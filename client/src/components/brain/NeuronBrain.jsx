import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as T from "three";
import { cfg } from "./config";
import { generateNeurons } from "./neuronGenerator";
import { createSignals } from "./signalSystem";
import NeuralBackdrop from "./NeuralBackdrop";
import Waveform from "./Waveform";

function Lines({ points, color, opacity }) {
  const data = useMemo(() => new Float32Array(points), [points]);
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data, 3]} />
      </bufferGeometry>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </lineSegments>
  );
}

function Scene({
  net,
  signals,
  active,
  paused,
  reduced,
  level,
  outline,
  api,
  report,
}) {
  const somas = useRef(),
    sparks = useRef(),
    orbit = useRef(),
    dragging = useRef(false),
    hover = useRef(-1);
  const [selected, setSelected] = useState(-1);
  const { invalidate, gl, camera, setDpr } = useThree();
  const frameSample = useRef({ seconds: 0, frames: 0 });
  const group = useRef(),
    haloGeometry = useRef();
  const [lightweight, setLightweight] = useState(false);
  const haloPositions = useMemo(
    () => new Float32Array((net.nodes.length + cfg.maxPulses) * 3),
    [net],
  );
  const tmp = useMemo(
    () => ({
      obj: new T.Object3D(),
      color: new T.Color(),
      blue: new T.Color(cfg.blue),
      teal: new T.Color(cfg.teal),
    }),
    [],
  );
  const highlight = useMemo(() => {
    if (selected < 0) return [];
    return net.adjacency[selected].flatMap((id) => {
      const pts = net.edges[id].curve.getPoints(5);
      return pts
        .slice(1)
        .flatMap((p, i) => [...pts[i].toArray(), ...p.toArray()]);
    });
  }, [net, selected]);
  useEffect(() => {
    const el = gl.domElement,
      screen = new T.Vector3();
    el.style.touchAction = "pan-y";
    let start = null;
    function pick(event) {
      const rect = el.getBoundingClientRect();
      let nearest = -1,
        best = event.pointerType === "touch" ? 256 : 100;
      net.nodes.forEach((node, index) => {
        screen
          .copy(node)
          .applyMatrix4(group.current.matrixWorld)
          .project(camera);
        const x = rect.left + ((screen.x + 1) * rect.width) / 2 - event.clientX;
        const y = rect.top + ((1 - screen.y) * rect.height) / 2 - event.clientY;
        const distance = x * x + y * y;
        if (distance < best) {
          nearest = index;
          best = distance;
        }
      });
      return nearest;
    }
    function select(index) {
      if (index === hover.current) return;
      hover.current = index;
      setSelected(index);
      report(index < 0 ? "" : "Neuron " + String(index + 1).padStart(3, "0"));
      if (index >= 0 && !paused && !reduced) signals.fire(index, level);
      invalidate();
    }
    function stimulate(index) {
      if (paused || index < 0) return;
      signals.fire(index, level, true);
      report("Stimulated neuron " + (index + 1));
      invalidate();
    }
    const move = (e) => {
      if (!start && e.pointerType !== "touch") select(pick(e));
    };
    const down = (e) => {
      start = e.isPrimary
        ? { x: e.clientX, y: e.clientY, index: pick(e) }
        : null;
    };
    const up = (e) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6)
        stimulate(start.index);
      start = null;
    };
    const exit = () => select(-1),
      cancel = () => {
        start = null;
      };
    const handlers = {
      pointermove: move,
      pointerdown: down,
      pointerup: up,
      pointerleave: exit,
      pointercancel: cancel,
    };
    for (const [type, fn] of Object.entries(handlers))
      el.addEventListener(type, fn);
    api.current = (action) => {
      const c = orbit.current;
      if (!c) return;
      if (action === "fire")
        stimulate(
          hover.current >= 0
            ? hover.current
            : Math.floor(Math.random() * net.nodes.length),
        );
      else {
        const delta = camera.position.clone().sub(c.target);
        delta.applyAxisAngle(
          new T.Vector3(0, 1, 0),
          action === "left" ? -0.17 : 0.17,
        );
        camera.position.copy(c.target).add(delta);
        c.update();
      }
      invalidate();
    };
    return () => {
      api.current = null;
      for (const [type, fn] of Object.entries(handlers))
        el.removeEventListener(type, fn);
    };
  }, [
    api,
    gl,
    camera,
    invalidate,
    net,
    signals,
    level,
    paused,
    reduced,
    report,
  ]);
  useFrame((_, delta) => {
    // Lower pixel fill cost only after sustained slow frames.
    if (active && !paused && !reduced && delta < 0.5) {
      const sample = frameSample.current;
      sample.frames++;
      sample.seconds += delta;
      if (sample.seconds >= 2) {
        if (sample.frames / sample.seconds < 42 && gl.getPixelRatio() > 0.75)
          setDpr(Math.max(0.75, gl.getPixelRatio() * 0.82));
        if (sample.frames / sample.seconds < 38 && gl.getPixelRatio() <= 0.83)
          setLightweight(true);
        sample.frames = 0;
        sample.seconds = 0;
      }
    }
    const dt = Math.min(0.06, delta);
    if (active && !paused) signals.step(dt, reduced ? 0.06 : level);
    const { obj, color, blue, teal } = tmp;
    let haloCount = 0;
    net.nodes.forEach((p, i) => {
      const glow = Math.max(0, 1 - (signals.time - signals.last[i]) / cfg.fade);
      if (lightweight && glow > 0.12) p.toArray(haloPositions, haloCount++ * 3);
      obj.position.copy(p);
      obj.scale.setScalar(
        (0.012 + (i % 7) * 0.0017) *
          (1 + glow * 0.9 + (i === selected ? 0.65 : 0)),
      );
      obj.updateMatrix();
      somas.current.setMatrixAt(i, obj.matrix);
      color
        .copy(i % 4 === 0 ? teal : blue)
        .multiplyScalar(
          0.42 +
            (i % 11) * 0.05 +
            glow * (reduced ? 0.4 : 3) +
            (i === selected ? 1.4 : 0),
        );
      somas.current.setColorAt(i, color);
    });
    somas.current.instanceMatrix.needsUpdate = true;
    somas.current.instanceColor.needsUpdate = true;
    signals.pulses.forEach((p, i) => {
      p.edge.curve.getPoint(p.reverse ? 1 - p.t : p.t, obj.position);
      if (lightweight) obj.position.toArray(haloPositions, haloCount++ * 3);
      obj.scale.setScalar(reduced ? 0.011 : 0.021);
      obj.updateMatrix();
      sparks.current.setMatrixAt(i, obj.matrix);
    });
    if (haloGeometry.current) {
      haloGeometry.current.setDrawRange(0, haloCount);
      haloGeometry.current.attributes.position.needsUpdate = true;
    }
    sparks.current.count = signals.pulses.length;
    sparks.current.instanceMatrix.needsUpdate = true;
    if (!paused && !reduced && !dragging.current) {
      camera.zoom = 1 + 0.008 * Math.sin(signals.time * 0.32);
      camera.updateProjectionMatrix();
    }
  });
  return (
    <>
      <fog attach="fog" args={[cfg.background, 4.3, 9]} />
      <group ref={group} rotation={[0.18, -0.65, -0.17]}>
        {outline && (
          <Lines points={net.outline} color="#72afca" opacity={0.32} />
        )}
        <Lines points={net.fibers} color="#61a4ac" opacity={0.28} />
        <Lines points={net.links} color="#79beda" opacity={0.48} />
        <Lines points={highlight} color="#b0f3ef" opacity={0.9} />
        <instancedMesh ref={somas} args={[null, null, net.nodes.length]}>
          <sphereGeometry args={[1, 7, 5]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        <instancedMesh
          ref={sparks}
          args={[null, null, cfg.maxPulses]}
          frustumCulled={false}
        >
          <sphereGeometry args={[1, 6, 4]} />
          <meshBasicMaterial color={[1.7, 2.7, 3.3]} toneMapped={false} />
        </instancedMesh>
        {lightweight && (
          <points frustumCulled={false}>
            <bufferGeometry ref={haloGeometry}>
              <bufferAttribute
                attach="attributes-position"
                args={[haloPositions, 3]}
              />
            </bufferGeometry>
            <shaderMaterial
              transparent
              depthWrite={false}
              blending={T.AdditiveBlending}
              vertexShader={
                "void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(38./-p.z,3.,12.);}"
              }
              fragmentShader={
                "void main(){float g=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(.42,.79,1.,g*g*.55);}"
              }
            />
          </points>
        )}
      </group>
      <OrbitControls
        ref={orbit}
        enablePan={false}
        enableDamping={!reduced}
        minDistance={3.3}
        maxDistance={8}
        autoRotate={active && !paused && !reduced}
        autoRotateSpeed={cfg.rotation}
        onStart={() => (dragging.current = true)}
        onEnd={() => (dragging.current = false)}
      />
      {!lightweight && (
        <EffectComposer multisampling={0}>
          <Bloom
            luminanceThreshold={1}
            intensity={0.52}
            resolutionScale={0.5}
          />
        </EffectComposer>
      )}
    </>
  );
}
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="fallback">
        The interactive brain requires WebGL. The simulated EEG monitor is
        available below.
      </div>
    ) : (
      this.props.children
    );
  }
}
export function NeuronBrain({ backdrop = false }) {
  const root = useRef(),
    api = useRef(),
    [active, setActive] = useState(false),
    [paused, pause] = useState(false),
    [ready, setReady] = useState(false);
  const [reduced, reduce] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [compact, compactMode] = useState(() => innerWidth < 700),
    [outline, setOutline] = useState(true),
    [level, setLevel] = useState(0.64),
    [status, report] = useState("");
  const net = useMemo(
    () => generateNeurons(compact ? cfg.mobile : cfg.desktop),
    [compact],
  );
  const signals = useMemo(() => createSignals(net), [net]);
  useEffect(() => {
    let visible = false;
    const sync = () => setActive(visible && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(root.current);
    const media = matchMedia("(prefers-reduced-motion: reduce)"),
      width = matchMedia("(max-width:699px)");
    const motion = () => reduce(media.matches),
      size = () => compactMode(width.matches);
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", motion);
    width.addEventListener("change", size);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", motion);
      width.removeEventListener("change", size);
    };
  }, []);
  const [hasGL] = useState(() => {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  });
  const mode = active ? (paused || reduced ? "demand" : "always") : "never";
  return (
    <div className="instrument" ref={root}>
      {backdrop && (
        <NeuralBackdrop
          net={net}
          signals={signals}
          level={level}
          running={active && !paused && !reduced}
        />
      )}
      <div
        className="brain-stage"
        tabIndex={0}
        role="group"
        aria-label="Interactive neural network. Drag to rotate, pinch to zoom. Arrow keys rotate. Enter stimulates a neuron."
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight", "Enter"].includes(e.key)) {
            e.preventDefault();
            api.current?.(
              e.key === "Enter"
                ? "fire"
                : e.key === "ArrowLeft"
                  ? "left"
                  : "right",
            );
          }
        }}
      >
        {hasGL && !ready && (
          <span className="loading">Loading neural network…</span>
        )}
        {hasGL ? (
          <Guard>
            <Canvas
              camera={{ position: [3.25, 1.35, 4.05], fov: 36 }}
              dpr={[1, compact ? 1.4 : 2]}
              gl={{
                alpha: true,
                antialias: true,
                powerPreference: "high-performance",
              }}
              frameloop={mode}
              fallback={
                <div className="fallback">
                  WebGL is unavailable in this browser.
                </div>
              }
              onCreated={({ gl }) => {
                gl.setClearColor(cfg.background, 0);
                setReady(true);
              }}
            >
              <Scene
                {...{
                  net,
                  signals,
                  active,
                  paused,
                  reduced,
                  level,
                  outline,
                  api,
                  report,
                }}
              />
            </Canvas>
          </Guard>
        ) : (
          <div className="fallback">
            WebGL is unavailable. Explore the simulated EEG traces below.
          </div>
        )}
        <div className="scan-label">
          <i /> Neural simulation
        </div>
        <div className="scan-note">
          {status || "Drag to rotate · Click to stimulate"}
        </div>
      </div>
      <div className="instrument-controls">
        <button
          onClick={() => pause(!paused)}
          aria-label={paused ? "Play simulation" : "Pause simulation"}
        >
          <span
            className={paused ? "play-symbol" : "pause-symbol"}
            aria-hidden="true"
          />
        </button>
        <label>
          Activity{" "}
          <input
            aria-label="Activity level"
            type="range"
            min="0"
            max="1"
            step=".05"
            value={level}
            onChange={(e) => setLevel(+e.target.value)}
          />
        </label>
        <button aria-pressed={outline} onClick={() => setOutline(!outline)}>
          Outline <span>{outline ? "on" : "off"}</span>
        </button>
      </div>
      <Waveform signals={signals} running={active && !paused && !reduced} />
    </div>
  );
}
export default NeuronBrain;
