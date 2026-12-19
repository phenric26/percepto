import { useState } from 'react';
import { MathLine } from './MathEquation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type BugId = 'nan' | 'flat' | 'dead-relu' | 'overfit';

const CASES: Record<
  BugId,
  {
    label: string;
    curve: string;
    curveSecondary?: string;
    curveColor: string;
    status: string;
    stages: { title: string; explanation: string; math: string }[];
  }
> = {
  nan: {
    label: 'Loss = NaN',
    curve: 'M 40 106 L 115 92 L 185 68 L 238 22',
    curveColor: '#B84A27',
    status: 'Explosão numérica no passo 14',
    stages: [
      {
        title: 'Etapa 1: Sintoma — a Loss dispara e vira NaN',
        explanation:
          'Durante o treino, a Loss cai por alguns passos, depois dispara subitamente (1.2 → 18.4 → 940.0) e finalmente vira NaN ("Not a Number"). A partir daí todos os pesos ficam contaminados.',
        math: 'Passo 10: 1.24   →   Passo 12: 48.7   →   Passo 14: NaN',
      },
      {
        title: 'Etapa 2: Teste rápido de isolamento',
        explanation:
          'Reduza a Learning Rate em 10× e verifique se há alguma operação de log(0), divisão por zero ou ausência de gradient clipping antes de mexer na arquitetura.',
        math: 'Checar: lr atual / 10  |  clamp(ŷ, 1e-7, 1−1e-7)  |  max_norm = 1.0',
      },
      {
        title: 'Etapa 3: Causa raiz encontrada',
        explanation:
          'Normalmente o NaN nasce de três culpados: Learning Rate alta demais (divergência da Lição 1.4), BCE sem clamping recebendo 0/1 exato (Lição 1.6), ou inicialização grande demais (Lição 1.10).',
        math: 'Causa mais comum: passo maior que a estabilidade do vale ou log(0)',
      },
      {
        title: 'Etapa 4: Correção aplicada',
        explanation:
          'Com lr menor + warmup curto + clip_grad_norm_(1.0) + BCEWithLogitsLoss (que já faz o cálculo logarítmico estável internamente), a Loss volta a cair suavemente.',
        math: 'PyTorch: use nn.BCEWithLogitsLoss() + clip_grad_norm_(params, 1.0)',
      },
    ],
  },
  flat: {
    label: 'Loss travada',
    curve: 'M 40 60 L 140 59 L 250 61 L 360 59 L 440 60',
    curveColor: '#B84A27',
    status: 'Sem queda após 200 passos',
    stages: [
      {
        title: 'Etapa 1: Sintoma — linha reta e acurácia no chute',
        explanation:
          'A Loss fica estacionada sempre perto do chute inicial (ex.: 0.693 na BCE binária = ln(2), o equivalente a 50% de chute aleatório).',
        math: 'Passo 0: 0.693   |   Passo 100: 0.693   |   Passo 200: 0.692',
      },
      {
        title: 'Etapa 2: Teste Overfit-One-Batch (60 segundos)',
        explanation:
          'Pegue apenas 8 a 32 exemplos do treino e tente fazer a Loss ir para 0 em 200 passos. Se não conseguir decorar nem 16 exemplos, o bug está no código, no lr ou na loss — nunca nos dados!',
        math: '16 exemplos → 200 passos → Loss deve cair perto de 0.00 (100% acc)',
      },
      {
        title: 'Etapa 3: Causa raiz encontrada',
        explanation:
          'Imprima a norma dos gradientes por camada: gradientes todos zero denunciam grafo desconectado (detach acidental), falta de loss.backward(), esquecimento de optimizer.step(), ou lr 100× pequena demais.',
        math: 'Checar: requires_grad=True · loss.backward() · optimizer.zero_grad()',
      },
      {
        title: 'Etapa 4: Correção aplicada',
        explanation:
          'Teste três taxas de aprendizado (lr/10, lr, lr×10) e confirme o loop padrão de 4 linhas do PyTorch. Na hora, o teste Overfit-One-Batch zera a Loss e libera o treino completo.',
        math: 'zero_grad() → forward → loss.backward() → step()',
      },
    ],
  },
  'dead-relu': {
    label: 'Dead ReLU (90% zeros)',
    curve: 'M 40 58 L 95 72 L 170 84 L 440 85',
    curveColor: '#B84A27',
    status: '87% das ativações zeradas na camada 2',
    stages: [
      {
        title: 'Etapa 1: Sintoma — queda inicial seguida de platô',
        explanation:
          'A rede aprende um pouquinho nos primeiros passos e depois estaciona para sempre em uma acurácia mediana, mesmo tendo muitos neurônios.',
        math: 'Camada 1: 12% zeros (ok)   |   Camada 2: 87% zeros (crítico!)',
      },
      {
        title: 'Etapa 2: Checando estatísticas de ativação',
        explanation:
          'A regra prática do debug é clara: se mais de 50% das saídas de uma camada ReLU ficam sempre em 0, uma grande parte dos neurônios morreu.',
        math: 'fraction_zero > 0.50  →  alerta DEAD_NEURONS',
      },
      {
        title: 'Etapa 3: Causa raiz encontrada',
        explanation:
          'Com lr alta ou bias muito negativo, z = w·x + b pode cair abaixo de 0 para todos os exemplos. Aí ReLU(z) = 0 e sua derivada também é 0 — o neurônio nunca mais recebe atualização.',
        math: 'z < 0 para todos os dados  →  ReLU = 0 e gradiente = 0 (morto)',
      },
      {
        title: 'Etapa 4: Correção aplicada',
        explanation:
          'Reduza a Learning Rate, use inicialização Kaiming/He (Lição 1.10) com bias = 0, ou troque ReLU por Leaky ReLU (α = 0.01) / GELU para manter um pequeno gradiente no lado negativo.',
        math: 'Fix: He init + bias=0 + lr menor  ou  LeakyReLU(0.01) / GELU',
      },
    ],
  },
  overfit: {
    label: 'Treino 100% / Teste 55%',
    curve: 'M 40 52 Q 150 98 440 128',
    curveSecondary: 'M 40 56 Q 160 100 220 98 Q 310 92 440 34',
    curveColor: '#1D4ED8',
    status: 'Gap grande entre treino e teste',
    stages: [
      {
        title: 'Etapa 1: Sintoma — Loss cai no treino, sobe no teste',
        explanation:
          'A linha azul (Treino) cai lindamente perto de zero, mas a linha tracejada vermelha (Teste) faz um "U" e volta a subir. A rede está decorando ruído em vez de aprender o padrão.',
        math: 'Treino: 100% (Loss 0.01)   |   Teste: 55% (Loss 1.42 ↑)',
      },
      {
        title: 'Etapa 2: Verificação de dados antes de regularizar',
        explanation:
          'Antes de culpar o modelo, confira 5 pares aleatórios (entrada, rótulo) e confirme que não há vazamento de dados (exemplos repetidos no treino e no teste).',
        math: 'Checar: distribuição igual · zero duplicatas entre treino e teste',
      },
      {
        title: 'Etapa 3: Causa raiz encontrada',
        explanation:
          'A rede tem capacidade (parâmetros) demais para a quantidade de dados disponíveis — como o experimento de Zhang et al. (2017) com rótulos aleatórios.',
        math: 'Gap = Loss_teste − Loss_treino  cresce continuamente',
      },
      {
        title: 'Etapa 4: Correção aplicada',
        explanation:
          'Aplique as ferramentas da Lição 1.8 em ordem: Early Stopping, mais dados / Data Augmentation, AdamW com weight decay e Dropout (p = 0.2 a 0.5 em MLPs).',
        math: 'Fix: Early Stopping → L2 / AdamW → Dropout → menos camadas',
      },
    ],
  },
};

