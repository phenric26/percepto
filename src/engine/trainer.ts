import { sigmoid } from './math';

export interface SandboxPoint {
  x1: number; // [-1, 1]
  x2: number; // [-1, 1]
  label: 0 | 1;
}

export type SandboxPreset = 'circles' | 'xor' | 'diagonal';

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generatePresetPoints(preset: SandboxPreset): SandboxPoint[] {
  const rand = seededRandom(preset === 'circles' ? 42 : preset === 'xor' ? 101 : 77);
  const pts: SandboxPoint[] = [];

  if (preset === 'circles') {
    // Inner circle (class 1)
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const r = 0.15 + rand() * 0.22;
      pts.push({ x1: Math.cos(angle) * r, x2: Math.sin(angle) * r, label: 1 });
    }
    // Outer ring (class 0)
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2 + (rand() - 0.5) * 0.2;
      const r = 0.65 + rand() * 0.2;
      pts.push({ x1: Math.cos(angle) * r, x2: Math.sin(angle) * r, label: 0 });
    }
    return pts;
  }

  if (preset === 'xor') {
    const centers: { cx: number; cy: number; label: 0 | 1 }[] = [
      { cx: -0.55, cy: -0.55, label: 0 },
      { cx: 0.55, cy: 0.55, label: 0 },
      { cx: -0.55, cy: 0.55, label: 1 },
      { cx: 0.55, cy: -0.55, label: 1 },
    ];
    for (const c of centers) {
      for (let i = 0; i < 7; i++) {
        pts.push({
          x1: c.cx + (rand() - 0.5) * 0.38,
          x2: c.cy + (rand() - 0.5) * 0.38,
          label: c.label,
        });
      }
    }
    return pts;
  }

  // diagonal
  for (let i = 0; i < 14; i++) {
    const x1 = -0.8 + rand() * 1.6;
    const x2 = -0.8 + rand() * 1.6;
    if (Math.abs(x1 - x2) < 0.18) continue;
    pts.push({ x1, x2, label: x2 > x1 ? 1 : 0 });
  }
  return pts;
}

export class MiniMLPTrainer {
  hiddenUnits: number;
  // W1: [hiddenUnits][2], b1: [hiddenUnits]
  w1: number[][];
  b1: number[];
  // W2: [hiddenUnits], b2: scalar
  w2: number[];
  b2: number;

  // Momentum velocities
  vw1: number[][];
  vb1: number[];
  vw2: number[];
  vb2: number;

  epoch: number;

  constructor(hiddenUnits = 6, seed = 1337) {
    this.hiddenUnits = hiddenUnits;
    const rand = seededRandom(seed);
    const scale1 = Math.sqrt(2 / (2 + hiddenUnits));
    const scale2 = Math.sqrt(2 / (hiddenUnits + 1));

    this.w1 = Array.from({ length: hiddenUnits }, () => [
      (rand() * 2 - 1) * scale1 * 1.5,
      (rand() * 2 - 1) * scale1 * 1.5,
    ]);
    this.b1 = Array.from({ length: hiddenUnits }, () => (rand() * 2 - 1) * 0.2);
    this.w2 = Array.from({ length: hiddenUnits }, () => (rand() * 2 - 1) * scale2 * 1.5);
    this.b2 = 0;

    this.vw1 = Array.from({ length: hiddenUnits }, () => [0, 0]);
    this.vb1 = Array.from({ length: hiddenUnits }, () => 0);
    this.vw2 = Array.from({ length: hiddenUnits }, () => 0);
    this.vb2 = 0;
    this.epoch = 0;
  }

  predict(x1: number, x2: number): number {
    let zOut = this.b2;
    for (let h = 0; h < this.hiddenUnits; h++) {
      const a = Math.tanh(this.w1[h][0] * x1 + this.w1[h][1] * x2 + this.b1[h]);
      zOut += this.w2[h] * a;
    }
    return sigmoid(zOut);
  }

  evaluate(points: SandboxPoint[]) {
    if (points.length === 0) return { loss: 0, accuracy: 0 };
    let totalLoss = 0;
    let correct = 0;
    const eps = 1e-7;
    for (const p of points) {
      const prob = Math.max(eps, Math.min(1 - eps, this.predict(p.x1, p.x2)));
      totalLoss += -(p.label * Math.log(prob) + (1 - p.label) * Math.log(1 - prob));
      const pred = prob >= 0.5 ? 1 : 0;
      if (pred === p.label) correct++;
    }
    return {
      loss: totalLoss / points.length,
      accuracy: correct / points.length,
    };
  }

  trainEpoch(points: SandboxPoint[], learningRate = 0.25, momentum = 0.85) {
    if (points.length === 0) return { loss: 0, accuracy: 0 };
    const n = points.length;

    const gw1 = Array.from({ length: this.hiddenUnits }, () => [0, 0]);
    const gb1 = Array.from({ length: this.hiddenUnits }, () => 0);
    const gw2 = Array.from({ length: this.hiddenUnits }, () => 0);
    let gb2 = 0;

    let totalLoss = 0;
    let correct = 0;
    const eps = 1e-7;

    for (const p of points) {
      // Forward
      const hiddenA = new Array<number>(this.hiddenUnits);
      let zOut = this.b2;
      for (let h = 0; h < this.hiddenUnits; h++) {
        const z = this.w1[h][0] * p.x1 + this.w1[h][1] * p.x2 + this.b1[h];
        const a = Math.tanh(z);
        hiddenA[h] = a;
        zOut += this.w2[h] * a;
      }
      const prob = Math.max(eps, Math.min(1 - eps, sigmoid(zOut)));
      totalLoss += -(p.label * Math.log(prob) + (1 - p.label) * Math.log(1 - prob));
      if ((prob >= 0.5 ? 1 : 0) === p.label) correct++;

      // Backward (BCE + Sigmoid => dL/dzOut = prob - label)
      const dZOut = prob - p.label;
      gb2 += dZOut;
      for (let h = 0; h < this.hiddenUnits; h++) {
        gw2[h] += dZOut * hiddenA[h];
        const dA = dZOut * this.w2[h];
        const dZ = dA * (1 - hiddenA[h] * hiddenA[h]);
        gw1[h][0] += dZ * p.x1;
        gw1[h][1] += dZ * p.x2;
        gb1[h] += dZ;
      }
    }

    // Momentum SGD update
    for (let h = 0; h < this.hiddenUnits; h++) {
      this.vw1[h][0] = momentum * this.vw1[h][0] - learningRate * (gw1[h][0] / n);
      this.vw1[h][1] = momentum * this.vw1[h][1] - learningRate * (gw1[h][1] / n);
      this.vb1[h] = momentum * this.vb1[h] - learningRate * (gb1[h] / n);
      this.vw2[h] = momentum * this.vw2[h] - learningRate * (gw2[h] / n);

      this.w1[h][0] += this.vw1[h][0];
      this.w1[h][1] += this.vw1[h][1];
      this.b1[h] += this.vb1[h];
      this.w2[h] += this.vw2[h];
    }
    this.vb2 = momentum * this.vb2 - learningRate * (gb2 / n);
    this.b2 += this.vb2;

    this.epoch++;
    return {
      loss: totalLoss / n,
      accuracy: correct / n,
    };
  }
}
