import { sigmoid } from './math';
import { FeatureKey, extractFeatures } from './features';

export type DeepDatasetName = 'circles' | 'xor' | 'diagonal' | 'spiral';
export type HiddenActivation = 'tanh' | 'relu' | 'sigmoid';
export type RegularizationType = 'none' | 'L1' | 'L2';

export interface DatasetPoint {
  x1: number; // [-1, 1]
  x2: number; // [-1, 1]
  label: 0 | 1;
}

export interface DatasetSplit {
  train: DatasetPoint[];
  test: DatasetPoint[];
}

export interface DeepTrainerConfig {
  features: FeatureKey[];
  hiddenLayers: number[]; // 0 to 3 hidden layers, each 1..8 neurons
  activation: HiddenActivation;
  regularization: RegularizationType;
  regRate: number;
  seed?: number;
}

export interface DualMetrics {
  trainLoss: number;
  testLoss: number;
  trainAcc: number;
  testAcc: number;
}

function seededRandom(seed: number) {
  let s = Math.abs(Math.floor(seed)) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function gaussianRandom(rand: () => number): number {
  const u = Math.max(1e-7, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clampCoord(v: number): number {
  return Math.max(-0.98, Math.min(0.98, v));
}

export function generateDatasetSplit(
  dataset: DeepDatasetName,
  noise = 0,
  trainRatio = 0.7,
  seed = 42
): DatasetSplit {
  const rand = seededRandom(seed + dataset.length * 31);
  const all: DatasetPoint[] = [];
  const noiseScale = noise * 0.45;

  if (dataset === 'circles') {
    const perClass = 50;
    for (let i = 0; i < perClass; i++) {
      const angle = rand() * Math.PI * 2;
      const rInner = rand() * 0.42;
      all.push({
        x1: clampCoord(Math.cos(angle) * rInner + gaussianRandom(rand) * noiseScale * 0.7),
        x2: clampCoord(Math.sin(angle) * rInner + gaussianRandom(rand) * noiseScale * 0.7),
        label: 1,
      });
    }
    for (let i = 0; i < perClass; i++) {
      const angle = rand() * Math.PI * 2;
      const rOuter = 0.62 + rand() * 0.28;
      all.push({
        x1: clampCoord(Math.cos(angle) * rOuter + gaussianRandom(rand) * noiseScale * 0.7),
        x2: clampCoord(Math.sin(angle) * rOuter + gaussianRandom(rand) * noiseScale * 0.7),
        label: 0,
      });
    }
  } else if (dataset === 'xor') {
    const centers: { cx: number; cy: number; label: 0 | 1 }[] = [
      { cx: -0.48, cy: -0.48, label: 0 },
      { cx: 0.48, cy: 0.48, label: 0 },
      { cx: -0.48, cy: 0.48, label: 1 },
      { cx: 0.48, cy: -0.48, label: 1 },
    ];
    for (const c of centers) {
      for (let i = 0; i < 25; i++) {
        all.push({
          x1: clampCoord(c.cx + (rand() - 0.5) * 0.62 + gaussianRandom(rand) * noiseScale),
          x2: clampCoord(c.cy + (rand() - 0.5) * 0.62 + gaussianRandom(rand) * noiseScale),
          label: c.label,
        });
      }
    }
  } else if (dataset === 'diagonal') {
    for (let i = 0; i < 100; i++) {
      const x1 = (rand() * 2 - 1) * 0.88;
      const x2 = (rand() * 2 - 1) * 0.88;
      if (Math.abs(x1 - x2) < 0.14) continue;
      const noisyX1 = clampCoord(x1 + gaussianRandom(rand) * noiseScale);
      const noisyX2 = clampCoord(x2 + gaussianRandom(rand) * noiseScale);
      all.push({ x1: noisyX1, x2: noisyX2, label: x2 > x1 ? 1 : 0 });
    }
  } else {
    // Intertwined double spiral (inspired by TensorFlow Playground)
    const perClass = 60;
    const genSpiral = (deltaT: number, label: 0 | 1) => {
      for (let i = 0; i < perClass; i++) {
        const r = (i / perClass) * 0.88 + 0.04;
        const t = (1.75 * i) / perClass * 2 * Math.PI + deltaT;
        const x1 = clampCoord(r * Math.sin(t) + gaussianRandom(rand) * noiseScale * 0.55);
        const x2 = clampCoord(r * Math.cos(t) + gaussianRandom(rand) * noiseScale * 0.55);
        all.push({ x1, x2, label });
      }
    };
    genSpiral(0, 1);
    genSpiral(Math.PI, 0);
  }

  // Deterministic Fisher-Yates shuffle
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = all[i];
    all[i] = all[j];
    all[j] = tmp;
  }

  const splitIdx = Math.max(1, Math.min(all.length - 1, Math.round(all.length * trainRatio)));
  return {
    train: all.slice(0, splitIdx),
    test: all.slice(splitIdx),
  };
}

function activate(z: number, fn: HiddenActivation): number {
  if (fn === 'tanh') return Math.tanh(z);
  if (fn === 'relu') return z > 0 ? z : 0;
  return sigmoid(z);
}

function activateDerivFromOutput(a: number, z: number, fn: HiddenActivation): number {
  if (fn === 'tanh') return 1 - a * a;
  if (fn === 'relu') return z > 0 ? 1 : 0;
  return a * (1 - a);
}

export class DeepMLPTrainer {
  config: DeepTrainerConfig;
  /** layerSizes = [numFeatures, ...hiddenLayers, 1] */
  layerSizes: number[];
  /** weights[l][out][in] for l in 0..layerSizes.length-2 */
  weights: number[][][];
  /** biases[l][out] */
  biases: number[][];
  // Momentum velocities
  vWeights: number[][][];
  vBiases: number[][];
  epoch: number;

  private batchCursor = 0;

  constructor(config: DeepTrainerConfig) {
    this.config = {
      ...config,
      features: config.features.length > 0 ? config.features : ['x1', 'x2'],
      hiddenLayers: config.hiddenLayers.slice(0, 3).map((n) => Math.max(1, Math.min(8, n))),
    };
    this.layerSizes = [this.config.features.length, ...this.config.hiddenLayers, 1];
    const rand = seededRandom(config.seed ?? 1337);

    this.weights = [];
    this.biases = [];
    this.vWeights = [];
    this.vBiases = [];

    for (let l = 0; l < this.layerSizes.length - 1; l++) {
      const nIn = this.layerSizes[l];
      const nOut = this.layerSizes[l + 1];
      const scale =
        this.config.activation === 'relu' && l < this.layerSizes.length - 2
          ? Math.sqrt(2 / nIn)
          : Math.sqrt(2 / (nIn + nOut));

      const wMat = Array.from({ length: nOut }, () =>
        Array.from({ length: nIn }, () => (rand() * 2 - 1) * scale * 1.4)
      );
      const bVec = Array.from({ length: nOut }, () =>
        this.config.activation === 'relu' && l < this.layerSizes.length - 2
          ? 0.05
          : (rand() * 2 - 1) * 0.1
      );

      this.weights.push(wMat);
      this.biases.push(bVec);
      this.vWeights.push(Array.from({ length: nOut }, () => new Array<number>(nIn).fill(0)));
      this.vBiases.push(new Array<number>(nOut).fill(0));
    }

    this.epoch = 0;
  }

  /** Forward pass returning all layer activations and pre-activations */
  private forwardRaw(inputVec: number[]): { zs: number[][]; as: number[][] } {
    const zs: number[][] = [];
    const as: number[][] = [inputVec];
    let current = inputVec;
    const numWeightLayers = this.weights.length;

    for (let l = 0; l < numWeightLayers; l++) {
      const wMat = this.weights[l];
      const bVec = this.biases[l];
      const nOut = wMat.length;
      const zVec = new Array<number>(nOut);
      const aVec = new Array<number>(nOut);
      const isOutput = l === numWeightLayers - 1;

      for (let j = 0; j < nOut; j++) {
        let sum = bVec[j];
        const row = wMat[j];
        for (let i = 0; i < row.length; i++) {
          sum += row[i] * current[i];
        }
        zVec[j] = sum;
        aVec[j] = isOutput ? sigmoid(sum) : activate(sum, this.config.activation);
      }

      zs.push(zVec);
      as.push(aVec);
      current = aVec;
    }

    return { zs, as };
  }

  predict(x1: number, x2: number): number {
    const input = extractFeatures(x1, x2, this.config.features);
    const { as } = this.forwardRaw(input);
    return as[as.length - 1][0];
  }

  /**
   * Returns activation in [-1, 1] for any node in the network.
   * layerIdx: 0 = input features, 1..hidden = hidden layers, last = output prob mapped to [-1, 1]
   */
  predictNode(layerIdx: number, nodeIdx: number, x1: number, x2: number): number {
    const input = extractFeatures(x1, x2, this.config.features);
    const { as } = this.forwardRaw(input);
    const clampedLayer = Math.max(0, Math.min(as.length - 1, layerIdx));
    const val = as[clampedLayer][nodeIdx] ?? 0;

    if (clampedLayer === as.length - 1) {
      return val * 2 - 1; // probability [0,1] -> [-1,1]
    }
    if (clampedLayer === 0) {
      return Math.max(-1, Math.min(1, val));
    }
    if (this.config.activation === 'sigmoid') {
      return val * 2 - 1;
    }
    if (this.config.activation === 'relu') {
      return Math.max(-1, Math.min(1, val / 1.5));
    }
    return Math.max(-1, Math.min(1, val));
  }

  weightNormL2(): number {
    let sum = 0;
    for (const wMat of this.weights) {
      for (const row of wMat) {
        for (const w of row) sum += w * w;
      }
    }
    return Math.sqrt(sum);
  }

  evaluateSet(points: DatasetPoint[]): { loss: number; accuracy: number } {
    if (points.length === 0) return { loss: 0, accuracy: 0 };
    const eps = 1e-7;
    let totalLoss = 0;
    let correct = 0;

    for (const p of points) {
      const prob = Math.max(eps, Math.min(1 - eps, this.predict(p.x1, p.x2)));
      totalLoss += -(p.label * Math.log(prob) + (1 - p.label) * Math.log(1 - prob));
      if ((prob >= 0.5 ? 1 : 0) === p.label) correct++;
    }

    return {
      loss: totalLoss / points.length,
      accuracy: correct / points.length,
    };
  }

  evaluateBoth(train: DatasetPoint[], test: DatasetPoint[]): DualMetrics {
    const tr = this.evaluateSet(train);
    const te = test.length > 0 ? this.evaluateSet(test) : tr;
    return {
      trainLoss: tr.loss,
      testLoss: te.loss,
      trainAcc: tr.accuracy,
      testAcc: te.accuracy,
    };
  }

  /** Executes one epoch (using mini-batches for smoother spiral convergence) */
  trainEpoch(
    train: DatasetPoint[],
    test: DatasetPoint[],
    learningRate = 0.05,
    batchSize = 10,
    momentum = 0.8
  ): DualMetrics {
    if (train.length === 0) {
      return { trainLoss: 0, testLoss: 0, trainAcc: 0, testAcc: 0 };
    }

    const effectiveBatch = Math.max(1, Math.min(train.length, batchSize));
    const stepsPerEpoch = Math.max(1, Math.ceil(train.length / effectiveBatch));

    for (let step = 0; step < stepsPerEpoch; step++) {
      const batch: DatasetPoint[] = [];
      for (let k = 0; k < effectiveBatch; k++) {
        batch.push(train[(this.batchCursor + k) % train.length]);
      }
      this.batchCursor = (this.batchCursor + effectiveBatch) % train.length;
      this.applyBatchUpdate(batch, learningRate, momentum);
    }

    this.epoch++;
    return this.evaluateBoth(train, test);
  }

  private applyBatchUpdate(batch: DatasetPoint[], learningRate: number, momentum: number) {
    const numLayers = this.weights.length;
    const n = batch.length;

    const gW: number[][][] = this.weights.map((m) =>
      m.map((row) => new Array<number>(row.length).fill(0))
    );
    const gB: number[][] = this.biases.map((b) => new Array<number>(b.length).fill(0));

    for (const p of batch) {
      const input = extractFeatures(p.x1, p.x2, this.config.features);
      const { zs, as } = this.forwardRaw(input);

      // Output layer delta (BCE + Sigmoid => dL/dz = prob - label)
      let deltas = [as[numLayers][0] - p.label];

      for (let l = numLayers - 1; l >= 0; l--) {
        const prevA = as[l];
        const wMat = this.weights[l];
        const nOut = wMat.length;
        const nIn = prevA.length;

        for (let j = 0; j < nOut; j++) {
          const dj = deltas[j];
          gB[l][j] += dj;
          for (let i = 0; i < nIn; i++) {
            gW[l][j][i] += dj * prevA[i];
          }
        }

        if (l > 0) {
          const nextDeltas = new Array<number>(nIn).fill(0);
          for (let i = 0; i < nIn; i++) {
            let err = 0;
            for (let j = 0; j < nOut; j++) {
              err += wMat[j][i] * deltas[j];
            }
            nextDeltas[i] =
              err * activateDerivFromOutput(as[l][i], zs[l - 1][i], this.config.activation);
          }
          deltas = nextDeltas;
        }
      }
    }

    const { regularization, regRate } = this.config;

    for (let l = 0; l < numLayers; l++) {
      const nOut = this.weights[l].length;
      const nIn = this.weights[l][0].length;
      for (let j = 0; j < nOut; j++) {
        const biasGrad = gB[l][j] / n;
        this.vBiases[l][j] = momentum * this.vBiases[l][j] - learningRate * biasGrad;
        this.biases[l][j] += this.vBiases[l][j];

        for (let i = 0; i < nIn; i++) {
          const w = this.weights[l][j][i];
          let regGrad = 0;
          if (regularization === 'L2') {
            regGrad = regRate * w;
          } else if (regularization === 'L1') {
            regGrad = regRate * (w > 0 ? 1 : w < 0 ? -1 : 0);
          }
          const grad = gW[l][j][i] / n + regGrad;
          this.vWeights[l][j][i] = momentum * this.vWeights[l][j][i] - learningRate * grad;
          this.weights[l][j][i] += this.vWeights[l][j][i];
        }
      }
    }
  }
}
