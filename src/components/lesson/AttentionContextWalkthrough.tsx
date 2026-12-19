import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  BANCO_DINHEIRO_PRESET,
  BANCO_PRACA_PRESET,
  scaledDotProductAttention,
} from '../../engine/transformer';
import { MathLine } from './MathEquation';

const STAGES = [
  '1. Isolada',
  '2. Atenção',
  '3. Mistura',
  '4. Novo sentido',
];

export function AttentionContextWalkthrough() {
  const [scenario, setScenario] = useState<'praca' | 'dinheiro'>('praca');
  const [stage, setStage] = useState(0);

  const preset = scenario === 'praca' ? BANCO_PRACA_PRESET : BANCO_DINHEIRO_PRESET;
  const head = preset.heads[0];
  const focusIdx = 2; // "banco"

  const attn = useMemo(
    () => scaledDotProductAttention(head.Q, head.K, head.V, { scale: true }),
    [head],
  );

  const bancoWeights = attn.weights[focusIdx];
  const bancoOutput = attn.output[focusIdx];
  const naturezaPct = Math.round((bancoOutput[0] / (bancoOutput[0] + bancoOutput[1])) * 100);
  const finPct = 100 - naturezaPct;

  const isPraca = scenario === 'praca';
  const accentColor = isPraca ? '#2F6F4E' : '#1D4ED8';

  return (
    <div className="space-y-6">
      {/* Header + scenario toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <div className="text-sm font-bold text-[#1A1918]">
            A mesma palavra "banco" em duas frases diferentes
          </div>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setScenario('praca')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              isPraca
                ? 'bg-[#2F6F4E] text-[#FBF9F5]'
                : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            Banco da praça
          </button>
          <button
            onClick={() => setScenario('dinheiro')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              !isPraca
                ? 'bg-[#1A1918] text-[#FBF9F5]'
                : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            Banco financeiro
          </button>
        </div>
      </div>

      {/* Stage tabs */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {STAGES.map((label, idx) => (
          <button
            key={label}
            onClick={() => setStage(idx)}
            className={`rounded-md border px-2.5 py-2 text-xs font-semibold transition-colors ${
              stage === idx
                ? 'border-[#1D4ED8] bg-[#1A1918] text-[#FBF9F5]'
                : 'border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57] hover:bg-[#EBE5DB]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stage narrative card */}
      <div className="space-y-3 py-1">
        {stage === 0 && (
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 1: Sem contexto, o embedding de "banco" é ambíguo
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Na Lição 3.2, cada palavra tinha um único vetor fixo na tabela de Embeddings. Por isso,
              tanto em <em>"Sentei no banco da praça"</em> quanto em{' '}
              <em>"Fui ao banco sacar dinheiro"</em>, a palavra <strong>"banco"</strong> entra na
              rede com exatamente os mesmos números iniciais: meio a meio entre parque e finanças.
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-3">
              <MathLine
                text={`Embedding inicial("banco") = [0.50 natureza, 0.50 financeiro] | 50% vs. 50%`}
                compact
              />
            </div>
          </div>
        )}

        {stage === 1 && (
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 2: "banco" olha para todas as outras palavras da frase
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              A Self-Attention calcula uma nota de afinidade (peso entre 0% e 100%, somando 100% no
              total) entre <strong>"banco"</strong> e cada token vizinho. Repare que os conectores
              curtos (<em>"no"</em>, <em>"da"</em>, <em>"ao"</em>) recebem atenção mínima, enquanto
              as palavras que decidem o sentido recebem as maiores fatias.
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-3">
              <MathLine
                text={preset.tokens
                  .map((t, i) => `${t}: ${(bancoWeights[i] * 100).toFixed(0)}%`)
                  .join(' | ')}
                compact
              />
            </div>
          </div>
        )}

        {stage === 2 && (
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 3: Mistura ponderada dos valores das palavras vizinhas
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Cada palavra empresta um pedaço do seu vetor de conteúdo proporcional ao peso que
              recebeu. Multiplicamos cada vetor de valor pelo seu percentual e somamos tudo em um
              único vetor novo para <strong>"banco"</strong>.
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-3">
              <MathLine
                text={`novo_banco = Σⱼ pesoⱼ · Vⱼ | = [${bancoOutput[0].toFixed(2)} natureza, ${bancoOutput[1].toFixed(2)} financeiro]`}
                compact
              />
            </div>
          </div>
        )}

        {stage === 3 && (
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 4: O mesmo token agora carrega o sentido exato da frase
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Alterne entre os dois botões no topo (<em>Banco da praça</em> vs.{' '}
              <em>Banco financeiro</em>): a entrada inicial de <strong>"banco"</strong> nunca
              mudou, mas o vetor contextualizado saiu completamente inclinado para o domínio certo.
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-3">
              <MathLine
                text={`Resultado final("banco"): ${naturezaPct}% Natureza | ${finPct}% Financeiro`}
                compact
              />
            </div>
          </div>
        )}
      </div>

      {/* Focused SVG visualizing tokens & arcs */}
      <div className="overflow-x-auto space-y-2 py-1">
        <svg viewBox="0 0 600 185" className="mx-auto w-full max-w-[600px]">
          {preset.tokens.map((tok, i) => {
            const cx = 64 + i * 118;
            const bankX = 64 + focusIdx * 118;
            const w = bancoWeights[i];
            const showArc = stage >= 1 && i !== focusIdx;
            const arcHeight = Math.abs(i - focusIdx) === 1 ? 42 : 16;
            return (
              <g key={`${preset.id}-${tok}`}>
                {showArc && (
                  <>
                    <path
                      d={`M ${bankX} 86 Q ${(bankX + cx) / 2} ${arcHeight} ${cx} 86`}
                      fill="none"
                      stroke={w > 0.25 ? accentColor : '#625E57'}
                      strokeWidth={Math.max(1, w * 9)}
                      opacity={stage >= 1 ? Math.max(0.28, Math.min(0.95, w * 2)) : 0}
                      style={{ transition: 'all 350ms ease' }}
                    />
                    <text
                      x={(bankX + cx) / 2}
                      y={(arcHeight + 86) / 2 - 4}
                      textAnchor="middle"
                      fill={w > 0.25 ? accentColor : '#625E57'}
                      className="font-mono text-[9.5px] font-bold"
                    >
                      {(w * 100).toFixed(0)}%
                    </text>
                  </>
                )}

                <rect
                  x={cx - 44}
                  y="88"
                  width="88"
                  height="38"
                  rx="6"
                  fill={i === focusIdx ? '#FBF9F5' : '#F3EFE8'}
                  stroke={i === focusIdx ? '#B84A27' : w > 0.25 && stage >= 1 ? accentColor : '#C9C3B8'}
                  strokeWidth={i === focusIdx || (w > 0.25 && stage >= 1) ? 2.2 : 1.2}
                />
                <text
                  x={cx}
                  y="111"
                  textAnchor="middle"
                  className="fill-[#1A1918] font-mono text-[11px] font-bold"
                >
                  {tok}
                </text>
                {stage >= 1 && (
                  <text
                    x={cx}
                    y="140"
                    textAnchor="middle"
                    className="fill-[#625E57] font-mono text-[9px] tabular-nums"
                  >
                    {(w * 100).toFixed(0)}% peso
                  </text>
                )}
              </g>
            );
          })}

          {/* Semantic balance bar below */}
          <g transform="translate(80, 154)">
            <text x="0" y="-4" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">
              Natureza ({stage === 0 ? '50%' : `${naturezaPct}%`})
            </text>
            <text x="440" y="-4" textAnchor="end" className="fill-[#1D4ED8] font-mono text-[9px] font-semibold">
              Financeiro ({stage === 0 ? '50%' : `${finPct}%`})
            </text>
            <rect x="0" y="2" width="440" height="12" rx="6" fill="#1D4ED8" opacity="0.82" />
            <rect
              x="0"
              y="2"
              width={4.4 * (stage === 0 ? 50 : naturezaPct)}
              height="12"
              rx="6"
              fill="#2F6F4E"
              style={{ transition: 'width 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </g>
        </svg>
      </div>

      {/* Footer step navigation */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={() => setStage((s) => Math.max(0, s - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-[11px] text-[#625E57]">
          {stage + 1} / {STAGES.length}
        </span>
        <button
          onClick={() => setStage((s) => Math.min(STAGES.length - 1, s + 1))}
          disabled={stage === STAGES.length - 1}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] hover:opacity-85 disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
