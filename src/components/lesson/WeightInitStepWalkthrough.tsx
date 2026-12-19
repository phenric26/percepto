import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type InitId = 'zero' | 'high' | 'small' | 'he';

const INITS: Record<
  InitId,
  {
    label: string;
    tone: string;
    color: string;
    bars: { layer: string; pct: number; text: string }[];
    stages: { title: string; explanation: string; math: string }[];
  }
> = {
  zero: {
    label: 'Tudo Zero',
    tone: 'bg-[#B84A27] text-[#FBF9F5]',
    color: '#B84A27',
    bars: [
      { layer: 'C1', pct: 0, text: '0' },
      { layer: 'C2', pct: 0, text: '0' },
      { layer: 'C3', pct: 0, text: '0' },
      { layer: 'C5', pct: 0, text: '0' },
      { layer: 'C10', pct: 0, text: '0' },
    ],
    stages: [
      {
        title: 'Etapa 1: O problema da simetria',
        explanation:
          'Pode parecer seguro começar todos os pesos em 0. Mas se todos os neurônios de uma camada recebem exatamente o mesmo peso inicial, eles calculam exatamente a mesma saída z e recebem exatamente o mesmo gradiente na volta.',
        math: 'w₁ = w₂ = w₃ = 0   →   h₁ = h₂ = h₃   →   grad₁ = grad₂ = grad₃',
      },
      {
        title: 'Etapa 2: 512 neurônios viram apenas 1',
        explanation:
          'Mesmo depois de milhares de passos de treino, todos os neurônios dessa camada continuam cópias idênticas uns dos outros. A rede perde toda a sua capacidade de aprender padrões diferentes.',
        math: '512 neurônios idênticos  ≡  1 único neurônio efetivo',
      },
      {
        title: 'Etapa 3: Como quebrar a simetria',
        explanation:
          'Por isso sempre inicializamos os pesos com números aleatórios pequenos diferentes entre si (bias podem começar em 0). A questão crucial passa a ser o tamanho exato dessa variação aleatória.',
        math: 'Regra de ouro: pesos aleatórios ≠ 0   |   bias = 0',
      },
      {
        title: 'Etapa 4: Magnitude do sinal nas camadas',
        explanation:
          'Com todos os pesos em zero, nenhum sinal atravessa a rede (barra zerada em todas as camadas). O treino fica congelado desde a primeira época.',
        math: 'Resultado: treino morto por simetria perfeita',
      },
    ],
  },
  high: {
    label: 'Var = 1 (Grande demais)',
    tone: 'bg-[#B84A27] text-[#FBF9F5]',
    color: '#B84A27',
    bars: [
      { layer: 'C1', pct: 18, text: '512' },
      { layer: 'C2', pct: 38, text: '2.6×10⁵' },
      { layer: 'C3', pct: 58, text: '1.3×10⁸' },
      { layer: 'C5', pct: 80, text: '3.5×10¹³' },
      { layer: 'C10', pct: 100, text: '1.2×10²⁷' },
    ],
    stages: [
      {
        title: 'Etapa 1: Como a variância se multiplica',
        explanation:
          'Pense em um telefone sem fio com 512 entradas por camada. Quando somamos 512 produtos wᵢ·xᵢ, a variância da saída é multiplicada por fan_in · Var(w).',
        math: 'Var(z) = fan_in · Var(w) · Var(x)   (com fan_in = 512)',
      },
      {
        title: 'Etapa 2: Var(w) = 1 explode em 1 única camada',
        explanation:
          'Mesmo com pesos aparentemente inocentes (média 0, variância 1), multiplicar por 512 já amplia a variância em 512× logo na 1ª camada!',
        math: 'Camada 1: 512 × 1 × 1 = 512   |   desvio padrão ≈ 22.6× maior',
      },
      {
        title: 'Etapa 3: Conta após 10 camadas',
        explanation:
          'Em 10 camadas seguidas, esse fator se multiplica por ele mesmo 10 vezes. O número cresce tão rápido que estoura a memória numérica de ponto flutuante (overflow → NaN).',
        math: 'Camada 10: 512¹⁰ = 1.2 × 10²⁷   →   explosão (NaN / Inf)',
      },
      {
        title: 'Etapa 4: Magnitude do sinal nas camadas',
        explanation:
          'As barras crescem violentamente camada após camada (escala logarítmica para caber na tela). Qualquer gradiente vindo da saída também explode.',
        math: 'Diagnóstico: pesos iniciais grandes demais para fan_in = 512',
      },
    ],
  },
  small: {
    label: 'Var = 0.001 (Pequeno demais)',
    tone: 'bg-[#1A1918] text-[#FBF9F5]',
    color: '#625E57',
    bars: [
      { layer: 'C1', pct: 76, text: '0.51' },
      { layer: 'C2', pct: 52, text: '0.26' },
      { layer: 'C3', pct: 34, text: '0.13' },
      { layer: 'C5', pct: 16, text: '0.035' },
      { layer: 'C10', pct: 4, text: '0.0013' },
    ],
    stages: [
      {
        title: 'Etapa 1: O oposto da explosão',
        explanation:
          'Para fugir do NaN, alguém pode tentar pesos minúsculos (Var = 0.001). Mas agora o multiplicador por camada cai para 0.512 — pouco mais da metade do sinal original.',
        math: 'Camada 1: 512 × 0.001 = 0.512   (perde quase metade a cada camada)',
      },
      {
        title: 'Etapa 2: O telefone sem fio vai sussurrando',
        explanation:
          'Na camada 2 sobra só 26% da variância; na camada 5 apenas 3.5%. O sinal útil da entrada se apaga antes mesmo de chegar ao final da rede.',
        math: '0.512⁵ = 0.035   |   0.512¹⁰ ≈ 0.0013',
      },
      {
        title: 'Etapa 3: Impacto em redes ReLU profundas',
        explanation:
          'Se ainda usarmos ReLU (que zera metade das saídas negativas), o sinal encolhe ainda mais rápido: em 50 camadas, 0.5⁵⁰ = 8.8 × 10⁻¹⁶ — praticamente zero absoluto!',
        math: 'Com ReLU sem compensação (50 camadas): 0.5⁵⁰ = 8.8 × 10⁻¹⁶',
      },
      {
        title: 'Etapa 4: Magnitude do sinal nas camadas',
        explanation:
          'As barras encolhem até sumir. Na volta (Backpropagation), os gradientes ficam minúsculos e as primeiras camadas param de aprender (vanishing gradient).',
        math: 'Diagnóstico: variância pequena demais apaga o sinal profundo',
      },
    ],
  },
  he: {
    label: 'Kaiming / He (ReLU)',
    tone: 'bg-[#2F6F4E] text-[#FBF9F5]',
    color: '#2F6F4E',
    bars: [
      { layer: 'C1', pct: 64, text: '1.00' },
      { layer: 'C2', pct: 66, text: '1.02' },
      { layer: 'C3', pct: 62, text: '0.98' },
      { layer: 'C5', pct: 65, text: '1.01' },
      { layer: 'C10', pct: 63, text: '0.99' },
    ],
    stages: [
      {
        title: 'Etapa 1: O alvo ideal: manter Var(z) ≈ Var(x)',
        explanation:
          'A ideia de Xavier/Glorot (2010) para Sigmoid/Tanh e de Kaiming/He (2015) para ReLU é simples: escolher a variância dos pesos exatamente para cancelar o tamanho de fan_in.',
        math: 'Xavier (Sigmoid/Tanh): Var(w) = 2 / (fan_in + fan_out)',
      },
      {
        title: 'Etapa 2: Por que He usa fator 2 com ReLU',
        explanation:
          'Como a ReLU zera tudo o que é negativo (metade dos neurônios em média), o fan_in efetivo cai pela metade. O fator 2 no numerador compensa exatamente essa metade desligada.',
        math: 'Kaiming/He (ReLU): Var(w) = 2 / fan_in   →   std = √(2 / fan_in)',
      },
      {
        title: 'Etapa 3: Conta real para fan_in = 512',
        explanation:
          'Calculamos 2 / 512 = 0.003906 e tiramos a raiz quadrada: std ≈ 0.0625. Sorteando pesos de Normal(0, 0.0625), o produto fan_in × Var(w) × ½ da ReLU crava exatamente 1.0!',
        math: '512 × (0.0625)² × 0.5  =  512 × 0.003906 × 0.5  =  1.00',
      },
      {
        title: 'Etapa 4: Magnitude estável em todas as camadas',
        explanation:
          'As barras permanecem próximas de 1.0 da primeira à décima (ou quinquagésima!) camada. O sinal flui limpo na ida e os gradientes voltam saudáveis na volta.',
        math: 'Resultado: equilíbrio perfeito em redes profundas com ReLU',
      },
    ],
  },
};

