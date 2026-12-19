import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MathLine } from './MathEquation';

export function EmbeddingStepWalkthrough() {
  const [mode, setMode] = useState<'id' | 'onehot' | 'dense'>('dense');
  const [stage, setStage] = useState(0);

  const stages = [
    {
      title: 'Etapa 1: Por que IDs inteiros puros enganam a rede',
      explanation:
        'Se "gato = 1", "carro = 2" e "cão = 3", a rede pensa matematicamente que "carro está bem no meio de gato e cão" — uma relação totalmente falsa!',
      math: 'ID("gato") = 1  |  ID("carro") = 2  |  ID("cão") = 3  (média falsa!)',
    },
    {
      title: 'Etapa 2: One-hot resolve a ordem falsa, mas isola tudo',
      explanation:
        'Com one-hot, cada palavra vira um vetor gigante cheio de zeros com apenas um "1". Em um vocabulário de 50.257 tokens (GPT-2), são 50.256 zeros desperdiçados — e "gato" e "cão" ficam igualmente distantes de "geladeira".',
      math: 'Shape one-hot: [50.257]  |  produto escalar("gato", "cão") = 0',
    },
    {
      title: 'Etapa 3: Embedding denso comprime e aprende significado',
      explanation:
        'A camada nn.Embedding troca o vetor esparso por uma linha pequena e densa (ex.: 256 ou 768 números reais) ajustada via Backpropagation. Palavras usadas em contextos parecidos ficam vizinhas!',
      math: 'Shape: [B, T] → nn.Embedding(V, C) → [B, T, C]  (ex.: [1, 4, 256])',
    },
    {
      title: 'Etapa 4: Comparando memória em GPT-2 (V = 50.257, C = 768)',
      explanation:
        'Em vez de multiplicar uma matriz gigante por 50.256 zeros, o PyTorch apenas lê a linha exata E[token_id] — o mesmo resultado matemático em microssegundos!',
      math: 'one-hot × E  ≡  E[token_id]  |  50.257 × 768 = 38.6M parâmetros',
    },
  ];

  const current = stages[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Comparando ID inteiro vs. one-hot vs. Embedding denso
          </h4>
        </div>
        <div className="flex gap-1.5">
          {([
            ['id', 'ID puro'],
            ['onehot', 'One-hot'],
            ['dense', 'Denso'],
          ] as const).map(([id, lbl]) => (
            <button
              key={id}
              onClick={() => {
                setMode(id);
                setStage(id === 'id' ? 0 : id === 'onehot' ? 1 : 2);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                mode === id ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. ID', '2. One-hot', '3. Denso', '4. Lookup'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => {
              setStage(idx);
              if (idx === 0) setMode('id');
              if (idx === 1) setMode('onehot');
              if (idx >= 2) setMode('dense');
            }}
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
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4">
          <MathLine text={current.math} compact />
        </div>
      </div>

      <div className="grid gap-3 space-y-3 py-1 sm:grid-cols-3">
        {[
          {
            id: 'id',
            title: 'ID inteiro',
            rep: 'gato → 1\ncarro → 2\ncão → 3',
            bad: 'Ordem artificial falsa',
            tone: 'border-[#B84A27]/40 bg-[#B84A27]/5',
          },
          {
            id: 'onehot',
            title: 'One-hot',
            rep: 'gato → [1,0,0,…,0]\ncão  → [0,0,1,…,0]',
            bad: '99.998% zeros · sem semântica',
            tone: 'border-[#C9C3B8] bg-[#F3EFE8]',
          },
          {
            id: 'dense',
            title: 'Embedding denso',
            rep: 'gato → [0.00, 0.00, 0.95, 0.05]\ncão  → [0.00, 0.05, 0.92, 0.05]',
            bad: 'Compacto · aprende vizinhança!',
            tone: 'border-[#2F6F4E]/50 bg-[#2F6F4E]/8',
          },
        ].map((card) => (
          <div
            key={card.id}
            className={`rounded-md border p-3 transition-opacity ${card.tone} ${
              mode === card.id ? 'opacity-100 ring-1 ring-[#1D4ED8]/30' : 'opacity-55'
            }`}
          >
            <div className="mb-1.5 text-xs font-bold text-[#1A1918]">{card.title}</div>
            <pre className="whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-[#625E57]">
              {card.rep}
            </pre>
            <div className="mt-2 text-[11px] font-medium text-[#625E57]">{card.bad}</div>
          </div>
        ))}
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
