import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Pause, Play, RotateCcw, Sparkles, StepForward } from 'lucide-react';
import {
  MINI_GPT_DATASETS,
  MINI_GPT_PYTORCH_CODE,
  MiniGPTModel,
} from '../../engine/miniGpt';
import { buildPytorchNotebook } from '../../utils/notebook';

interface MiniGPTLabVisualizerProps {
  onMissionComplete?: (missionId: string) => void;
}

export function MiniGPTLabVisualizer({ onMissionComplete }: MiniGPTLabVisualizerProps) {
  const [datasetIdx, setDatasetIdx] = useState(0);
  const [lr, setLr] = useState(0.7);
  const [temperature, setTemperature] = useState(0.8);
  const [topP, setTopP] = useState(0.9);
  const [isPlaying, setIsPlaying] = useState(false);

  const dataset = MINI_GPT_DATASETS[datasetIdx];
  const modelRef = useRef<MiniGPTModel>(new MiniGPTModel(dataset.text, { seed: 42 }));

  const [stepCount, setStepCount] = useState(0);
  const [lossHistory, setLossHistory] = useState<number[]>(() => [
    modelRef.current.evaluateLoss(),
  ]);
  const [generated, setGenerated] = useState(() =>
    modelRef.current.generate(dataset.seedPrompt, 64, { temperature: 0.8, topP: 0.9, seed: 11 }),
  );

  const resetModel = (nextIdx: number) => {
    setIsPlaying(false);
    const nextDataset = MINI_GPT_DATASETS[nextIdx];
    const m = new MiniGPTModel(nextDataset.text, { seed: 42 });
    modelRef.current = m;
    setStepCount(0);
    setLossHistory([m.evaluateLoss()]);
    setGenerated(
      m.generate(nextDataset.seedPrompt, 64, { temperature, topP, seed: 11 }),
    );
  };

  const runSteps = (count: number) => {
    const m = modelRef.current;
    let lastLoss = 0;
    for (let i = 0; i < count; i++) {
      lastLoss = m.trainStep(lr, 24);
    }
    setStepCount(m.stepCount);
    setLossHistory((prev) => [...prev.slice(-119), lastLoss]);
    setGenerated(
      m.generate(dataset.seedPrompt, 64, {
        temperature,
        topP,
        seed: 11 + m.stepCount,
      }),
    );
  };

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      runSteps(5);
    }, 80);
    return () => window.clearInterval(id);
  }, [isPlaying, lr, temperature, topP, dataset.seedPrompt]);

  const currentLoss = lossHistory[lossHistory.length - 1] ?? 0;
  const initialLoss = lossHistory[0] ?? 3.0;
  const missionDone = stepCount >= 80 && currentLoss < initialLoss * 0.5;

  useEffect(() => {
    if (missionDone) {
      onMissionComplete?.('mission-mini-gpt-train');
    }
  }, [missionDone, onMissionComplete]);

  const svgPath = useMemo(() => {
    if (lossHistory.length < 2) return '';
    const maxL = Math.max(3.4, ...lossHistory);
    const w = 560;
    const h = 110;
    return lossHistory
      .map((val, idx) => {
        const x = (idx / (lossHistory.length - 1)) * w;
        const y = h - Math.min(1, val / maxL) * (h - 14) - 6;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [lossHistory]);

  const handleDownloadNotebook = () => {
    const nb = buildPytorchNotebook({
      lessonNumber: '5.8',
      lessonTitle: 'Capstone: Mini-GPT em PyTorch',
      lessonSubtitle: 'Baseado em karpathy/nn-zero-to-hero e rasbt/LLMs-from-scratch',
      codeLines: MINI_GPT_PYTORCH_CODE.split('\n'),
    });
    const blob = new Blob([nb], { type: 'application/x-ipynb+json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'percepto-5.8-mini-gpt.ipynb';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const formatChar = (ch: string) => (ch === '\n' ? '↵' : ch === ' ' ? '␣' : ch);
  const lastStep = generated.steps[generated.steps.length - 1];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Dataset & playback bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-[#FBF9F5] transition-opacity hover:opacity-85"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pausar treino' : 'Treinar Mini-GPT'}
          </button>
          <button
            onClick={() => runSteps(25)}
            className="inline-flex items-center gap-1 border border-[#E6E2DA] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1A1918] hover:bg-[#F3EFE8]"
          >
            <StepForward className="h-3.5 w-3.5" />
            +25 passos
          </button>
          <button
            onClick={() =>
              setGenerated(
                modelRef.current.generate(dataset.seedPrompt, 64, {
                  temperature,
                  topP,
                  seed: Date.now() % 100000,
                }),
              )
            }
            className="inline-flex items-center gap-1 border border-[#E6E2DA] bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-[#1A1918] hover:bg-[#F3EFE8]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Gerar amostra
          </button>
          <button
            onClick={() => resetModel(datasetIdx)}
            className="inline-flex items-center gap-1.5 border-l-2 border-[#E6E2DA] py-1 pl-3 text-xs text-[#625E57] hover:text-[#1A1918]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        </div>

        <button
          onClick={handleDownloadNotebook}
          className="inline-flex items-center gap-1.5 border-b border-[#E6E2DA] pb-0.5 font-mono text-[11px] text-[#1A1918] hover:border-[#1A1918]"
        >
          <Download className="h-3.5 w-3.5" />
          Baixar .ipynb (PyTorch Colab)
        </button>
      </div>

      {/* Dataset tabs + model stats */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E2DA] pb-3">
        <div className="flex flex-wrap gap-5 text-xs">
          {MINI_GPT_DATASETS.map((ds, idx) => (
            <button
              key={ds.id}
              onClick={() => {
                setDatasetIdx(idx);
                resetModel(idx);
              }}
              className={`border-b-2 pb-1 transition-colors ${
                datasetIdx === idx
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {ds.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-4 font-mono text-[11px] text-[#625E57] tabular-nums">
          <span>Vocab = {modelRef.current.vocabSize} chars</span>
          <span>Contexto = {modelRef.current.blockSize}</span>
          <span>Params = {modelRef.current.paramCount}</span>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid gap-6 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[11px] text-[#625E57]">
            <span>Learning Rate (η)</span>
            <span className="font-medium text-[#1A1918] tabular-nums">{lr.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1.5"
            step="0.1"
            value={lr}
            onChange={(e) => setLr(parseFloat(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[11px] text-[#625E57]">
            <span>Temperatura (T)</span>
            <span className="font-medium text-[#1A1918] tabular-nums">
              {temperature.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2.0"
            step="0.1"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[11px] text-[#625E57]">
            <span>Top-p (Nucleus)</span>
            <span className="font-medium text-[#1A1918] tabular-nums">{topP.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.3"
            max="1.0"
            step="0.05"
            value={topP}
            onChange={(e) => setTopP(parseFloat(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      {/* Live Loss Curve + Generated Text */}
      <div className="grid gap-8 border-t border-[#E6E2DA] pt-5 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
            <span className="text-[#625E57]">Cross-Entropy Loss ao vivo</span>
            <span>
              Passo <strong className="text-[#1A1918]">{stepCount}</strong> · Loss{' '}
              <strong className={currentLoss < initialLoss * 0.5 ? 'text-[#1D4ED8]' : 'text-[#B84A27]'}>
                {currentLoss.toFixed(3)}
              </strong>
            </span>
          </div>
          <svg viewBox="0 0 560 116" className="w-full border-b border-l border-[#E6E2DA]">
            {svgPath && (
              <path
                d={svgPath}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
          <p className="font-mono text-[11px] text-[#625E57] tabular-nums">
            Chute aleatório inicial: ln({modelRef.current.vocabSize}) ≈{' '}
            {Math.log(modelRef.current.vocabSize).toFixed(2)} · Meta: reduzir abaixo de{' '}
            {(initialLoss * 0.5).toFixed(2)}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-baseline justify-between font-mono text-xs">
            <span className="text-[#625E57]">Texto gerado caractere a caractere</span>
            <span className="text-[11px] text-[#625E57]">seed: "{dataset.seedPrompt}"</span>
          </div>
          <pre className="min-h-[116px] whitespace-pre-wrap border-l-2 border-[#1A1918]/30 bg-[#F3EFE8]/60 py-3 pl-4 font-mono text-xs leading-relaxed text-[#1A1918]">
            {generated.text}
          </pre>
          {lastStep && (
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#625E57] tabular-nums">
              <span>Último sorteio:</span>
              {lastStep.topCandidates.map((c) => (
                <span key={c.char} className="text-[#1A1918]">
                  '{formatChar(c.char)}' {(c.prob * 100).toFixed(0)}%
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {missionDone && (
        <div className="border-l-2 border-[#1D4ED8] py-1 pl-4 text-xs font-medium text-[#1D4ED8]">
          Missão concluída: seu Mini-GPT caiu de Loss {initialLoss.toFixed(2)} para{' '}
          {currentLoss.toFixed(2)} em {stepCount} passos e já aprendeu padrões reais do corpus.
        </div>
      )}
    </div>
  );
}
