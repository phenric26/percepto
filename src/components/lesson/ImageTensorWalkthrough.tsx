import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type Mode = 'uint8' | 'norm' | 'std';

const PATCH_R = [
  [255, 255, 50, 20],
  [255, 220, 40, 10],
  [180, 160, 30, 0],
  [120, 100, 10, 0],
];
const PATCH_G = [
  [60, 90, 200, 210],
  [40, 70, 190, 200],
  [30, 60, 180, 190],
  [20, 40, 170, 180],
];
const PATCH_B = [
  [40, 50, 240, 255],
  [30, 40, 220, 240],
  [20, 30, 200, 220],
  [10, 20, 190, 210],
];

const IMAGENET_MEAN = [0.485, 0.456, 0.406];
const IMAGENET_STD = [0.229, 0.224, 0.225];

function fmtVal(v: number, ch: 0 | 1 | 2, mode: Mode) {
  if (mode === 'uint8') return String(v);
  const f = v / 255;
  if (mode === 'norm') return f.toFixed(2);
  return ((f - IMAGENET_MEAN[ch]) / IMAGENET_STD[ch]).toFixed(2);
}

export function ImageTensorWalkthrough() {
  const [mode, setMode] = useState<Mode>('uint8');
  const [layout, setLayout] = useState<'HWC' | 'CHW'>('HWC');
  const [stage, setStage] = useState(0);

  const stages = [
    {
      title: 'Etapa 1: Uma imagem é uma grade de números (pixels)',
      explanation:
        'Cada quadradinho logo abaixo guarda a intensidade de luz capturada pelo sensor da câmera, de 0 (escuro total) até 255 (brilho máximo). À esquerda há mais vermelho (R); à direita, mais azul (B).',
      math: 'Pixel[0, 0] = (R: 255, G: 60, B: 40)   |   Pixel[0, 3] = (R: 20, G: 210, B: 255)',
    },
    {
      title: 'Etapa 2: Dividir por 255 (uint8 → float32 [0, 1])',
      explanation:
        'Redes neurais treinam mal com números grandes como 255. Dividindo tudo por 255, todos os canais passam a morar entre 0.00 e 1.00 — mesmo princípio de escala saudável visto na Lição 1.10.',
      math: '255 / 255 = 1.00   |   128 / 255 = 0.50   |   20 / 255 = 0.08',
    },
    {
      title: 'Etapa 3: Padronizar com média e desvio padrão (ImageNet)',
      explanation:
        'Subtraímos a média de cada canal e dividimos pelo desvio padrão para centralizar perto de zero (valores positivos e negativos equilibrados).',
      math: 'Canal R: (1.00 − 0.485) / 0.229 = +2.25   |   (0.08 − 0.485) / 0.229 = −1.77',
    },
    {
      title: 'Etapa 4: Reorganizar HWC → CHW (exigência do PyTorch)',
      explanation:
        'Bibliotecas de foto (PIL, OpenCV) salvam como [Altura, Largura, Canais] = [4, 4, 3]. Já o PyTorch exige [Canais, Altura, Largura] = [3, 4, 4] — mais a dimensão de lote [N, 3, 4, 4]. Veja o cubo 3D na Anatomia visual acima.',
      math:
        layout === 'HWC'
          ? 'Layout atual: HWC → shape [4, 4, 3] (48 números)'
          : 'Layout atual: CHW → shape [3, 4, 4] → batch [1, 3, 4, 4]',
    },
  ];

  const current = stages[stage];

  const goToStage = (idx: number) => {
    setStage(idx);
    if (idx === 0) {
      setMode('uint8');
      setLayout('HWC');
    } else if (idx === 1) {
      setMode('norm');
    } else if (idx === 2) {
      setMode('std');
    } else {
      setLayout('CHW');
    }
  };

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Acompanhando os 48 números da foto 4×4 RGB
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['uint8', 'uint8 (0–255)'],
            ['norm', '÷ 255 [0, 1]'],
            ['std', 'Padronizado'],
          ] as [Mode, string][]).map(([id, lbl]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === id ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
              }`}
            >
              {lbl}
            </button>
          ))}
          <button
            onClick={() => setLayout((l) => (l === 'HWC' ? 'CHW' : 'HWC'))}
            className="rounded-md border border-[#1D4ED8]/40 bg-[#FBF9F5] px-2.5 py-1 font-mono text-xs font-semibold text-[#1D4ED8]"
          >
            Layout: {layout}
          </button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Pixels', '2. ÷ 255', '3. Média/Std', '4. Layout'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => goToStage(idx)}
            className={`rounded py-1.5 font-mono text-[11px] font-medium transition-colors ${
              stage === idx ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4 font-mono text-xs font-medium text-[#1A1918] tabular-nums">
          <MathLine text={current.math} compact />
        </div>
      </div>

      {/* Numeric 4x4 RGB Preview + Separated Channels directly below the card */}
      <div className="grid gap-4 space-y-3 py-1 sm:grid-cols-4">
        <div className="flex flex-col items-center">
          <div className="mb-2 font-mono text-[10px] font-semibold text-[#1A1918]">Foto 4×4 RGB</div>
          <div className="grid grid-cols-4 gap-0.5 rounded border border-[#E6E2DA] p-0.5">
            {PATCH_R.flatMap((row, r) =>
              row.map((_, c) => (
                <div
                  key={`${r}-${c}`}
                  className="h-8 w-8 rounded-[2px]"
                  style={{ backgroundColor: `rgb(${PATCH_R[r][c]},${PATCH_G[r][c]},${PATCH_B[r][c]})` }}
                />
              )),
            )}
          </div>
          <div className="mt-2 font-mono text-[10px] text-[#625E57]">
            {layout === 'HWC' ? 'Shape: [4, 4, 3]' : 'Shape: [3, 4, 4]'}
          </div>
        </div>

        {[
          { name: 'Canal R', ch: 0 as const, data: PATCH_R, color: '#B84A27', bg: 'rgba(184, 74, 39,0.08)' },
          { name: 'Canal G', ch: 1 as const, data: PATCH_G, color: '#2F6F4E', bg: 'rgba(47, 111, 78,0.08)' },
          { name: 'Canal B', ch: 2 as const, data: PATCH_B, color: '#1D4ED8', bg: 'rgba(29, 78, 216,0.08)' },
        ].map((chan) => (
          <div key={chan.name} className="flex flex-col items-center">
            <div className="mb-2 font-mono text-[10px] font-semibold" style={{ color: chan.color }}>
              {chan.name} {layout === 'CHW' ? `[${chan.ch}, :, :]` : `[:, :, ${chan.ch}]`}
            </div>
            <div className="grid grid-cols-4 gap-0.5">
              {chan.data.flatMap((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="flex h-8 w-9 items-center justify-center rounded-[2px] border border-[#E6E2DA] font-mono text-[9px] font-medium text-[#1A1918] tabular-nums"
                    style={{ backgroundColor: chan.bg }}
                  >
                    {fmtVal(val, chan.ch, mode)}
                  </div>
                )),
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => goToStage(Math.max(0, stage - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {stage + 1} de 4</span>
        <button
          onClick={() => goToStage(Math.min(3, stage + 1))}
          disabled={stage === 3}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
