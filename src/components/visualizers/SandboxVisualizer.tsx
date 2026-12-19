import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Link2, Pause, Play, RotateCcw, StepForward, Trash2 } from 'lucide-react';
import {
  DatasetPoint,
  DeepDatasetName,
  DeepMLPTrainer,
  DualMetrics,
  HiddenActivation,
  RegularizationType,
  generateDatasetSplit,
} from '../../engine/deepTrainer';
import { DEFAULT_FEATURES, FEATURES, FeatureKey } from '../../engine/features';
import { DecisionMapCanvas } from './DecisionMapCanvas';
import { NetworkGraphView } from './NetworkGraphView';

interface SandboxVisualizerProps {
  preset?: Record<string, unknown>;
  onMissionComplete?: (missionId: string) => void;
}

const VALID_DATASETS: DeepDatasetName[] = ['circles', 'xor', 'diagonal', 'spiral'];
const VALID_ACTIVATIONS: HiddenActivation[] = ['tanh', 'relu', 'sigmoid'];
const VALID_REGS: RegularizationType[] = ['none', 'L1', 'L2'];
const VALID_FEATURE_KEYS = new Set<string>(FEATURES.map((f) => f.key));

function readInitialHash() {
  try {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw || !raw.includes('=')) return null;
    const params = new URLSearchParams(raw);
    const dataset = params.get('dataset') as DeepDatasetName | null;
    const act = params.get('act') as HiddenActivation | null;
    const reg = params.get('reg') as RegularizationType | null;
    const layersStr = params.get('layers');
    const featsStr = params.get('features');
    const lrStr = params.get('lr');
    const noiseStr = params.get('noise');
    const regRateStr = params.get('regRate');
    const splitStr = params.get('split');
    const discStr = params.get('discretize');

    const layers =
      layersStr !== null
        ? layersStr === ''
          ? []
          : layersStr
              .split(',')
              .map((s) => parseInt(s, 10))
              .filter((n) => Number.isFinite(n) && n >= 1 && n <= 6)
              .slice(0, 3)
        : undefined;

    const features = featsStr
      ? (featsStr.split(',').filter((k) => VALID_FEATURE_KEYS.has(k)) as FeatureKey[])
      : undefined;

    return {
      dataset: dataset && VALID_DATASETS.includes(dataset) ? dataset : undefined,
      activation: act && VALID_ACTIVATIONS.includes(act) ? act : undefined,
      regularization: reg && VALID_REGS.includes(reg) ? reg : undefined,
      hiddenLayers: layers,
      features: features && features.length > 0 ? features : undefined,
      lr: lrStr ? Math.max(0.005, Math.min(0.5, parseFloat(lrStr))) : undefined,
      noise: noiseStr ? Math.max(0, Math.min(0.5, parseFloat(noiseStr))) : undefined,
      regRate: regRateStr ? Math.max(0, Math.min(0.1, parseFloat(regRateStr))) : undefined,
      trainRatio: splitStr ? Math.max(0.5, Math.min(0.9, parseFloat(splitStr))) : undefined,
      discretize: discStr ? discStr === '1' : undefined,
    };
  } catch {
    return null;
  }
}

