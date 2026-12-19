import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  MULTIHEAD_SENTENCE_PRESET,
  scaledDotProductAttention,
} from '../../engine/transformer';
import { MathLine } from './MathEquation';

const STAGES = [
  '1. Duas cabeças',
  '2. Concat + W_o',
  '3. Máscara Causal',
  '4. Geração real',
];

export function MultiHeadCausalWalkthrough() {
  const [stage, setStage] = useState(0);
  const [headIdx, setHeadIdx] = useState(0);
  const [causal, setCausal] = useState(false);

  const preset = MULTIHEAD_SENTENCE_PRESET;
  const head = preset.heads[headIdx];

  const attn = useMemo(
    () => scaledDotProductAttention(head.Q, head.K, head.V, { scale: true, causal }),
    [head, causal],
  );

  const handleStageChange = (next: number) => {
    setStage(next);
    if (next >= 2) setCausal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header + controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <div className="text-sm font-bold text-[#1A1918]">
            Frase: "{preset.sentence}" (5×5 tokens)
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {preset.heads.map((h, i) => (
            <button
              key={h.id}
              onClick={() => setHeadIdx(i)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                headIdx === i
                  ? i === 0
                    ? 'bg-[#1A1918] text-[#FBF9F5]'
                    : 'bg-[#2F6F4E] text-[#FBF9F5]'
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {h.label}
            </button>
          ))}
          <button
            onClick={() => setCausal((c) => !c)}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              causal
                ? 'bg-[#B84A27] text-[#FBF9F5]'
                : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {causal ? 'Máscara Causal: ON' : 'Máscara Causal: OFF'}
          </button>
        </div>
      </div>

      {/* Stage tabs */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {STAGES.map((label, idx) => (
          <button
            key={label}
            onClick={() => handleStageChange(idx)}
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

      {/* Explanation card */}
      <div className="space-y-2 space-y-3 py-1">
        {stage === 0 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 1: Cada cabeça foca em um tipo diferente de pista
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              {head.description} Alterne entre <strong>Cabeça 1 · Gramática</strong> e{' '}
              <strong>Cabeça 2 · Contexto Local</strong> no topo e veja a matriz 5×5 mudar
              completamente de padrão sobre a mesma frase.
            </p>
          </>
        )}
        {stage === 1 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 2: Concatenar cabeças e projetar com W_o
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Em vez de criar vetores gigantes separados, dividimos <strong>d_model</strong> em
              fatias iguais (ex.: 512 ÷ 8 cabeças = 64 cada). Depois de rodar todas em paralelo,
              empilhamos as saídas lado a lado (<em>concat</em>) e multiplicamos por{' '}
              <strong>W_o</strong> para misturar as pistas gramaticais e locais no formato original.
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-3">
              <MathLine
                text={`Shape: [5, 512] → 8 cabeças [5, 64] | Concat → [5, 512] | × W_o → [5, 512]`}
                compact
              />
            </div>
          </>
        )}
        {stage === 2 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 3: Máscara Causal (j &gt; i recebe −∞)
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              No treinamento de um gerador de texto (como o GPT), passamos a frase inteira de uma
              vez para ganhar velocidade na GPU. Sem a máscara, o token <strong>"gato"</strong>{' '}
              poderia olhar para <strong>"preto"</strong> e <strong>"dorme"</strong> — colando a
              resposta futura! Somar <strong>−∞</strong> nas posições <em>j &gt; i</em> faz o
              Softmax devolver exatamente <strong>0%</strong> (pois e⁻∞ = 0).
            </p>
          </>
        )}
        {stage === 3 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 4: Da matriz triangular para a geração palavra por palavra
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Desligue e ligue o botão <strong>Máscara Causal</strong> acima: repare na diagonal
              inferior esquerda sendo preservada e na metade superior direita virando{' '}
              <strong>−∞ → 0%</strong>. Cada linha ainda soma 100%, mas agora só usa o passado e o
              presente — exatamente o comportamento de um modelo autoregressivo em produção.
            </p>
          </>
        )}
      </div>

      {/* Attention Matrix 5x5 */}
      <div className="space-y-3 py-1">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] font-semibold">
          <span className="text-[#625E57]">
            {head.label} · Matriz de pesos Softmax [5×5]
          </span>
          <span className={causal ? 'text-[#B84A27]' : 'text-[#2F6F4E]'}>
            {causal ? 'Triangular (futuro bloqueado: −∞ → 0%)' : 'Bidirecional (vê a frase inteira)'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="mx-auto w-full max-w-[460px] border-collapse font-mono text-xs tabular-nums">
            <thead>
              <tr>
                <th className="p-1.5 text-left text-[10px] text-[#625E57]">Q ↓ / K →</th>
                {preset.tokens.map((t) => (
                  <th key={t} className="p-1.5 text-center text-[#1A1918]">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preset.tokens.map((rowTok, i) => (
                <tr key={rowTok}>
                  <td className="p-1.5 font-semibold text-[#1A1918]">{rowTok}</td>
                  {preset.tokens.map((colTok, j) => {
                    const isMasked = causal && j > i;
                    const w = attn.weights[i][j];
                    const bg = isMasked
                      ? '#FEE2E2'
                      : headIdx === 0
                        ? `rgba(29, 78, 216, ${Math.min(0.82, w * 1.15)})`
                        : `rgba(47, 111, 78, ${Math.min(0.82, w * 1.15)})`;
                    const textColor = isMasked
                      ? '#B84A27'
                      : w > 0.42
                        ? '#FBF9F5'
                        : '#1A1918';
                    return (
                      <td
                        key={colTok}
                        className="border border-[#E6E2DA] p-2.5 text-center font-semibold transition-colors"
                        style={{ backgroundColor: bg, color: textColor }}
                      >
                        {isMasked ? '−∞' : `${(w * 100).toFixed(0)}%`}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer nav */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={() => handleStageChange(Math.max(0, stage - 1))}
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
          onClick={() => handleStageChange(Math.min(STAGES.length - 1, stage + 1))}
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
