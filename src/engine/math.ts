export type ActivationName = 'linear' | 'step' | 'sigmoid' | 'tanh' | 'relu';

export interface ActivationMeta {
  name: ActivationName;
  label: string;
  formula: string;
  derivativeFormula: string;
  description: string;
  fn: (z: number) => number;
  derivative: (z: number) => number;
}

export const sigmoid = (z: number): number => 1 / (1 + Math.exp(-Math.max(-50, Math.min(50, z))));

export const ACTIVATIONS: Record<ActivationName, ActivationMeta> = {
  linear: {
    name: 'linear',
    label: 'Linear',
    formula: 'f(z) = z',
    derivativeFormula: "f'(z) = 1",
    description: 'Não dobra o espaço. Empilhar camadas lineares equivale a uma única camada linear.',
    fn: (z) => z,
    derivative: () => 1,
  },
  step: {
    name: 'step',
    label: 'Degrau (Step)',
    formula: 'f(z) = 1 se z ≥ 0, senão 0',
    derivativeFormula: "f'(z) = 0 (quase sempre)",
    description: 'Usada no Perceptron clássico. Derivada zero impede o aprendizado via gradiente.',
    fn: (z) => (z >= 0 ? 1 : 0),
    derivative: () => 0,
  },
  sigmoid: {
    name: 'sigmoid',
    label: 'Sigmoid',
    formula: 'σ(z) = 1 / (1 + e⁻ᶻ)',
    derivativeFormula: "σ'(z) = σ(z)(1 - σ(z))",
    description: 'Comprime qualquer valor entre 0 e 1 (ótimo para probabilidades). Satura nos extremos.',
    fn: sigmoid,
    derivative: (z) => {
      const s = sigmoid(z);
      return s * (1 - s);
    },
  },
  tanh: {
    name: 'tanh',
    label: 'Tanh',
    formula: 'tanh(z) = (eᶻ - e⁻ᶻ) / (eᶻ + e⁻ᶻ)',
    derivativeFormula: "tanh'(z) = 1 - tanh²(z)",
    description: 'Centrada em zero (-1 a +1), facilitando a convergência em comparação à Sigmoid.',
    fn: (z) => Math.tanh(z),
    derivative: (z) => {
      const t = Math.tanh(z);
      return 1 - t * t;
    },
  },
  relu: {
    name: 'relu',
    label: 'ReLU',
    formula: 'ReLU(z) = max(0, z)',
    derivativeFormula: "ReLU'(z) = 1 se z > 0, senão 0",
    description: 'Padrão moderno em Deep Learning: rápida, não satura para valores positivos e evita gradientes sumindo.',
    fn: (z) => Math.max(0, z),
    derivative: (z) => (z > 0 ? 1 : 0),
  },
};

// ============================================================================
// Perceptron
// ============================================================================

export type DatasetName = 'AND' | 'OR' | 'XOR';

export interface DataPoint {
  x1: number;
  x2: number;
  label: 0 | 1;
}

export const DATASETS: Record<DatasetName, DataPoint[]> = {
  AND: [
    { x1: 0, x2: 0, label: 0 },
    { x1: 0, x2: 1, label: 0 },
    { x1: 1, x2: 0, label: 0 },
    { x1: 1, x2: 1, label: 1 },
  ],
  OR: [
    { x1: 0, x2: 0, label: 0 },
    { x1: 0, x2: 1, label: 1 },
    { x1: 1, x2: 0, label: 1 },
    { x1: 1, x2: 1, label: 1 },
  ],
  XOR: [
    { x1: 0, x2: 0, label: 0 },
    { x1: 0, x2: 1, label: 1 },
    { x1: 1, x2: 0, label: 1 },
    { x1: 1, x2: 1, label: 0 },
  ],
};

export function perceptronForward(x1: number, x2: number, w1: number, w2: number, bias: number) {
  const z = w1 * x1 + w2 * x2 + bias;
  const output: 0 | 1 = z >= 0 ? 1 : 0;
  return { z, output };
}

export function evaluatePerceptron(dataset: DatasetName, w1: number, w2: number, bias: number) {
  const points = DATASETS[dataset];
  const predictions = points.map((point) => {
    const { z, output } = perceptronForward(point.x1, point.x2, w1, w2, bias);
    return {
      point,
      z,
      pred: output,
      isCorrect: output === point.label,
    };
  });
  const correct = predictions.filter((p) => p.isCorrect).length;
  return {
    predictions,
    correct,
    total: points.length,
    accuracy: correct / points.length,
  };
}

// ============================================================================
// MLP 2-2-1 (Forward Pass & XOR Decision Boundary)
// ============================================================================

export interface MLPWeights {
  w11: number;
  w12: number;
  b1: number;
  w21: number;
  w22: number;
  b2: number;
  v1: number;
  v2: number;
  bOut: number;
}

export const XOR_MLP_WEIGHTS: MLPWeights = {
  // Hidden neuron 1: activates when x1 + x2 > 0.5 (OR-like)
  w11: 2,
  w12: 2,
  b1: -1,
  // Hidden neuron 2: activates when x1 + x2 > 1.5 (AND-like)
  w21: 2,
  w22: 2,
  b2: -3,
  // Output neuron: combines h1 and subtracts h2
  v1: 4,
  v2: -12,
  bOut: -2,
};