export function DebuggingStepWalkthrough() {
  const [bug, setBug] = useState<BugId>('nan');
  const [stage, setStage] = useState(0);

  const info = CASES[bug];
  const current = info.stages[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Pronto-socorro de redes neurais: 4 diagnósticos reais
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(CASES) as BugId[]).map((id) => (
            <button
              key={id}
              onClick={() => {
                setBug(id);
                setStage(0);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                bug === id
                  ? 'bg-[#B84A27] text-[#FBF9F5]'
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {CASES[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Sintoma', '2. Teste', '3. Causa', '4. Cura'].map((lbl, idx) => (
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

      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 480 155" className="mx-auto w-full max-w-[480px]">
          <line x1="36" y1="132" x2="454" y2="132" stroke="#C9C3B8" strokeWidth="1.2" />
          <line x1="36" y1="20" x2="36" y2="132" stroke="#C9C3B8" strokeWidth="1.2" />
          <text x="24" y="28" textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">Loss</text>
          <text x="454" y="146" textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">passos de treino</text>

          {/* Problem curve (fades slightly on cure stage) */}
          <path
            d={info.curve}
            fill="none"
            stroke={info.curveColor}
            strokeWidth="2.4"
            opacity={stage === 3 ? 0.25 : 1}
          />
          {info.curveSecondary && (
            <path
              d={info.curveSecondary}
              fill="none"
              stroke="#B84A27"
              strokeWidth="2.2"
              strokeDasharray="5 3"
              opacity={stage === 3 ? 0.25 : 1}
            />
          )}

          {/* Healthy curve revealed on cure stage */}
          {stage === 3 && (
            <path
              d="M 40 52 Q 150 98 440 120"
              fill="none"
              stroke="#2F6F4E"
              strokeWidth="2.8"
            />
          )}

          <text
            x="448"
            y="24"
            textAnchor="end"
            className="font-mono text-[9.5px] font-semibold"
            fill={stage === 3 ? '#2F6F4E' : '#B84A27'}
          >
            {stage === 3 ? 'Após correção: curva saudável' : info.status}
          </text>
        </svg>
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
