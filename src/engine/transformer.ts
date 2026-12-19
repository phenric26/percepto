export type Matrix = number[][];

export interface AttentionOptions {
  /** Divide raw dot-product scores by sqrt(d_k). Defaults to true. */
  scale?: boolean;
  /** Mask future positions (j > i) with -Infinity before Softmax. Defaults to false. */
  causal?: boolean;
  /** Softmax temperature (> 0). Lower = sharper, higher = flatter. Defaults to 1. */
  temperature?: number;
}

export interface AttentionResult {
  rawScores: Matrix;
  scaledScores: Matrix;
  maskedScores: Matrix;
  weights: Matrix;
  output: Matrix;
  dk: number;
  scaleFactor: number;
}

export interface AttentionHeadPreset {
  id: string;
  label: string;
  focus: string;
  description: string;
  Q: Matrix;
  K: Matrix;
  V: Matrix;
}

export interface SentenceAttentionPreset {
  id: string;
  label: string;
  sentence: string;
  tokens: string[];
  meaningHint?: string;
  meaningDims?: [string, string];
  heads: AttentionHeadPreset[];
}

export function transpose(A: Matrix): Matrix {
  if (A.length === 0) return [];
  const rows = A.length;
  const cols = A[0].length;
  const out: Matrix = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out[c][r] = A[r][c];
    }
  }
  return out;
}

export function matMul(A: Matrix, B: Matrix): Matrix {
  const rowsA = A.length;
  const colsA = A[0]?.length ?? 0;
  const colsB = B[0]?.length ?? 0;
  const out: Matrix = Array.from({ length: rowsA }, () => new Array(colsB).fill(0));
  for (let i = 0; i < rowsA; i++) {
    for (let j = 0; j < colsB; j++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += A[i][k] * B[k][j];
      }
      out[i][j] = sum;
    }
  }
  return out;
}

export function applyCausalMask(scores: Matrix): Matrix {
  return scores.map((row, i) => row.map((val, j) => (j > i ? -Infinity : val)));
}

export function softmaxRow(row: number[], temperature = 1): number[] {
  const temp = Math.max(0.05, temperature);
  const scaled = row.map((v) => (Number.isFinite(v) ? v / temp : -Infinity));
  const maxVal = scaled.reduce((m, v) => (v > m ? v : m), -Infinity);
  if (!Number.isFinite(maxVal)) {
    return row.map(() => 0);
  }
  const exps = scaled.map((v) => (v === -Infinity ? 0 : Math.exp(v - maxVal)));
  const sum = exps.reduce((a, b) => a + b, 0);
  return sum === 0 ? exps : exps.map((e) => e / sum);
}

export function scaledDotProductAttention(
  Q: Matrix,
  K: Matrix,
  V: Matrix,
  options: AttentionOptions = {},
): AttentionResult {
  const { scale = true, causal = false, temperature = 1 } = options;
  const dk = K[0]?.length ?? 1;
  const scaleFactor = scale ? Math.sqrt(dk) : 1;

  const rawScores = matMul(Q, transpose(K));
  const scaledScores = rawScores.map((row) => row.map((val) => val / scaleFactor));
  const maskedScores = causal ? applyCausalMask(scaledScores) : scaledScores;
  const weights = maskedScores.map((row) => softmaxRow(row, temperature));
  const output = matMul(weights, V);

  return {
    rawScores,
    scaledScores,
    maskedScores,
    weights,
    output,
    dk,
    scaleFactor,
  };
}

export function layerNorm(x: number[], eps = 1e-5): number[] {
  const n = x.length;
  if (n === 0) return [];
  const mean = x.reduce((a, b) => a + b, 0) / n;
  const variance = x.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance + eps);
  return x.map((v) => (v - mean) / std);
}

export function rmsNorm(x: number[], eps = 1e-6): number[] {
  const n = x.length;
  if (n === 0) return [];
  const meanSq = x.reduce((a, b) => a + b * b, 0) / n;
  const rms = Math.sqrt(meanSq + eps);
  return x.map((v) => v / rms);
}