export function WeightInitStepWalkthrough() {
  const [init, setInit] = useState<InitId>('he');
  const [stage, setStage] = useState(0);

  const info = INITS[init];
  const current = info.stages[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Telefone sem fio de 10 camadas (fan_in = 512)
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(INITS) as InitId[]).map((id) => (
            <button
              key={id}
              onClick={() => setInit(id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                init === id
                  ? INITS[id].tone
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {INITS[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Regra', '2. Efeito', '3. Conta', '4. Barras'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => setStage(idx)}
            className={`rounded py-1.5 font-mono text-[11px] font-medium transition-colors ${
              stage === idx
                ? 'bg-[#1A1918] text-[#FBF9F5]'
                : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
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

      <div className="space-y-3 py-1">
        <div className="mb-3 flex items-center justify-between text-xs text-[#625E57]">
          <span className="font-mono font-semibold">Variância do sinal por camada</span>
          <span className="font-mono" style={{ color: info.color }}>
            {info.label}
          </span>
        </div>
        <div className="grid grid-cols-5 items-end gap-3 pt-2" style={{ height: 140 }}>
          {info.bars.map((b) => (
            <div key={b.layer} className="flex h-full flex-col items-center justify-end gap-1.5">
              <span className="font-mono text-[10px] font-semibold text-[#1A1918] tabular-nums">
                {b.text}
              </span>
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className="w-10 rounded-t transition-all duration-300"
                  style={{
                    height: `${Math.max(b.pct, init === 'zero' ? 2 : 5)}%`,
                    backgroundColor: info.color,
                    opacity: init === 'zero' ? 0.3 : 0.88,
                  }}
                />
              </div>
              <span className="font-mono text-[10px] text-[#625E57]">{b.layer}</span>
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
        <span className="font-mono text-xs text-[#625E57] tabular-nums">
          Etapa {stage + 1} de 4
        </span>
        <button
          onClick={() => setStage((s) => Math.min(3, s + 1))}
          disabled={stage === 3}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] hover:opacity-85 disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
