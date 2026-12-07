import { cfg } from "./config";
export function createSignals(net) {
  const last = new Float64Array(net.nodes.length).fill(-20),
    pulses = [];
  const channels = new Float32Array(9);
  let time = 0,
    nextSeed = 0,
    total = 0;
  function fire(index, level = 1, manual = false) {
    if (!manual && time - last[index] < cfg.refractory) return false;
    last[index] = time;
    total++;
    channels[index % 9] = 1;
    for (const id of net.adjacency[index]) {
      if (pulses.length >= cfg.maxPulses) break;
      const edge = net.edges[id],
        target = edge.a === index ? edge.b : edge.a;
      if (time - last[target] < cfg.refractory) continue;
      pulses.push({
        edge,
        reverse: index === edge.b,
        target,
        t: 0,
        relay: Math.random() < cfg.propagation * level,
      });
    }
    return true;
  }
  function step(dt, level) {
    time += dt;
    for (let i = 0; i < 9; i++) channels[i] *= Math.exp(-dt * 2.8);
    if (time >= nextSeed && level > 0) {
      fire(Math.floor(Math.random() * last.length), level);
      nextSeed = time + cfg.seedInterval / (0.2 + level);
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += (dt * cfg.travelSpeed) / Math.max(0.1, p.edge.length);
      if (p.t >= 1) {
        pulses.splice(i, 1);
        if (p.relay && level > 0) fire(p.target, level);
      }
    }
  }
  return {
    fire,
    step,
    last,
    pulses,
    channels,
    get time() {
      return time;
    },
    get total() {
      return total;
    },
  };
}