export interface TransformerBlockParams {
  mhaParams: number;
  ffnParams: number;
  totalPerBlock: number;
}

/**
 * Estimates parameter count for one modern Pre-Norm Transformer block (SwiGLU FFN, no bias).
 * - Multi-Head Attention (W_q, W_k, W_v, W_o): 4 * d^2
 * - SwiGLU Feed-Forward (W_gate, W_up, W_down): 3 * r * d^2
 * Llama 3 8B (d=4096, r≈2.6): ~198M per block × 32 layers ≈ 6.3B + ~1B embeddings/head ≈ 8B.
 */
export function estimateTransformerBlockParams(
  dModel: number,
  ffnExpansion = 2.6,
): TransformerBlockParams {
  const mhaParams = 4 * dModel * dModel;
  const ffnParams = Math.round(3 * ffnExpansion * dModel * dModel);
  return {
    mhaParams,
    ffnParams,
    totalPerBlock: mhaParams + ffnParams,
  };
}

// =====================================================================
// PRESET 4.1 — Ambiguidade da palavra "banco" (praça vs. dinheiro)
// V = [eixo_natureza, eixo_financeiro]
// =====================================================================
export const BANCO_PRACA_PRESET: SentenceAttentionPreset = {
  id: 'banco-praca',
  label: 'Banco da praça',
  sentence: 'Sentei no banco da praça',
  tokens: ['Sentei', 'no', 'banco', 'da', 'praça'],
  meaningHint: 'Natureza / Assento',
  meaningDims: ['Natureza / Parque', 'Financeiro / Dinheiro'],
  heads: [
    {
      id: 'ctx',
      label: 'Contexto Semântico',
      focus: 'Desambiguar sentido',
      description: 'A palavra "banco" consulta todos os tokens e puxa forte de "praça" e "Sentei".',
      Q: [
        [2.0, 0.2], // Sentei
        [0.4, 0.4], // no
        [2.2, 2.0], // banco (neutro/ambíguo antes da atenção!)
        [0.3, 0.3], // da
        [2.4, 0.1], // praça
      ],
      K: [
        [1.8, 0.0], // Sentei
        [0.1, 0.1], // no
        [0.6, 0.6], // banco
        [0.1, 0.1], // da
        [2.5, 0.0], // praça
      ],
      V: [
        [0.75, 0.05], // Sentei
        [0.10, 0.10], // no
        [0.50, 0.50], // banco (isolado: meio a meio!)
        [0.10, 0.10], // da
        [0.98, 0.02], // praça
      ],
    },
  ],
};

export const BANCO_DINHEIRO_PRESET: SentenceAttentionPreset = {
  id: 'banco-dinheiro',
  label: 'Banco financeiro',
  sentence: 'Fui ao banco sacar dinheiro',
  tokens: ['Fui', 'ao', 'banco', 'sacar', 'dinheiro'],
  meaningHint: 'Agência / Dinheiro',
  meaningDims: ['Natureza / Parque', 'Financeiro / Dinheiro'],
  heads: [
    {
      id: 'ctx',
      label: 'Contexto Semântico',
      focus: 'Desambiguar sentido',
      description: 'O mesmo vetor inicial de "banco" agora puxa forte de "sacar" e "dinheiro".',
      Q: [
        [0.6, 0.8], // Fui
        [0.3, 0.3], // ao
        [2.2, 2.0], // banco (EXATAMENTE o mesmo vetor inicial!)
        [0.2, 2.4], // sacar
        [0.1, 2.6], // dinheiro
      ],
      K: [
        [0.2, 0.6], // Fui
        [0.1, 0.1], // ao
        [0.6, 0.6], // banco
        [0.0, 2.3], // sacar
        [0.0, 2.6], // dinheiro
      ],
      V: [
        [0.15, 0.35], // Fui
        [0.10, 0.10], // ao
        [0.50, 0.50], // banco (isolado: meio a meio!)
        [0.04, 0.92], // sacar
        [0.02, 0.98], // dinheiro
      ],
    },
  ],
};