export function SandboxVisualizer({ preset, onMissionComplete }: SandboxVisualizerProps) {
  const hashInit = useMemo(() => readInitialHash(), []);

  const [dataset, setDataset] = useState<DeepDatasetName>(
    hashInit?.dataset ?? (preset?.dataset as DeepDatasetName) ?? 'circles'
  );
  const [features, setFeatures] = useState<FeatureKey[]>(hashInit?.features ?? DEFAULT_FEATURES);
  const [hiddenLayers, setHiddenLayers] = useState<number[]>(hashInit?.hiddenLayers ?? [4, 3]);
  const [activation, setActivation] = useState<HiddenActivation>(hashInit?.activation ?? 'tanh');
  const [lr, setLr] = useState(hashInit?.lr ?? 0.05);
  const [noise, setNoise] = useState(hashInit?.noise ?? 0.05);
  const [trainRatio, setTrainRatio] = useState(hashInit?.trainRatio ?? 0.7);
  const [regularization, setRegularization] = useState<RegularizationType>(
    hashInit?.regularization ?? 'none'
  );
  const [regRate, setRegRate] = useState(hashInit?.regRate ?? 0.01);
  const [discretize, setDiscretize] = useState(hashInit?.discretize ?? false);
  const [showTestData, setShowTestData] = useState(true);
  const [activeBrush, setActiveBrush] = useState<0 | 1>(1);
  const [hoveredNode, setHoveredNode] = useState<{ layerIdx: number; nodeIdx: number } | null>(
    null
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeDiag, setActiveDiag] = useState<'none' | 'lr' | 'overfit'>('none');

  const [split, setSplit] = useState(() =>
    generateDatasetSplit(
      hashInit?.dataset ?? (preset?.dataset as DeepDatasetName) ?? 'circles',
      hashInit?.noise ?? 0.05,
      hashInit?.trainRatio ?? 0.7,
      42
    )
  );

  const trainerRef = useRef<DeepMLPTrainer>(
    new DeepMLPTrainer({
      features: hashInit?.features ?? DEFAULT_FEATURES,
      hiddenLayers: hashInit?.hiddenLayers ?? [4, 3],
      activation: hashInit?.activation ?? 'tanh',
      regularization: hashInit?.regularization ?? 'none',
      regRate: hashInit?.regRate ?? 0.01,
      seed: 1337,
    })
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [version, setVersion] = useState(0);
  const [metrics, setMetrics] = useState<DualMetrics>(() =>
    trainerRef.current.evaluateBoth(split.train, split.test)
  );
  const [trainHistory, setTrainHistory] = useState<number[]>([]);
  const [testHistory, setTestHistory] = useState<number[]>([]);

  const rebuildTrainer = (
    nextFeatures: FeatureKey[],
    nextLayers: number[],
    nextAct: HiddenActivation,
    nextReg: RegularizationType,
    nextRegRate: number,
    nextTrain: DatasetPoint[],
    nextTest: DatasetPoint[]
  ) => {
    setIsPlaying(false);
    const t = new DeepMLPTrainer({
      features: nextFeatures,
      hiddenLayers: nextLayers,
      activation: nextAct,
      regularization: nextReg,
      regRate: nextRegRate,
      seed: Math.floor(Math.random() * 10000) + 1,
    });
    trainerRef.current = t;
    const ev = t.evaluateBoth(nextTrain, nextTest);
    setEpoch(0);
    setMetrics(ev);
    setTrainHistory([ev.trainLoss]);
    setTestHistory([ev.testLoss]);
    setHoveredNode(null);
    setVersion((v) => v + 1);
  };

  // Sync URL hash for shareable experiments
  const buildExperimentHash = () => {
    const params = new URLSearchParams();
    params.set('dataset', dataset);
    params.set('act', activation);
    params.set('layers', hiddenLayers.join(','));
    params.set('features', features.join(','));
    params.set('lr', lr.toFixed(3));
    params.set('noise', noise.toFixed(2));
    params.set('split', trainRatio.toFixed(2));
    params.set('reg', regularization);
    params.set('regRate', regRate.toFixed(3));
    params.set('discretize', discretize ? '1' : '0');
    return `#${params.toString()}`;
  };

  const handleCopyLink = async () => {
    const hash = buildExperimentHash();
    try {
      window.history.replaceState(null, '', hash);
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      window.history.replaceState(null, '', hash);
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const runEpochs = (count: number) => {
    if (split.train.length === 0) return;
    let last = metrics;
    for (let i = 0; i < count; i++) {
      last = trainerRef.current.trainEpoch(split.train, split.test, lr, 10);
    }
    setEpoch(trainerRef.current.epoch);
    setMetrics(last);
    setTrainHistory((prev) => [...prev.slice(-79), last.trainLoss]);
    setTestHistory((prev) => [...prev.slice(-79), last.testLoss]);
    setVersion((v) => v + 1);

    if (last.testAcc >= 0.92 && split.train.length >= 6) {
      onMissionComplete?.('mission-sandbox-95');
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => runEpochs(2), 55);
    return () => window.clearInterval(id);
  }, [isPlaying, split, lr]);

  const handleDatasetChange = (nextDs: DeepDatasetName) => {
    setDataset(nextDs);
    const nextSplit = generateDatasetSplit(nextDs, noise, trainRatio, 42);
    setSplit(nextSplit);
    const nextLr = nextDs === 'spiral' ? 0.03 : 0.05;
    setLr(nextLr);
    rebuildTrainer(
      features,
      hiddenLayers,
      activation,
      regularization,
      regRate,
      nextSplit.train,
      nextSplit.test
    );
  };

  const handleNoiseOrSplit = (nextNoise: number, nextRatio: number) => {
    setNoise(nextNoise);
    setTrainRatio(nextRatio);
    const nextSplit = generateDatasetSplit(dataset, nextNoise, nextRatio, 42);
    setSplit(nextSplit);
    const ev = trainerRef.current.evaluateBoth(nextSplit.train, nextSplit.test);
    setMetrics(ev);
    setVersion((v) => v + 1);
  };

  const toggleFeature = (key: FeatureKey) => {
    const exists = features.includes(key);
    if (exists && features.length === 1) return; // keep at least 1 input
    const next = exists ? features.filter((k) => k !== key) : [...features, key];
    setFeatures(next);
    rebuildTrainer(
      next,
      hiddenLayers,
      activation,
      regularization,
      regRate,
      split.train,
      split.test
    );
  };

  const handleAddPoint = (x1: number, x2: number) => {
    const nextTrain = [...split.train, { x1, x2, label: activeBrush }];
    const nextSplit = { train: nextTrain, test: split.test };
    setSplit(nextSplit);
    const ev = trainerRef.current.evaluateBoth(nextTrain, split.test);
    setMetrics(ev);
    setVersion((v) => v + 1);
  };

  const handleRegChange = (nextReg: RegularizationType, nextRate = regRate) => {
    setRegularization(nextReg);
    setRegRate(nextRate);
    trainerRef.current.config.regularization = nextReg;
    trainerRef.current.config.regRate = nextRate;
  };

  // Dual Loss Chart SVG paths
  const lossChart = useMemo(() => {
    const w = 260;
    const h = 84;
    const allVals = [...trainHistory, ...testHistory];
    const maxL = Math.max(0.8, ...allVals);
    const toPath = (arr: number[]) => {
      if (arr.length < 2) return '';
      return arr
        .map((val, i) => {
          const x = (i / (arr.length - 1)) * w;
          const y = h - Math.min(1, val / maxL) * (h - 12) - 6;
          return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(' ');
    };
    return {
      trainPath: toPath(trainHistory),
      testPath: toPath(testHistory),
      maxL,
    };
  }, [trainHistory, testHistory]);

  const trainAccPct = Math.round(metrics.trainAcc * 100);
  const testAccPct = Math.round(metrics.testAcc * 100);
  const isOverfitting =
    trainHistory.length > 8 &&
    metrics.testLoss - metrics.trainLoss > 0.14 &&
    metrics.testLoss > Math.min(...testHistory) * 1.1;

  const diagLrSolved =
    activeDiag === 'lr' && epoch >= 15 && lr <= 0.15 && metrics.testLoss < 0.25;
  const diagOverfitSolved =
    activeDiag === 'overfit' &&
    epoch >= 15 &&
    metrics.testLoss - metrics.trainLoss < 0.12 &&
    metrics.testAcc >= 0.75;

  useEffect(() => {
    if (diagLrSolved) onMissionComplete?.('mission-diag-lr');
  }, [diagLrSolved, onMissionComplete]);

  useEffect(() => {
    if (diagOverfitSolved) onMissionComplete?.('mission-diag-overfit');
  }, [diagOverfitSolved, onMissionComplete]);

  const loadBrokenLrPreset = () => {
    const nextSplit = generateDatasetSplit('circles', 0.05, 0.7, 42);
    setDataset('circles');
    setFeatures(DEFAULT_FEATURES);
    setHiddenLayers([4, 3]);
    setActivation('tanh');
    setLr(0.5);
    setNoise(0.05);
    setTrainRatio(0.7);
    setRegularization('none');
    setRegRate(0.01);
    setSplit(nextSplit);
    setActiveDiag('lr');
    rebuildTrainer(DEFAULT_FEATURES, [4, 3], 'tanh', 'none', 0.01, nextSplit.train, nextSplit.test);
  };

  const loadBrokenOverfitPreset = () => {
    const nextSplit = generateDatasetSplit('circles', 0.35, 0.5, 42);
    setDataset('circles');
    setFeatures(DEFAULT_FEATURES);
    setHiddenLayers([6, 6]);
    setActivation('tanh');
    setLr(0.08);
    setNoise(0.35);
    setTrainRatio(0.5);
    setRegularization('none');
    setRegRate(0.0);
    setSplit(nextSplit);
    setActiveDiag('overfit');
    rebuildTrainer(DEFAULT_FEATURES, [6, 6], 'tanh', 'none', 0.0, nextSplit.train, nextSplit.test);
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      {/* Top Playback & Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            disabled={split.train.length < 2}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-[#FBF9F5] transition-colors hover:opacity-85 disabled:opacity-40"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pausar' : 'Treinar'}
          </button>
          <button
            onClick={() => runEpochs(5)}
            disabled={split.train.length < 2}
            className="inline-flex items-center gap-1 rounded-md border border-[#E6E2DA] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1A1918] hover:bg-[#F3EFE8] disabled:opacity-40"
          >
            <StepForward className="h-3.5 w-3.5" />
            +5 épocas
          </button>
          <button
            onClick={() =>
              rebuildTrainer(
                features,
                hiddenLayers,
                activation,
                regularization,
                regRate,
                split.train,
                split.test
              )
            }
            className="inline-flex items-center gap-1.5 border-l-2 border-[#E6E2DA] py-1 pl-3 text-xs font-medium text-[#625E57] hover:bg-[#EBE5DB]"
            title="Reiniciar pesos"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="font-mono text-xs text-[#625E57] tabular-nums">
            Época <strong className="text-[#1A1918]">{epoch}</strong>
          </div>
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E2DA] bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-[#625E57] hover:bg-[#F3EFE8]"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2F6F4E]" />
                Link copiado
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                Copiar link
              </>
            )}
          </button>
        </div>
      </div>

      {/* Diagnostic Challenges Strip */}
      <div className="space-y-2 border-b border-[#E6E2DA] pb-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-mono text-[11px] text-[#625E57]">Desafios de diagnóstico:</span>
          <button
            onClick={loadBrokenLrPreset}
            className={`border-b-2 pb-0.5 transition-colors ${
              activeDiag === 'lr'
                ? 'border-[#B84A27] font-medium text-[#B84A27]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            Cenário quebrado: LR divergindo
          </button>
          <button
            onClick={loadBrokenOverfitPreset}
            className={`border-b-2 pb-0.5 transition-colors ${
              activeDiag === 'overfit'
                ? 'border-[#B84A27] font-medium text-[#B84A27]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            Cenário quebrado: Overfitting severo
          </button>
          {activeDiag !== 'none' && (
            <button
              onClick={() => setActiveDiag('none')}
              className="ml-auto font-mono text-[11px] text-[#625E57] hover:text-[#1A1918]"
            >
              Fechar desafio
            </button>
          )}
        </div>

        {activeDiag === 'lr' && (
          <div
            className={`border-l-2 py-1 pl-3 text-xs leading-relaxed ${
              diagLrSolved
                ? 'border-[#1D4ED8] text-[#1D4ED8]'
                : 'border-[#B84A27] text-[#1A1918]'
            }`}
          >
            {diagLrSolved ? (
              <span className="font-medium">
                Diagnóstico resolvido: com LR = {lr.toFixed(3)}, a Loss de teste estabilizou em{' '}
                {metrics.testLoss.toFixed(3)}.
              </span>
            ) : (
              <span>
                <strong>Quebrado (LR = {lr.toFixed(2)}):</strong> aperte <em>Treinar</em> para ver
                a Loss oscilar. Depois reduza o Learning Rate (≤ 0.15) até a Loss de teste cair
                abaixo de 0.25 após 15 épocas.
              </span>
            )}
          </div>
        )}

        {activeDiag === 'overfit' && (
          <div
            className={`border-l-2 py-1 pl-3 text-xs leading-relaxed ${
              diagOverfitSolved
                ? 'border-[#1D4ED8] text-[#1D4ED8]'
                : 'border-[#B84A27] text-[#1A1918]'
            }`}
          >
            {diagOverfitSolved ? (
              <span className="font-medium">
                Diagnóstico resolvido: gap treino/teste reduzido para{' '}
                {(metrics.testLoss - metrics.trainLoss).toFixed(3)} com {testAccPct}% de acurácia no
                teste.
              </span>
            ) : (
              <span>
                <strong>Quebrado (6×6 neurônios, ruído 35%, sem regularização):</strong> ative L2 (ou
                reduza neurônios) e treine por ≥ 15 épocas mantendo o gap{' '}
                <code className="font-mono">testLoss − trainLoss &lt; 0.12</code> e acurácia de
                teste ≥ 75%.
              </span>
            )}
          </div>
        )}
      </div>

      {/* Hyperparameters Row */}
      <div className="grid gap-3 space-y-3 border-t border-[#E6E2DA] pt-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Dataset */}
        <div>
          <div className="mb-1.5 text-xs font-medium text-[#625E57]">Dataset</div>
          <div className="grid grid-cols-2 gap-1">
            {(
              [
                ['circles', 'Círculos'],
                ['xor', 'XOR'],
                ['spiral', 'Espiral'],
                ['diagonal', 'Diagonal'],
              ] as [DeepDatasetName, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => handleDatasetChange(k)}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  dataset === k
                    ? 'bg-[#1A1918] text-[#FBF9F5]'
                    : 'bg-[#F3EFE8] text-[#625E57] hover:bg-[#EBE5DB]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Activation */}
        <div>
          <div className="mb-1.5 text-xs font-medium text-[#625E57]">Ativação oculta</div>
          <div className="flex gap-1">
            {(['tanh', 'relu', 'sigmoid'] as HiddenActivation[]).map((act) => (
              <button
                key={act}
                onClick={() => {
                  setActivation(act);
                  rebuildTrainer(
                    features,
                    hiddenLayers,
                    act,
                    regularization,
                    regRate,
                    split.train,
                    split.test
                  );
                }}
                className={`flex-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
                  activation === act
                    ? 'bg-[#1A1918] text-[#FBF9F5]'
                    : 'bg-[#F3EFE8] text-[#625E57] hover:bg-[#EBE5DB]'
                }`}
              >
                {act === 'tanh' ? 'Tanh' : act === 'relu' ? 'ReLU' : 'Sigmoid'}
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex justify-between text-xs">
            <span className="text-[#625E57]">Learning rate (η)</span>
            <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
              {lr.toFixed(3)}
            </span>
          </div>
          <input
            type="range"
            min={0.005}
            max={0.3}
            step={0.005}
            value={lr}
            onChange={(e) => setLr(parseFloat(e.target.value))}
            className="mt-1 w-full"
          />
        </div>

        {/* Regularization */}
        <div>
          <div className="mb-1.5 text-xs font-medium text-[#625E57]">Regularização</div>
          <div className="flex gap-1">
            {(['none', 'L1', 'L2'] as RegularizationType[]).map((reg) => (
              <button
                key={reg}
                onClick={() => handleRegChange(reg)}
                className={`flex-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
                  regularization === reg
                    ? 'bg-[#1A1918] text-[#FBF9F5]'
                    : 'bg-[#F3EFE8] text-[#625E57] hover:bg-[#EBE5DB]'
                }`}
              >
                {reg === 'none' ? 'Nenhuma' : reg}
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex justify-between text-xs">
            <span className="text-[#625E57]">Taxa (λ)</span>
            <span className="font-mono font-semibold text-[#1A1918] tabular-nums">
              {regularization === 'none' ? '0.000' : regRate.toFixed(3)}
            </span>
          </div>
          <input
            type="range"
            min={0.001}
            max={0.06}
            step={0.002}
            disabled={regularization === 'none'}
            value={regRate}
            onChange={(e) => handleRegChange(regularization, parseFloat(e.target.value))}
            className="mt-1 w-full disabled:opacity-40"
          />
        </div>

        {/* Noise & Split */}
        <div>
          <div className="flex justify-between text-xs">
            <span className="text-[#625E57]">Ruído</span>
            <span className="font-mono font-semibold text-[#1A1918] tabular-nums">
              {Math.round(noise * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={0.5}
            step={0.05}
            value={noise}
            onChange={(e) => handleNoiseOrSplit(parseFloat(e.target.value), trainRatio)}
            className="mt-1 mb-2.5 w-full"
          />
          <div className="flex justify-between text-xs">
            <span className="text-[#625E57]">Treino / Teste</span>
            <span className="font-mono font-semibold text-[#1A1918] tabular-nums">
              {Math.round(trainRatio * 100)}% / {Math.round((1 - trainRatio) * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={0.9}
            step={0.1}
            value={trainRatio}
            onChange={(e) => handleNoiseOrSplit(noise, parseFloat(e.target.value))}
            className="mt-1 w-full"
          />
        </div>
      </div>

      {/* Feature Engineering Strip */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E6E2DA] pb-4">
        <span className="mr-1 text-xs font-medium text-[#625E57]">Entradas (features):</span>
        {FEATURES.map((f) => {
          const active = features.includes(f.key);
          return (
            <button
              key={f.key}
              onClick={() => toggleFeature(f.key)}
              title={f.hint}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                active
                  ? 'border-[#1D4ED8] bg-[#1D4ED8]/10 text-[#1D4ED8]'
                  : 'border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57] hover:bg-[#EBE5DB]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Main Split: Network Graph + Decision Canvas & Loss */}
      <div className="grid gap-4 lg:grid-cols-[1fr_322px]">
        <div className="flex flex-col gap-4">
          <NetworkGraphView
            trainer={trainerRef.current}
            features={features}
            hiddenLayers={hiddenLayers}
            version={version}
            hoveredNode={hoveredNode}
            onHoverNode={setHoveredNode}
            onAddLayer={() => {
              if (hiddenLayers.length >= 3) return;
              const next = [...hiddenLayers, 3];
              setHiddenLayers(next);
              rebuildTrainer(
                features,
                next,
                activation,
                regularization,
                regRate,
                split.train,
                split.test
              );
            }}
            onRemoveLayer={() => {
              if (hiddenLayers.length === 0) return;
              const next = hiddenLayers.slice(0, -1);
              setHiddenLayers(next);
              rebuildTrainer(
                features,
                next,
                activation,
                regularization,
                regRate,
                split.train,
                split.test
              );
            }}
            onChangeNeurons={(hIdx, delta) => {
              const next = hiddenLayers.map((c, i) =>
                i === hIdx ? Math.max(1, Math.min(6, c + delta)) : c
              );
              setHiddenLayers(next);
              rebuildTrainer(
                features,
                next,
                activation,
                regularization,
                regRate,
                split.train,
                split.test
              );
            }}
          />

          {/* Dual Loss Curves + Metrics */}
          <div className="space-y-3 border-t border-[#E6E2DA] pt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#1A1918]">Loss de treino vs. teste</div>
              <div className="flex items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#1D4ED8]">
                  <span className="h-0.5 w-3.5 bg-[#1D4ED8]" /> Treino
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#B84A27]">
                  <span className="h-0.5 w-3.5 border-t-2 border-dashed border-[#B84A27]" /> Teste
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_170px] sm:items-center">
              <svg viewBox="0 0 260 84" className="h-24 w-full bg-[#F3EFE8]/70">
                {lossChart.trainPath ? (
                  <>
                    <path d={lossChart.testPath} fill="none" stroke="#B84A27" strokeWidth={2} strokeDasharray="4 3" />
                    <path d={lossChart.trainPath} fill="none" stroke="#1D4ED8" strokeWidth={2} />
                  </>
                ) : (
                  <text x={130} y={46} textAnchor="middle" className="fill-[#625E57] text-[11px]">
                    Clique em Treinar para acompanhar as curvas
                  </text>
                )}
              </svg>

              <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div className="rounded bg-[#F3EFE8] p-2">
                  <div className="font-sans text-[10px] text-[#625E57]">Loss treino</div>
                  <div className="font-semibold text-[#1D4ED8]">{metrics.trainLoss.toFixed(3)}</div>
                </div>
                <div className="rounded bg-[#F3EFE8] p-2">
                  <div className="font-sans text-[10px] text-[#625E57]">Loss teste</div>
                  <div className="font-semibold text-[#B84A27]">{metrics.testLoss.toFixed(3)}</div>
                </div>
                <div className="rounded bg-[#F3EFE8] p-2">
                  <div className="font-sans text-[10px] text-[#625E57]">Acur. treino</div>
                  <div className="font-semibold text-[#1A1918]">{trainAccPct}%</div>
                </div>
                <div className="rounded bg-[#F3EFE8] p-2">
                  <div className="font-sans text-[10px] text-[#625E57]">Acur. teste</div>
                  <div className={`font-semibold ${testAccPct >= 92 ? 'text-[#2F6F4E]' : 'text-[#1A1918]'}`}>
                    {testAccPct}%
                  </div>
                </div>
              </div>
            </div>

            {isOverfitting && (
              <div className="mt-3 rounded border border-[#B84A27]/30 bg-[#B84A27]/8 px-3 py-2 text-xs text-[#B84A27]">
                Sinal de overfitting: o erro de teste está subindo enquanto o de treino cai. Tente
                ligar a regularização L2 ou reduzir camadas/neurônios.
              </div>
            )}
          </div>
        </div>

        {/* Right: Decision Map Output */}
        <div className="flex flex-col items-center gap-3 space-y-3 border-t border-[#E6E2DA] pt-4">
          <div className="flex w-full items-center justify-between text-xs">
            <span className="font-semibold text-[#1A1918]">Saída 2D</span>
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#625E57]">
                <input
                  type="checkbox"
                  checked={showTestData}
                  onChange={(e) => setShowTestData(e.target.checked)}
                  className="accent-[#1D4ED8]"
                />
                Teste
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#625E57]">
                <input
                  type="checkbox"
                  checked={discretize}
                  onChange={(e) => setDiscretize(e.target.checked)}
                  className="accent-[#1D4ED8]"
                />
                Discretizar
              </label>
            </div>
          </div>

          <DecisionMapCanvas
            trainer={trainerRef.current}
            trainPoints={split.train}
            testPoints={split.test}
            version={version}
            discretize={discretize}
            showTestData={showTestData}
            hoveredNode={hoveredNode}
            onAddPoint={handleAddPoint}
            size={288}
          />

          {/* Brush selector */}
          <div className="flex w-full items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActiveBrush(1)}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium ${
                  activeBrush === 1
                    ? 'bg-[#1A1918] text-[#FBF9F5]'
                    : 'border border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" /> Classe 1
              </button>
              <button
                onClick={() => setActiveBrush(0)}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium ${
                  activeBrush === 0
                    ? 'bg-[#B84A27] text-[#FBF9F5]'
                    : 'border border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-current" /> Classe 0
              </button>
            </div>
            <button
              onClick={() => {
                setIsPlaying(false);
                setSplit({ train: [], test: [] });
                setTrainHistory([]);
                setTestHistory([]);
                setMetrics({ trainLoss: 0, testLoss: 0, trainAcc: 0, testAcc: 0 });
                setVersion((v) => v + 1);
              }}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-[#625E57] hover:bg-[#F3EFE8] hover:text-[#B84A27]"
              title="Limpar pontos"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar
            </button>
          </div>

          <div className="flex w-full items-center justify-between border-t border-[#E6E2DA] pt-2.5 text-[11px] text-[#625E57]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8] ring-1 ring-white" /> Treino (borda branca)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8] ring-1 ring-black" /> Teste (borda preta)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
