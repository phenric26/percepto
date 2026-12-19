import { useEffect, useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';

export function ResNetStepWalkthrough() {
  const [mode, setMode] = useState<'plain' | 'resnet'>('resnet');
  const [stage, setStage] = useState(0);
  const [pulseStep, setPulseStep] = useState<number>(0); // 0..4 backprop pulse travel
  const [pulsing, setPulsing] = useState(false);

  const isRes = mode === 'resnet';

  useEffect(() => {
    if (!pulsing) return;
    const timer = window.setInterval(() => {
      setPulseStep((p) => {
        if (p >= 4) {
          setPulsing(false);
          return 4;
        }
        return p + 1;
      });
    }, 520);
    return () => window.clearInterval(timer);
  }, [pulsing]);

  const firePulse = () => {
    setPulseStep(0);
    setPulsing(true);
  };

  const stages = isRes
    ? [
        {
          title: 'Etapa 1: O atalho 3D de identidade (+ x)',
          explanation:
            'Em vez de pedir à camada para reaprender y = H(x) do zero, pedimos apenas o ajuste (resíduo) F(x) e somamos a entrada x de volta por uma ponte superior.',
          math: 'Bloco Residual:  y = F(x) + x   (onde F(x) é o ajuste pequeno)',
        },
        {
          title: 'Etapa 2: Se o bloco não ajudar, basta F(x) = 0',
          explanation:
            'Na rede plana, copiar a entrada intacta exige calibrar dezenas de filtros. Na ResNet, zerar F(x) entrega y = x de graça!',
          math: 'Se F(x) = 0   →   y = 0 + x = x  (saída intacta!)',
        },
        {
          title: 'Etapa 3: Autoestrada do gradiente no Backprop',
          explanation:
            'Clique em "Disparar pulso (Backprop)": na ponte verde o termo "+ 1" leva o gradiente direto da camada 30 até a camada 1 sem encolher!',
          math: '∂y / ∂x = ∂F/∂x + 1   →   nunca zera no caminho de volta!',
        },
        {
          title: 'Etapa 4: Alinhamento de shape (Conv 1×1)',
          explanation:
            'Quando stride = 2 ou o número de canais muda (ex.: 64 → 128), o atalho usa uma Conv 1×1 (+ BN) para igualar exatamente o volume [C, H, W] antes do "+".',
          math: 'Shape diferente? Atalho usa Conv 1×1 (stride=2) + BN antes do "+"',
        },
      ]
    : [
        {
          title: 'Etapa 1: Rede plana precisa reconstruir tudo',
          explanation:
            'Sem atalho, cada camada recebe apenas a saída transformada da camada anterior: y = F(x).',
          math: 'Rede Plana:  y = f_L( … f₂(f₁(x)) … )',
        },
        {
          title: 'Etapa 2: Difícil aprender até a função identidade',
          explanation:
            'Para deixar a informação passar sem distorcer, os pesos precisam emular perfeitamente a identidade através de várias camadas não-lineares.',
          math: 'Aprender F(x) = x com ReLU + Conv é bem mais difícil que F(x) = 0',
        },
        {
          title: 'Etapa 3: O pulso de gradiente morre no caminho',
          explanation:
            'Clique em "Disparar pulso (Backprop)": multiplicando ×0.7 por camada, o pulso vermelho quase desaparece antes de chegar à camada 1!',
          math: '0.7³⁰ ≈ 0.00002  (as primeiras camadas quase param de aprender)',
        },
        {
          title: 'Etapa 4: Degradação após ~20 camadas',
          explanation:
            'É por isso que a VGG-32 perdeu para a VGG-19 até nos dados de treino. A conexão residual (+ x) abriu caminho para ResNet-152, GPT e Llama.',
          math: 'Resultado: erro sobe com profundidade sem atalho residual',
        },
      ];

  const current = stages[stage];

  const gradBars = isRes
    ? [
        { lbl: 'C30', pct: 100, val: '1.00' },
        { lbl: 'C20', pct: 94, val: '0.94' },
        { lbl: 'C10', pct: 88, val: '0.88' },
        { lbl: 'C5', pct: 84, val: '0.84' },
        { lbl: 'C1', pct: 80, val: '0.80' },
      ]
    : [
        { lbl: 'C30', pct: 100, val: '1.00' },
        { lbl: 'C20', pct: 28, val: '0.028' },
        { lbl: 'C10', pct: 10, val: '0.0008' },
        { lbl: 'C5', pct: 4, val: '0.0001' },
        { lbl: 'C1', pct: 2, val: '0.00002' },
      ];

  // Pulse travels right-to-left (C30 -> C1)
  const pulseX = [528, 420, 300, 180, 74][pulseStep];
  const pulseY = isRes ? 44 : 114;
  const pulseRadius = isRes ? 10 : Math.max(2.5, 10 - pulseStep * 2);
  const pulseOpacity = isRes ? 1 : Math.max(0.22, 1 - pulseStep * 0.2);

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · 3D animado</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Ponte 3D Residual (+ x) salvando o pulso de gradiente
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => { setMode('plain'); setPulseStep(0); }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${!isRes ? 'bg-[#B84A27] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
          >
            Rede Plana
          </button>
          <button
            onClick={() => { setMode('resnet'); setPulseStep(0); }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${isRes ? 'bg-[#2F6F4E] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
          >
            ResNet (+ x)
          </button>
          <button
            onClick={firePulse}
            className="inline-flex items-center gap-1 rounded-md bg-[#1D4ED8] px-3 py-1 text-xs font-medium text-[#FBF9F5] hover:opacity-85"
          >
            <Play className="h-3 w-3 fill-current" />
            Disparar pulso
          </button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Fórmula', '2. Identidade', '3. Pulso', '4. Shapes'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => setStage(idx)}
            className={`rounded py-1.5 font-mono text-[11px] font-medium ${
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

      {/* 3D Isometric Highway + Animated Backprop Pulse */}
      <div className="mb-4 overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 600 180" className="mx-auto w-full max-w-[600px]">
          <text x="300" y="18" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">
            {isRes
              ? 'Autoestrada 3D (+ x): o pulso de gradiente volta intacto da direita para a esquerda'
              : 'Sem atalho: o pulso atravessa todas as placas e encolhe a cada camada'}
          </text>

          {/* 3D Isometric Conv Slabs */}
          {[
            { x: 56, label: 'x (C1)', color: '#1D4ED8', top: '#4D7FFF', side: '#0030B8' },
            { x: 170, label: 'Conv 1', color: '#625E57', top: '#625E57', side: '#1A1918' },
            { x: 290, label: 'Conv 2', color: '#625E57', top: '#625E57', side: '#1A1918' },
            { x: 410, label: 'Conv 3', color: '#625E57', top: '#625E57', side: '#1A1918' },
            { x: 514, label: 'Saída', color: isRes ? '#2F6F4E' : '#B84A27', top: isRes ? '#22B57B' : '#EC4B5B', side: isRes ? '#07613C' : '#A31B29' },
          ].map((s) => (
            <g key={s.label}>
              <rect x={s.x} y="82" width="32" height="62" fill={s.color} stroke="#FBF9F5" strokeWidth="0.9" />
              <polygon points={`${s.x},82 ${s.x + 32},82 ${s.x + 48},66 ${s.x + 16},66`} fill={s.top} stroke="#FBF9F5" strokeWidth="0.9" />
              <polygon points={`${s.x + 32},82 ${s.x + 48},66 ${s.x + 48},128 ${s.x + 32},144`} fill={s.side} stroke="#FBF9F5" strokeWidth="0.9" />
              <text x={s.x + 20} y="162" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">
                {s.label}
              </text>
            </g>
          ))}

          {/* Plain path line */}
          <line x1="88" y1="114" x2="514" y2="114" stroke="#625E57" strokeWidth="2" strokeDasharray="4 3" />

          {/* Residual overhead 3D bridge */}
          <path
            d="M 74 66 L 74 44 L 528 44 L 528 66"
            fill="none"
            stroke={isRes ? '#2F6F4E' : '#E6E2DA'}
            strokeWidth={isRes ? 3.5 : 1.5}
            strokeDasharray={isRes ? undefined : '4 4'}
            style={{ transition: 'all 350ms ease' }}
          />
          {isRes && (
            <text x="300" y="37" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-bold">
              Atalho (+ x) · derivada = +1
            </text>
          )}

          {/* Animated gradient pulse sphere */}
          <circle
            cx={pulseX}
            cy={pulseY}
            r={pulseRadius}
            fill={isRes ? '#2F6F4E' : '#B84A27'}
            stroke="#FBF9F5"
            strokeWidth="2"
            opacity={pulseOpacity}
            style={{ transition: 'all 480ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </svg>
      </div>

      {/* Gradient strength bars */}
      <div className="space-y-3 py-1">
        <div className="mb-3 flex items-center justify-between text-xs text-[#625E57]">
          <span className="font-mono font-semibold">Força do gradiente voltando da saída (C30 → C1)</span>
          <span className="font-mono font-semibold" style={{ color: isRes ? '#2F6F4E' : '#B84A27' }}>
            {isRes ? 'Autoestrada +1' : 'Decaimento ×0.7/camada'}
          </span>
        </div>
        <div className="grid grid-cols-5 items-end gap-3" style={{ height: 112 }}>
          {gradBars.map((b) => (
            <div key={b.lbl} className="flex h-full flex-col items-center justify-end gap-1">
              <span className="font-mono text-[10px] font-semibold text-[#1A1918] tabular-nums">{b.val}</span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className="w-10 rounded-t transition-all duration-300"
                  style={{ height: `${b.pct}%`, backgroundColor: isRes ? '#2F6F4E' : '#B84A27', opacity: 0.85 }}
                />
              </div>
              <span className="font-mono text-[10px] text-[#625E57]">{b.lbl}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => setStage((s) => Math.max(0, s - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {stage + 1} de 4</span>
        <button
          onClick={() => setStage((s) => Math.min(3, s + 1))}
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
