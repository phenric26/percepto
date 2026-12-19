import { lazy, Suspense, type ComponentType } from 'react';
import type { FiveBlockContent, VisualizerType } from '../../types/curriculum';

type DemoKey = NonNullable<FiveBlockContent['guidedExample']['interactiveDemo']>;

export interface VisualizerProps {
  preset?: Record<string, unknown>;
  onMissionComplete?: (missionId: string) => void;
}

const StageFallback = () => (
  <div className="flex min-h-[180px] items-center justify-center py-10 font-mono text-xs text-[#625E57]">
    Carregando demonstração interativa...
  </div>
);

const LazyTensor3DAnatomy = lazy(() =>
  import('./Tensor3DAnatomy').then((m) => ({ default: m.Tensor3DAnatomy })),
);
const LazyEmbedding3DAnatomy = lazy(() =>
  import('./Embedding3DAnatomy').then((m) => ({ default: m.Embedding3DAnatomy })),
);
const LazyQKV3DAnatomy = lazy(() =>
  import('./QKV3DAnatomy').then((m) => ({ default: m.QKV3DAnatomy })),
);
const LazyConvControl3DCard = lazy(() =>
  import('./ConvControl3DCard').then((m) => ({ default: m.ConvControl3DCard })),
);
const LazyCosineVsEuclideanCard = lazy(() =>
  import('./CosineVsEuclideanCard').then((m) => ({ default: m.CosineVsEuclideanCard })),
);
const LazyEncoderDecoder3DCard = lazy(() =>
  import('./EncoderDecoder3DCard').then((m) => ({ default: m.EncoderDecoder3DCard })),
);