export function mlpForward(
  x1: number,
  x2: number,
  weights: MLPWeights = XOR_MLP_WEIGHTS,
  useNonLinearity = true
) {
  const z1 = weights.w11 * x1 + weights.w12 * x2 + weights.b1;
  const z2 = weights.w21 * x1 + weights.w22 * x2 + weights.b2;

  const h1 = useNonLinearity ? ACTIVATIONS.relu.fn(z1) : z1;
  const h2 = useNonLinearity ? ACTIVATIONS.relu.fn(z2) : z2;

  const zOut = weights.v1 * h1 + weights.v2 * h2 + weights.bOut;
  const prob = sigmoid(zOut);
  const pred: 0 | 1 = prob >= 0.5 ? 1 : 0;

  return { z1, z2, h1, h2, zOut, prob, pred };
}

export function evaluateMLPXOR(useNonLinearity = true, weights: MLPWeights = XOR_MLP_WEIGHTS) {
  const points = DATASETS.XOR;
  const results = points.map((point) => {
    const out = mlpForward(point.x1, point.x2, weights, useNonLinearity);
    return {
      point,
      ...out,
      isCorrect: out.pred === point.label,
    };
  });
  const correct = results.filter((r) => r.isCorrect).length;
  return {
    results,
    correct,
    total: points.length,
    accuracy: correct / points.length,
  };
}

// ============================================================================
// Gradient Descent
// ============================================================================

export type LossLandscape = 'convex' | 'nonconvex';

export function lossFn(w: number, landscape: LossLandscape = 'convex'): number {
  if (landscape === 'convex') {
    return 0.45 * Math.pow(w - 1.4, 2) + 0.35;
  }
  // Non-convex landscape with local minimum around -1.6 and global minimum around +1.5
  return 0.12 * Math.pow(w, 4) - 0.65 * Math.pow(w, 2) - 0.2 * w + 1.65;
}

export function lossGrad(w: number, landscape: LossLandscape = 'convex'): number {
  if (landscape === 'convex') {
    return 0.9 * (w - 1.4);
  }
  return 0.48 * Math.pow(w, 3) - 1.3 * w - 0.2;
}

export function gradientDescentStep(
  w: number,
  learningRate: number,
  landscape: LossLandscape = 'convex'
) {
  const grad = lossGrad(w, landscape);
  const nextW = w - learningRate * grad;
  const clampedW = Math.max(-4.5, Math.min(4.5, nextW));
  return {
    grad,
    nextW: clampedW,
    diverged: Math.abs(nextW) > 4.5,
    loss: lossFn(clampedW, landscape),
  };
}

// ============================================================================
// Backpropagation (1-1-1 mini network for crystal-clear chain rule)
// ============================================================================

export interface BackpropState {
  x: number;
  yTarget: number;
  w1: number;
  b1: number;
  w2: number;
  b2: number;
}

export interface BackpropTrace {
  // Forward
  z1: number;
  a1: number;
  z2: number;
  yHat: number;
  loss: number;
  // Backward (chain rule)
  dL_dyHat: number;
  dyHat_dz2: number;
  dL_dz2: number;
  dL_dw2: number;
  dL_db2: number;
  dL_da1: number;
  da1_dz1: number;
  dL_dz1: number;
  dL_dw1: number;
  dL_db1: number;
}

export const INITIAL_BACKPROP_STATE: BackpropState = {
  x: 1.0,
  yTarget: 0.9,
  w1: 0.6,
  b1: 0.1,
  w2: -0.8,
  b2: 0.2,
};

export function computeBackprop(state: BackpropState): BackpropTrace {
  const { x, yTarget, w1, b1, w2, b2 } = state;

  // Forward pass
  const z1 = w1 * x + b1;
  const a1 = sigmoid(z1);
  const z2 = w2 * a1 + b2;
  const yHat = sigmoid(z2);
  const loss = 0.5 * Math.pow(yHat - yTarget, 2);

  // Backward pass (Chain Rule)
  const dL_dyHat = yHat - yTarget;
  const dyHat_dz2 = yHat * (1 - yHat);
  const dL_dz2 = dL_dyHat * dyHat_dz2;

  const dL_dw2 = dL_dz2 * a1;
  const dL_db2 = dL_dz2;

  const dL_da1 = dL_dz2 * w2;
  const da1_dz1 = a1 * (1 - a1);
  const dL_dz1 = dL_da1 * da1_dz1;

  const dL_dw1 = dL_dz1 * x;
  const dL_db1 = dL_dz1;

  return {
    z1,
    a1,
    z2,
    yHat,
    loss,
    dL_dyHat,
    dyHat_dz2,
    dL_dz2,
    dL_dw2,
    dL_db2,
    dL_da1,
    da1_dz1,
    dL_dz1,
    dL_dw1,
    dL_db1,
  };
}

export function applyBackpropStep(state: BackpropState, learningRate = 0.8): BackpropState {
  const trace = computeBackprop(state);
  return {
    ...state,
    w1: Number((state.w1 - learningRate * trace.dL_dw1).toFixed(4)),
    b1: Number((state.b1 - learningRate * trace.dL_db1).toFixed(4)),
    w2: Number((state.w2 - learningRate * trace.dL_dw2).toFixed(4)),
    b2: Number((state.b2 - learningRate * trace.dL_db2).toFixed(4)),
  };
}
