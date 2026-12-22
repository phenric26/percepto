export type VisualizerType =
  | 'perceptron'
  | 'activation'
  | 'mlp'
  | 'gradient-descent'
  | 'backprop'
  | 'bce'
  | 'feature-engineering'
  | 'regularization'
  | 'optimizers'
  | 'weight-init'
  | 'lr-schedules'
  | 'debugging'
  | 'image-tensors'
  | 'conv2d'
  | 'conv-arithmetic'
  | 'receptive-field'
  | 'pooling-softmax'
  | 'cnn-arch'
  | 'resnet'
  | 'transfer-learning'
  | 'cnn-lab'
  | 'bpe-tokenization'
  | 'embeddings'
  | 'cosine-word2vec'
  | 'positional-encoding'
  | 'rnn'
  | 'lstm'
  | 'seq-lab'
  | 'self-attention'
  | 'qkv'
  | 'multi-head'
  | 'transformer-block'
  | 'transformer-lab'
  | 'llm-sampling'
  | 'kv-cache'
  | 'fine-tuning-sft'
  | 'lora'
  | 'quantization'
  | 'context-window'
  | 'rag-context'
  | 'mini-gpt-lab'
  | 'sandbox'
  | 'generalization';

export interface LessonMission {
  id: string;
  objective: string;
}

export interface LessonPrediction {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FiveBlockContent {
  /** Bloco 1: Contexto e a dor que o conceito resolve (Teoria pura) */
  context: string[];
  /** Bloco 2: Anatomia Visual (SVG inline) */
  anatomyType: VisualizerType;
  anatomyCaption: string;
  /** Bloco 3: Ponte Teórica (Matemática e intuição) */
  equation?: string;
  theory: string[];
  /** Bloco 4: Exemplo Guiado (Conta na mão) */
  guidedExample: {
    title: string;
    intro?: string;
    interactiveDemo?:
      | 'perceptron-walkthrough'
      | 'activation-lamps'
      | 'mlp-walkthrough'
      | 'gradient-walkthrough'
      | 'backprop-walkthrough'
      | 'bce-walkthrough'
      | 'feature-eng-walkthrough'
      | 'overfitting-walkthrough'
      | 'optimizers-walkthrough'
      | 'weight-init-walkthrough'
      | 'lr-schedule-walkthrough'
      | 'debugging-walkthrough'
      | 'image-tensor-walkthrough'
      | 'conv2d-walkthrough'
      | 'conv-arithmetic-walkthrough'
      | 'receptive-field-walkthrough'
      | 'pooling-softmax-walkthrough'
      | 'cnn-arch-walkthrough'
      | 'resnet-walkthrough'
      | 'transfer-learning-walkthrough'
      | 'bpe-walkthrough'
      | 'embedding-walkthrough'
      | 'cosine-walkthrough'
      | 'positional-walkthrough'
      | 'rnn-walkthrough'
      | 'lstm-walkthrough'
      | 'attention-context-walkthrough'
      | 'qkv-walkthrough'
      | 'multi-head-walkthrough'
      | 'transformer-block-walkthrough'
      | 'encoder-decoder-walkthrough'
      | 'sampling-walkthrough'
      | 'kv-cache-walkthrough'
      | 'sft-walkthrough'
      | 'lora-walkthrough'
      | 'quantization-walkthrough'
      | 'context-window-walkthrough'
      | 'rag-walkthrough';
    dictionary?: string[];
    calculations: string[];
    cases?: {
      label: string;
      formula: string;
      outcome: string;
      outcomeTone?: 'positive' | 'negative' | 'neutral';
      note: string;
    }[];
    groups?: {
      heading: string;
      description: string;
      cases: {
        label: string;
        formula: string;
        outcome: string;
        outcomeTone?: 'positive' | 'negative' | 'neutral';
        note: string;
        visualBar?: {
          label: string;
          pct: number;
          tone?: 'positive' | 'negative' | 'neutral';
        };
      }[];
    }[];
  };
  /** Bloco 5: Ponte com o Gráfico e o Simulador (opcional quando o demo já está no Bloco 4) */
  simulatorBridge?: string;
}

export interface LessonStep {
  id: string;
  title: string;
  body: string;
  /** Hide the bottom visualizer stage on this step when the interactive demo is inline */
  hideVisualizer?: boolean;
  /** Optional structured 5-block pedagogical flow (AGENTS.md) */
  blocks?: FiveBlockContent;
  callout?: {
    type: 'intuition' | 'warning' | 'challenge';
    title: string;
    text: string;
  };
  realWorldExample?: {
    title: string;
    text: string;
  };
  mission?: LessonMission;
  prediction?: LessonPrediction;
  /** 1-indexed line numbers in lesson.pytorchCode highlighted during this step */
  codeHighlight?: number[];
  /** Optional preset passed to the visualizer when entering this step */
  preset?: Record<string, unknown>;
}

export interface Lesson {
  id: string;
  moduleId: string;
  number: string;
  title: string;
  subtitle: string;
  duration: string;
  visualizer: VisualizerType;
  pytorchCode?: string[];
  steps: LessonStep[];
}

export interface Module {
  id: string;
  number: number;
  volume?: 1 | 2 | 3;
  title: string;
  description: string;
  status: 'available' | 'coming-soon';
  topics: string[];
  lessons: Lesson[];
}