// =====================================================================
// PRESET 4.2 — Conta feita na mão ("O gato dorme", d_k = 2)
// =====================================================================
export const QKV_WORKED_TOKENS = ['O', 'gato', 'dorme'];

export const QKV_WORKED_X: Matrix = [
  [1, 0], // O
  [0, 2], // gato
  [1, 1], // dorme
];

export const QKV_WORKED_WQ: Matrix = [
  [1, 0],
  [1, 1],
];

export const QKV_WORKED_WK: Matrix = [
  [1, 1],
  [0, 1],
];

export const QKV_WORKED_WV: Matrix = [
  [2, 0],
  [0, 1],
];

export function getWorkedQKV() {
  const Q = matMul(QKV_WORKED_X, QKV_WORKED_WQ);
  const K = matMul(QKV_WORKED_X, QKV_WORKED_WK);
  const V = matMul(QKV_WORKED_X, QKV_WORKED_WV);
  return { Q, K, V };
}

// =====================================================================
// PRESET 4.3 / 4.5 — Multi-Head & Máscara Causal ("O gato preto dorme bem")
// =====================================================================
export const MULTIHEAD_SENTENCE_PRESET: SentenceAttentionPreset = {
  id: 'gato-preto',
  label: 'O gato preto dorme bem',
  sentence: 'O gato preto dorme bem',
  tokens: ['O', 'gato', 'preto', 'dorme', 'bem'],
  heads: [
    {
      id: 'h1-grammar',
      label: 'Cabeça 1 · Gramática',
      focus: 'Quem faz a ação?',
      description:
        'A Cabeça 1 conecta adjetivo ("preto") e verbo ("dorme") de volta ao sujeito ("gato").',
      // dim 0 = sujeito/entidade, dim 1 = ação/modo
      Q: [
        [2.2, 0.2], // O -> busca substantivo
        [1.8, 0.8], // gato -> olha para si e ação
        [2.8, 0.1], // preto -> busca o sujeito que descreve
        [2.9, 0.3], // dorme -> busca quem realiza a ação
        [0.3, 2.7], // bem -> busca qual verbo modifica
      ],
      K: [
        [0.2, 0.1], // O
        [2.5, 0.2], // gato (forte chave de sujeito!)
        [0.8, 0.4], // preto
        [0.4, 2.6], // dorme (forte chave de verbo!)
        [0.1, 0.8], // bem
      ],
      V: [
        [0.1, 0.1],
        [0.9, 0.2],
        [0.5, 0.1],
        [0.2, 0.9],
        [0.1, 0.5],
      ],
    },
    {
      id: 'h2-local',
      label: 'Cabeça 2 · Contexto Local',
      focus: 'Palavras vizinhas',
      description:
        'A Cabeça 2 olha principalmente para a palavra imediatamente vizinha para capturar fluência local.',
      // 5D positional-like signature: each query points to previous neighbor (+ slight self)
      Q: [
        [2.5, 0.2, 0.0, 0.0, 0.0], // O
        [2.4, 1.0, 0.2, 0.0, 0.0], // gato -> O
        [0.4, 2.5, 0.9, 0.1, 0.0], // preto -> gato
        [0.0, 0.6, 2.4, 0.9, 0.2], // dorme -> preto
        [0.0, 0.0, 0.3, 2.6, 1.0], // bem -> dorme
      ],
      K: [
        [2.2, 0.0, 0.0, 0.0, 0.0],
        [0.0, 2.2, 0.0, 0.0, 0.0],
        [0.0, 0.0, 2.2, 0.0, 0.0],
        [0.0, 0.0, 0.0, 2.2, 0.0],
        [0.0, 0.0, 0.0, 0.0, 2.2],
      ],
      V: [
        [0.2, 0.0],
        [0.4, 0.2],
        [0.6, 0.4],
        [0.8, 0.7],
        [1.0, 0.9],
      ],
    },
  ],
};

export const LAB_PRESETS: SentenceAttentionPreset[] = [
  MULTIHEAD_SENTENCE_PRESET,
  BANCO_PRACA_PRESET,
  BANCO_DINHEIRO_PRESET,
];
