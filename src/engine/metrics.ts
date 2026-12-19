export interface ConfusionMetrics {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  total: number;
}

export function computeConfusionMatrix(
  probs: number[],
  labels: (0 | 1)[],
  threshold = 0.5
): ConfusionMetrics {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  const total = Math.min(probs.length, labels.length);
  for (let i = 0; i < total; i++) {
    const pred: 0 | 1 = probs[i] >= threshold ? 1 : 0;
    const actual = labels[i];
    if (pred === 1 && actual === 1) tp++;
    else if (pred === 1 && actual === 0) fp++;
    else if (pred === 0 && actual === 0) tn++;
    else fn++;
  }

  const accuracy = total > 0 ? (tp + tn) / total : 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return { tp, fp, tn, fn, accuracy, precision, recall, f1, total };
}

export interface DiagnosticCase {
  id: number;
  patient: string;
  signal: string;
  prob: number;
  actual: 0 | 1;
}

/**
 * Curated realistic dataset for Lesson 1.7 (Medical Screening with Sigmoid probabilities)
 * Demonstrates why changing the threshold trades Precision against Recall.
 */
export const DIAGNOSTIC_CASES: DiagnosticCase[] = [
  { id: 1, patient: 'Paciente A', signal: 'Biomarcador alto + febre persistente', prob: 0.94, actual: 1 },
  { id: 2, patient: 'Paciente B', signal: 'Biomarcador elevado + histórico familiar', prob: 0.86, actual: 1 },
  { id: 3, patient: 'Paciente C', signal: 'Exame de imagem inconclusivo + dor', prob: 0.78, actual: 1 },
  { id: 4, patient: 'Paciente D', signal: 'Inflamação leve (causa benigna)', prob: 0.71, actual: 0 },
  { id: 5, patient: 'Paciente E', signal: 'Sintomas moderados e atípicos', prob: 0.62, actual: 1 },
  { id: 6, patient: 'Paciente F', signal: 'Alteração pós-treino intenso', prob: 0.54, actual: 0 },
  { id: 7, patient: 'Paciente G', signal: 'Quadro inicial silencioso', prob: 0.43, actual: 1 },
  { id: 8, patient: 'Paciente H', signal: 'Exame limítrofe normal', prob: 0.37, actual: 0 },
  { id: 9, patient: 'Paciente I', signal: 'Caso assintomático precoce', prob: 0.28, actual: 1 },
  { id: 10, patient: 'Paciente J', signal: 'Valores de rotina normais', prob: 0.19, actual: 0 },
  { id: 11, patient: 'Paciente K', signal: 'Todos os índices estáveis', prob: 0.12, actual: 0 },
  { id: 12, patient: 'Paciente L', signal: 'Check-up sem alterações', prob: 0.06, actual: 0 },
];
