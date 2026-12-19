export type Matrix2D = number[][];

export interface ConvOptions {
  padding?: number;
  stride?: number;
  dilation?: number;
  bias?: number;
}

export interface KernelPreset {
  id: string;
  name: string;
  shortDesc: string;
  weights: Matrix2D;
}

export interface ImagePreset {
  id: string;
  name: string;
  grid: Matrix2D;
}

/**
 * Universal output size formula (vdumoulin/conv_arithmetic):
 *   k' = k + (k - 1) * (d - 1)
 *   o  = floor((i + 2*p - k') / s) + 1
 */
export function convOutputSize(
  inputSize: number,
  kernelSize: number,
  padding = 0,
  stride = 1,
  dilation = 1,
): number {
  const effectiveKernel = kernelSize + (kernelSize - 1) * (dilation - 1);
  return Math.floor((inputSize + 2 * padding - effectiveKernel) / stride) + 1;
}

export function pad2d(input: Matrix2D, padding: number): Matrix2D {
  if (padding <= 0) return input.map((row) => [...row]);
  const h = input.length;
  const w = input[0].length;
  const outH = h + 2 * padding;
  const outW = w + 2 * padding;
  const result: Matrix2D = Array.from({ length: outH }, () => Array(outW).fill(0));
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      result[r + padding][c + padding] = input[r][c];
    }
  }
  return result;
}

export function conv2d(input: Matrix2D, kernel: Matrix2D, options: ConvOptions = {}): Matrix2D {
  const padding = options.padding ?? 0;
  const stride = options.stride ?? 1;
  const dilation = options.dilation ?? 1;
  const bias = options.bias ?? 0;

  const padded = pad2d(input, padding);
  const inH = input.length;
  const inW = input[0].length;
  const kH = kernel.length;
  const kW = kernel[0].length;

  const outH = convOutputSize(inH, kH, padding, stride, dilation);
  const outW = convOutputSize(inW, kW, padding, stride, dilation);

  const output: Matrix2D = Array.from({ length: Math.max(0, outH) }, () =>
    Array(Math.max(0, outW)).fill(0),
  );

  for (let r = 0; r < outH; r++) {
    for (let c = 0; c < outW; c++) {
      let sum = bias;
      for (let kr = 0; kr < kH; kr++) {
        for (let kc = 0; kc < kW; kc++) {
          const ir = r * stride + kr * dilation;
          const ic = c * stride + kc * dilation;
          sum += padded[ir][ic] * kernel[kr][kc];
        }
      }
      output[r][c] = Number(sum.toFixed(4));
    }
  }
  return output;
}

export function applyReLU2d(matrix: Matrix2D): Matrix2D {
  return matrix.map((row) => row.map((v) => (v > 0 ? v : 0)));
}

export function maxPool2d(matrix: Matrix2D, size = 2, stride = 2): Matrix2D {
  const h = matrix.length;
  const w = matrix[0].length;
  const outH = Math.floor((h - size) / stride) + 1;
  const outW = Math.floor((w - size) / stride) + 1;
  const result: Matrix2D = Array.from({ length: Math.max(0, outH) }, () =>
    Array(Math.max(0, outW)).fill(0),
  );
  for (let r = 0; r < outH; r++) {
    for (let c = 0; c < outW; c++) {
      let maxVal = -Infinity;
      for (let pr = 0; pr < size; pr++) {
        for (let pc = 0; pc < size; pc++) {
          const v = matrix[r * stride + pr][c * stride + pc];
          if (v > maxVal) maxVal = v;
        }
      }
      result[r][c] = maxVal;
    }
  }
  return result;
}

/**
 * Numerically stable Softmax: subtracts max(logits) before exp().
 */
export function softmax(logits: number[]): number[] {
  if (logits.length === 0) return [];
  const maxLogit = Math.max(...logits);
  const exps = logits.map((z) => Math.exp(z - maxLogit));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sumExp);
}

export const PRESET_KERNELS: KernelPreset[] = [
  {
    id: 'edge-vertical',
    name: 'Borda Vertical',
    shortDesc: 'Acende quando há contraste entre esquerda e direita.',
    weights: [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ],
  },
  {
    id: 'edge-horizontal',
    name: 'Borda Horizontal',
    shortDesc: 'Acende quando há contraste entre cima e baixo.',
    weights: [
      [1, 1, 1],
      [0, 0, 0],
      [-1, -1, -1],
    ],
  },
  {
    id: 'sobel-x',
    name: 'Sobel X',
    shortDesc: 'Detecta bordas verticais dando peso extra ao centro (2 e −2).',
    weights: [
      [1, 0, -1],
      [2, 0, -2],
      [1, 0, -1],
    ],
  },
  {
    id: 'sharpen',
    name: 'Nitidez (Sharpen)',
    shortDesc: 'Realça o pixel central subtraindo os vizinhos imediatos.',
    weights: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ],
  },
  {
    id: 'blur',
    name: 'Suavização (Blur)',
    shortDesc: 'Tira a média da vizinhança 3×3 para reduzir ruído.',
    weights: [
      [0.11, 0.11, 0.11],
      [0.11, 0.12, 0.11],
      [0.11, 0.11, 0.11],
    ],
  },
  {
    id: 'identity',
    name: 'Identidade',
    shortDesc: 'Copia o pixel central sem alterar a imagem.',
    weights: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
  },
];

export const PRESET_IMAGES_8X8: ImagePreset[] = [
  {
    id: 'square',
    name: 'Quadrado',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 1, 1, 0, 0],
      [0, 0, 1, 1, 1, 1, 0, 0],
      [0, 0, 1, 1, 1, 1, 0, 0],
      [0, 0, 1, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 'vertical-line',
    name: 'Linha Vertical',
    grid: [
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
    ],
  },
  {
    id: 'horizontal-line',
    name: 'Linha Horizontal',
    grid: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: 'cross',
    name: 'Cruz',
    grid: [
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
    ],
  },
  {
    id: 'diagonal',
    name: 'Diagonal',
    grid: [
      [1, 1, 0, 0, 0, 0, 0, 0],
      [1, 1, 1, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 1, 1, 1],
      [0, 0, 0, 0, 0, 0, 1, 1],
    ],
  },
  {
    id: 'digit-7',
    name: 'Dígito "7" (MNIST)',
    grid: [
      [0, 1, 1, 1, 1, 1, 1, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 1, 1, 0],
      [0, 0, 0, 0, 1, 1, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
    ],
  },
  {
    id: 'digit-3',
    name: 'Dígito "3" (MNIST)',
    grid: [
      [0, 0, 1, 1, 1, 1, 0, 0],
      [0, 1, 0, 0, 0, 1, 1, 0],
      [0, 0, 0, 0, 0, 1, 1, 0],
      [0, 0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 0],
      [0, 0, 0, 0, 0, 1, 1, 0],
      [0, 1, 0, 0, 0, 1, 1, 0],
      [0, 0, 1, 1, 1, 1, 0, 0],
    ],
  },
];
