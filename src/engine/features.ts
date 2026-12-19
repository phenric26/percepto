export type FeatureKey = 'x1' | 'x2' | 'x1sq' | 'x2sq' | 'x1x2' | 'sinX1' | 'sinX2';

export interface FeatureDef {
  key: FeatureKey;
  label: string;
  formula: string;
  hint: string;
  compute: (x1: number, x2: number) => number;
}

export const FEATURES: FeatureDef[] = [
  {
    key: 'x1',
    label: 'x₁',
    formula: 'x₁',
    hint: 'Coordenada horizontal original',
    compute: (x1) => x1,
  },
  {
    key: 'x2',
    label: 'x₂',
    formula: 'x₂',
    hint: 'Coordenada vertical original',
    compute: (_, x2) => x2,
  },
  {
    key: 'x1sq',
    label: 'x₁²',
    formula: 'x₁²',
    hint: 'Distância ao quadrado no eixo horizontal (ajuda em círculos)',
    compute: (x1) => x1 * x1,
  },
  {
    key: 'x2sq',
    label: 'x₂²',
    formula: 'x₂²',
    hint: 'Distância ao quadrado no eixo vertical (ajuda em círculos)',
    compute: (_, x2) => x2 * x2,
  },
  {
    key: 'x1x2',
    label: 'x₁·x₂',
    formula: 'x₁·x₂',
    hint: 'Produto das coordenadas (resolve XOR em 1 camada)',
    compute: (x1, x2) => x1 * x2,
  },
  {
    key: 'sinX1',
    label: 'sin(x₁)',
    formula: 'sin(π·x₁)',
    hint: 'Onda periódica horizontal (ajuda em espirais)',
    compute: (x1) => Math.sin(Math.PI * x1),
  },
  {
    key: 'sinX2',
    label: 'sin(x₂)',
    formula: 'sin(π·x₂)',
    hint: 'Onda periódica vertical (ajuda em espirais)',
    compute: (_, x2) => Math.sin(Math.PI * x2),
  },
];

export const DEFAULT_FEATURES: FeatureKey[] = ['x1', 'x2'];

export function getFeatureDef(key: FeatureKey): FeatureDef {
  return FEATURES.find((f) => f.key === key) ?? FEATURES[0];
}

export function extractFeatures(x1: number, x2: number, activeKeys: FeatureKey[]): number[] {
  return activeKeys.map((k) => getFeatureDef(k).compute(x1, x2));
}
