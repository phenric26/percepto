import { Lesson } from '../types/curriculum';
import { Locale } from '../i18n/ui';

export interface DirectLabItem {
  lessonId: string;
  moduleNumber: number;
  title: { pt: string; en: string };
  summary: { pt: string; en: string };
  tag: { pt: string; en: string };
  duration: string;
}

export const DIRECT_LABS: DirectLabItem[] = [
  {
    lessonId: 'perceptron',
    moduleNumber: 1,
    title: {
      pt: 'Perceptron & Fronteira Linear (OR / AND / XOR)',
      en: 'Perceptron & Linear Boundary (OR / AND / XOR)',
    },
    summary: {
      pt: 'Arraste w₁, w₂ e bias para girar e deslocar o corte reto até encontrar o muro do XOR.',
      en: 'Drag w₁, w₂, and bias to rotate and shift the linear cut until you hit the XOR wall.',
    },
    tag: { pt: 'Simulador', en: 'Simulator' },
    duration: '5 min',
  },
  {
    lessonId: 'sandbox',
    moduleNumber: 1,
    title: {
      pt: 'Playground 2D ao Vivo (MLP, Features & Overfitting)',
      en: 'Live 2D Playground (MLP, Features & Overfitting)',
    },
    summary: {
      pt: 'Desenhe pontos, ligue x₁²/x₂², ajuste L1/L2 e acompanhe a Loss de Treino vs. Teste.',
      en: 'Plot points, toggle x₁²/x₂², tune L1/L2, and watch Train vs. Test Loss live.',
    },
    tag: { pt: 'Laboratório', en: 'Lab' },
    duration: '8 min',
  },
  {
    lessonId: 'cnn-lab',
    moduleNumber: 2,
    title: {
      pt: 'CNN Desenhável 8×8 (Filtros, ReLU & MaxPool)',
      en: 'Drawable 8×8 CNN (Kernels, ReLU & MaxPool)',
    },
    summary: {
      pt: 'Pinte pixels, edite os 9 pesos do kernel 3×3 e inspecione cada célula do mapa de saída.',
      en: 'Paint pixels, edit all 9 weights of a 3×3 kernel, and inspect each output map cell.',
    },
    tag: { pt: 'Laboratório', en: 'Lab' },
    duration: '7 min',
  },
  {
    lessonId: 'seq-lab',
    moduleNumber: 3,
    title: {
      pt: 'Tokenizador BPE ao Vivo & Analogias Word2Vec',
      en: 'Live BPE Tokenizer & Word2Vec Analogies',
    },
    summary: {
      pt: 'Digite qualquer texto em PT-BR para ver fusões BPE e teste aritmética de vetores por cosseno.',
      en: 'Type any text to watch BPE merges live and test vector arithmetic via cosine similarity.',
    },
    tag: { pt: 'Laboratório', en: 'Lab' },
    duration: '6 min',
  },
  {
    lessonId: 'transformer-lab',
    moduleNumber: 4,
    title: {
      pt: 'Self-Attention Q·K·V, Temperatura & Máscara Causal',
      en: 'Self-Attention Q·K·V, Temperature & Causal Mask',
    },
    summary: {
      pt: 'Passe o mouse nos tokens para acender arcos de atenção, alternar cabeças e bloquear o futuro.',
      en: 'Hover tokens to light up attention arcs, switch heads, and mask future tokens.',
    },
    tag: { pt: 'Laboratório', en: 'Lab' },
    duration: '6 min',
  },
  {
    lessonId: 'rag-context',
    moduleNumber: 5,
    title: {
      pt: 'Armadilha de Negação no RAG & Janela de Contexto',
      en: 'RAG Negation Trap & Context Window',
    },
    summary: {
      pt: 'Veja por que busca por cosseno falha em negações e teste chunking e recuperação ao vivo.',
      en: 'See why cosine search trips on negation and test chunking and retrieval live.',
    },
    tag: { pt: 'Diagnóstico', en: 'Diagnostic' },
    duration: '9 min',
  },
  {
    lessonId: 'mini-gpt',
    moduleNumber: 5,
    title: {
      pt: 'Mini-GPT Treinável no Navegador (+ .ipynb)',
      en: 'Trainable Mini-GPT in the Browser (+ .ipynb)',
    },
    summary: {
      pt: 'Treine um modelo autoregressivo real passo a passo, gere texto e baixe o notebook PyTorch.',
      en: 'Train a real autoregressive model step by step, sample text, and download the PyTorch notebook.',
    },
    tag: { pt: 'Capstone', en: 'Capstone' },
    duration: '12 min',
  },
];

const DIAGNOSTIC_IDS = new Set(['debugging', 'threshold', 'rag-context', 'llm-sampling']);
const LAB_IDS = new Set(['sandbox', 'cnn-lab', 'seq-lab', 'transformer-lab']);
const SIMULATOR_IDS = new Set([
  'perceptron',
  'activation',
  'mlp',
  'gradient-descent',
  'backprop',
]);

export function getLessonInteractionKind(lesson: Lesson, locale: Locale): string {
  if (lesson.id === 'mini-gpt') {
    return 'Capstone';
  }
  if (LAB_IDS.has(lesson.id)) {
    return locale === 'pt' ? 'Laboratório' : 'Lab';
  }
  if (DIAGNOSTIC_IDS.has(lesson.id)) {
    return locale === 'pt' ? 'Diagnóstico' : 'Diagnostic';
  }
  if (SIMULATOR_IDS.has(lesson.id)) {
    return locale === 'pt' ? 'Simulador' : 'Simulator';
  }
  return locale === 'pt' ? 'Interativa' : 'Interactive';
}