const DEMO_MAP: Record<DemoKey, ComponentType> = {
  'perceptron-walkthrough': lazy(() =>
    import('./PerceptronStepWalkthrough').then((m) => ({ default: m.PerceptronStepWalkthrough })),
  ),
  'activation-lamps': lazy(() =>
    import('./AquariumDemo').then((m) => ({ default: m.AquariumDemo })),
  ),
  'mlp-walkthrough': lazy(() =>
    import('./MLPStepWalkthrough').then((m) => ({ default: m.MLPStepWalkthrough })),
  ),
  'gradient-walkthrough': lazy(() =>
    import('./GradientStepWalkthrough').then((m) => ({ default: m.GradientStepWalkthrough })),
  ),
  'backprop-walkthrough': lazy(() =>
    import('./BackpropStepWalkthrough').then((m) => ({ default: m.BackpropStepWalkthrough })),
  ),
  'bce-walkthrough': lazy(() =>
    import('./BCEStepWalkthrough').then((m) => ({ default: m.BCEStepWalkthrough })),
  ),
  'feature-eng-walkthrough': lazy(() =>
    import('./FeatureEngStepWalkthrough').then((m) => ({ default: m.FeatureEngStepWalkthrough })),
  ),
  'overfitting-walkthrough': lazy(() =>
    import('./OverfittingStepWalkthrough').then((m) => ({ default: m.OverfittingStepWalkthrough })),
  ),
  'optimizers-walkthrough': lazy(() =>
    import('./OptimizersStepWalkthrough').then((m) => ({ default: m.OptimizersStepWalkthrough })),
  ),
  'weight-init-walkthrough': lazy(() =>
    import('./WeightInitStepWalkthrough').then((m) => ({ default: m.WeightInitStepWalkthrough })),
  ),
  'lr-schedule-walkthrough': lazy(() =>
    import('./LRScheduleStepWalkthrough').then((m) => ({ default: m.LRScheduleStepWalkthrough })),
  ),
  'debugging-walkthrough': lazy(() =>
    import('./DebuggingStepWalkthrough').then((m) => ({ default: m.DebuggingStepWalkthrough })),
  ),
  'image-tensor-walkthrough': lazy(() =>
    import('./ImageTensorWalkthrough').then((m) => ({ default: m.ImageTensorWalkthrough })),
  ),
  'conv2d-walkthrough': lazy(() =>
    import('./Conv2DStepWalkthrough').then((m) => ({ default: m.Conv2DStepWalkthrough })),
  ),
  'conv-arithmetic-walkthrough': lazy(() =>
    import('./ConvArithmeticWalkthrough').then((m) => ({ default: m.ConvArithmeticWalkthrough })),
  ),
  'receptive-field-walkthrough': lazy(() =>
    import('./ReceptiveFieldWalkthrough').then((m) => ({ default: m.ReceptiveFieldWalkthrough })),
  ),
  'pooling-softmax-walkthrough': lazy(() =>
    import('./PoolingFlattenSoftmaxWalkthrough').then((m) => ({
      default: m.PoolingFlattenSoftmaxWalkthrough,
    })),
  ),
  'cnn-arch-walkthrough': lazy(() =>
    import('./CNNArchitectureWalkthrough').then((m) => ({ default: m.CNNArchitectureWalkthrough })),
  ),
  'resnet-walkthrough': lazy(() =>
    import('./ResNetStepWalkthrough').then((m) => ({ default: m.ResNetStepWalkthrough })),
  ),
  'transfer-learning-walkthrough': lazy(() =>
    import('./TransferLearningWalkthrough').then((m) => ({
      default: m.TransferLearningWalkthrough,
    })),
  ),
  'bpe-walkthrough': lazy(() =>
    import('./BPEStepWalkthrough').then((m) => ({ default: m.BPEStepWalkthrough })),
  ),
  'embedding-walkthrough': lazy(() =>
    import('./EmbeddingStepWalkthrough').then((m) => ({ default: m.EmbeddingStepWalkthrough })),
  ),
  'cosine-walkthrough': lazy(() =>
    import('./CosineSimilarityWalkthrough').then((m) => ({ default: m.CosineSimilarityWalkthrough })),
  ),
  'positional-walkthrough': lazy(() =>
    import('./PositionalEncodingWalkthrough').then((m) => ({
      default: m.PositionalEncodingWalkthrough,
    })),
  ),
  'rnn-walkthrough': lazy(() =>
    import('./RNNStepWalkthrough').then((m) => ({ default: m.RNNStepWalkthrough })),
  ),
  'lstm-walkthrough': lazy(() =>
    import('./LSTMStepWalkthrough').then((m) => ({ default: m.LSTMStepWalkthrough })),
  ),
  'attention-context-walkthrough': lazy(() =>
    import('./AttentionContextWalkthrough').then((m) => ({
      default: m.AttentionContextWalkthrough,
    })),
  ),
  'qkv-walkthrough': lazy(() =>
    import('./QKVStepWalkthrough').then((m) => ({ default: m.QKVStepWalkthrough })),
  ),
  'multi-head-walkthrough': lazy(() =>
    import('./MultiHeadCausalWalkthrough').then((m) => ({ default: m.MultiHeadCausalWalkthrough })),
  ),
  'transformer-block-walkthrough': lazy(() =>
    import('./TransformerBlockWalkthrough').then((m) => ({
      default: m.TransformerBlockWalkthrough,
    })),
  ),
  'encoder-decoder-walkthrough': lazy(() =>
    import('./EncoderDecoderWalkthrough').then((m) => ({
      default: m.EncoderDecoderWalkthrough,
    })),
  ),
  'sampling-walkthrough': lazy(() =>
    import('./SamplingWalkthrough').then((m) => ({ default: m.SamplingWalkthrough })),
  ),
  'kv-cache-walkthrough': lazy(() =>
    import('./KVCacheWalkthrough').then((m) => ({ default: m.KVCacheWalkthrough })),
  ),
  'sft-walkthrough': lazy(() =>
    import('./FineTuningSFTWalkthrough').then((m) => ({
      default: m.FineTuningSFTWalkthrough,
    })),
  ),
  'lora-walkthrough': lazy(() =>
    import('./LoRAWalkthrough').then((m) => ({ default: m.LoRAWalkthrough })),
  ),
  'quantization-walkthrough': lazy(() =>
    import('./QuantizationWalkthrough').then((m) => ({ default: m.QuantizationWalkthrough })),
  ),
  'context-window-walkthrough': lazy(() =>
    import('./ContextWindowWalkthrough').then((m) => ({ default: m.ContextWindowWalkthrough })),
  ),
  'rag-walkthrough': lazy(() =>
    import('./RAGWalkthrough').then((m) => ({ default: m.RAGWalkthrough })),
  ),
};

