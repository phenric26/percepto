import { useState } from 'react';

type TransferMode = 'scratch' | 'frozen' | 'partial';

const MODES: {
  id: TransferMode;
  label: string;
  trainableParams: string;
  frozenParams: string;
  blocks: [boolean, boolean, boolean, boolean]; // [Conv1-2, Conv3, Conv4, Head] true = trainable
  note: Record<'small' | 'large', string>;
  valAcc: Record<'small' | 'large', number>;
}[] = [
  {
    id: 'scratch',
    label: 'Treinar do zero',
    trainableParams: '11.18M (100%)',
    frozenParams: '0',
    blocks: [true, true, true, true],
    note: {
      small:
        'Com apenas 200 imagens, 11 milhões de pesos livres decoram o fundo das fotos (overfitting severo).',
      large:
        'Com 50.000 imagens a rede aprende bem, mas exige horas de GPU e muito mais energia.',
    },
    valAcc: { small: 61, large: 93 },
  },
  {
    id: 'frozen',
    label: 'Feature Extraction (congelado)',
    trainableParams: '1.0k (0,01%)',
    frozenParams: '11.18M',
    blocks: [false, false, false, true],
    note: {
      small:
        'Ideal para poucos dados: reaproveita bordas e texturas da ImageNet e treina só a cabeça linear [512 → 2].',
      large:
        'Treina em segundos, mas não adapta filtros de alto nível às particularidades do novo domínio.',
    },
    valAcc: { small: 91, large: 89 },
  },
  {
    id: 'partial',
    label: 'Fine-Tuning parcial (bloco 4 + cabeça)',
    trainableParams: '2.40M (21%)',
    frozenParams: '8.78M',
    blocks: [false, false, true, true],
    note: {
      small:
        'Bom equilíbrio com LR bem baixo, mas exige cuidado para não superajustar nas 200 imagens.',
      large:
        'Melhor resultado em bases médias/grandes: preserva bordas gerais e especializa o último bloco.',
    },
    valAcc: { small: 88, large: 96 },
  },
];

export function TransferLearningWalkthrough() {
  const [modeId, setModeId] = useState<TransferMode>('frozen');
  const [datasetSize, setDatasetSize] = useState<'small' | 'large'>('small');

  const mode = MODES.find((m) => m.id === modeId) ?? MODES[1];
  const acc = mode.valAcc[datasetSize];

  const stages = [
    { name: 'Conv 1–2', sub: 'bordas e cores', x: 24, w: 126 },
    { name: 'Conv 3', sub: 'texturas', x: 176, w: 118 },
    { name: 'Conv 4', sub: 'partes/formas', x: 320, w: 126 },
    { name: 'Nova Cabeça', sub: 'Linear [512→2]', x: 476, w: 146 },
  ];

  return (
    <div className="my-6 space-y-6">
      {/* Mode & dataset selectors */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E6E2DA] pb-3">
        <div className="flex flex-wrap gap-4 text-xs">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setModeId(m.id)}
              className={`border-b-2 pb-1 transition-colors ${
                modeId === m.id
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex gap-4 font-mono text-xs">
          <button
            onClick={() => setDatasetSize('small')}
            className={`border-b-2 pb-0.5 ${
              datasetSize === 'small'
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57]'
            }`}
          >
            200 fotos
          </button>
          <button
            onClick={() => setDatasetSize('large')}
            className={`border-b-2 pb-0.5 ${
              datasetSize === 'large'
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57]'
            }`}
          >
            50.000 fotos
          </button>
        </div>
      </div>

      {/* ResNet-18 Backbone SVG */}
      <div className="overflow-x-auto py-2">
        <svg viewBox="0 0 650 135" className="mx-auto w-full max-w-[740px]">
          {stages.map((st, idx) => {
            const trainable = mode.blocks[idx];
            return (
              <g key={st.name}>
                <rect
                  x={st.x}
                  y="24"
                  width={st.w}
                  height="72"
                  rx="4"
                  fill={trainable ? 'rgba(29, 78, 216, 0.10)' : '#F3EFE8'}
                  stroke={trainable ? '#1D4ED8' : '#C9C3B8'}
                  strokeWidth={trainable ? 1.8 : 1.2}
                />
                <text
                  x={st.x + st.w / 2}
                  y="52"
                  textAnchor="middle"
                  className={`font-mono text-[10.5px] font-medium ${
                    trainable ? 'fill-[#1D4ED8]' : 'fill-[#625E57]'
                  }`}
                >
                  {st.name}
                </text>
                <text
                  x={st.x + st.w / 2}
                  y="70"
                  textAnchor="middle"
                  className="fill-[#625E57] font-mono text-[9.5px]"
                >
                  {st.sub}
                </text>
                <text
                  x={st.x + st.w / 2}
                  y="114"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-medium ${
                    trainable ? 'fill-[#1D4ED8]' : 'fill-[#625E57]'
                  }`}
                >
                  {trainable ? 'treinando' : 'congelado'}
                </text>
                {idx < stages.length - 1 && (
                  <line
                    x1={st.x + st.w + 3}
                    y1="60"
                    x2={stages[idx + 1].x - 3}
                    y2="60"
                    stroke="#1A1918"
                    strokeWidth="1.2"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Metrics */}
      <div className="grid gap-6 border-t border-[#E6E2DA] pt-4 sm:grid-cols-3">
        <div>
          <div className="font-mono text-[11px] text-[#625E57]">Pesos treináveis</div>
          <div className="mt-0.5 font-mono text-base font-medium text-[#1D4ED8] tabular-nums">
            {mode.trainableParams}
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] text-[#625E57]">Pesos congelados</div>
          <div className="mt-0.5 font-mono text-base font-medium text-[#625E57] tabular-nums">
            {mode.frozenParams}
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] text-[#625E57]">Acurácia típica (validação)</div>
          <div
            className={`mt-0.5 font-mono text-base font-medium tabular-nums ${
              acc >= 88 ? 'text-[#1D4ED8]' : 'text-[#B84A27]'
            }`}
          >
            ~{acc}%
          </div>
        </div>
      </div>

      <p className="max-w-[65ch] border-l-2 border-[#E6E2DA] py-1 pl-4 text-sm leading-[1.68] text-[#1A1918]">
        {mode.note[datasetSize]}
      </p>
    </div>
  );
}