const VISUALIZER_MAP: Partial<Record<VisualizerType, ComponentType<VisualizerProps>>> = {
  perceptron: lazy(() =>
    import('../visualizers/PerceptronVisualizer').then((m) => ({
      default: m.PerceptronVisualizer,
    })),
  ),
  activation: lazy(() =>
    import('../visualizers/ActivationVisualizer').then((m) => ({
      default: m.ActivationVisualizer,
    })),
  ),
  mlp: lazy(() =>
    import('../visualizers/MLPVisualizer').then((m) => ({ default: m.MLPVisualizer })),
  ),
  'gradient-descent': lazy(() =>
    import('../visualizers/GradientDescentVisualizer').then((m) => ({
      default: m.GradientDescentVisualizer,
    })),
  ),
  backprop: lazy(() =>
    import('../visualizers/BackpropVisualizer').then((m) => ({ default: m.BackpropVisualizer })),
  ),
  sandbox: lazy(() =>
    import('../visualizers/SandboxVisualizer').then((m) => ({ default: m.SandboxVisualizer })),
  ),
  generalization: lazy(() =>
    import('../visualizers/GeneralizationVisualizer').then((m) => ({
      default: m.GeneralizationVisualizer,
    })),
  ),
  'cnn-lab': lazy(() =>
    import('../visualizers/CNNPlaygroundVisualizer').then((m) => ({
      default: m.CNNPlaygroundVisualizer,
    })),
  ),
  'seq-lab': lazy(() =>
    import('../visualizers/SequenceLabVisualizer').then((m) => ({
      default: m.SequenceLabVisualizer,
    })),
  ),
  'transformer-lab': lazy(() =>
    import('../visualizers/TransformerLabVisualizer').then((m) => ({
      default: m.TransformerLabVisualizer,
    })),
  ),
  'mini-gpt-lab': lazy(() =>
    import('../visualizers/MiniGPTLabVisualizer').then((m) => ({
      default: m.MiniGPTLabVisualizer,
    })),
  ),
};

export function renderLazyDemo(demoKey: DemoKey) {
  const Demo = DEMO_MAP[demoKey];
  return (
    <Suspense fallback={<StageFallback />}>
      <Demo />
    </Suspense>
  );
}

export function renderLazyVisualizer(type: VisualizerType, props: VisualizerProps) {
  const Visualizer = VISUALIZER_MAP[type];
  if (!Visualizer) return null;
  return (
    <Suspense fallback={<StageFallback />}>
      <Visualizer {...props} />
    </Suspense>
  );
}

export function renderLazy3DAnatomy(type: VisualizerType, caption?: string) {
  if (type === 'image-tensors') {
    return (
      <Suspense fallback={<StageFallback />}>
        <LazyTensor3DAnatomy caption={caption} />
      </Suspense>
    );
  }
  if (type === 'embeddings') {
    return (
      <Suspense fallback={<StageFallback />}>
        <LazyEmbedding3DAnatomy caption={caption} />
      </Suspense>
    );
  }
  if (type === 'qkv') {
    return (
      <Suspense fallback={<StageFallback />}>
        <LazyQKV3DAnatomy caption={caption} />
      </Suspense>
    );
  }
  return null;
}

export function renderLazyVisual3D(value: string) {
  if (value === 'padding' || value === 'stride' || value === 'dilation') {
    return (
      <Suspense fallback={<StageFallback />}>
        <LazyConvControl3DCard mode={value} />
      </Suspense>
    );
  }
  if (value === 'cosine-vs-euclidean') {
    return (
      <Suspense fallback={<StageFallback />}>
        <LazyCosineVsEuclideanCard />
      </Suspense>
    );
  }
  if (value === 'encoder-only' || value === 'decoder-only' || value === 'encoder-decoder') {
    return (
      <Suspense fallback={<StageFallback />}>
        <LazyEncoderDecoder3DCard mode={value} />
      </Suspense>
    );
  }
  return null;
}
