import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  getWorkedQKV,
  QKV_WORKED_TOKENS,
  QKV_WORKED_X,
  scaledDotProductAttention,
} from '../../engine/transformer';
import { MathLine } from './MathEquation';

const STAGES = [
  '1. Q, K e V',
  '2. Q · Kᵀ',
  '3. ÷ √d_k',
  '4. Softmax',
  '5. Soma · V',
];

export function QKVStepWalkthrough() {
  const [stage, setStage] = useState(0);
  const [focusIdx, setFocusIdx] = useState(1); // "gato"
  const [useScale, setUseScale] = useState(true);

  const { Q, K, V } = useMemo(() => getWorkedQKV(), []);
  const res = useMemo(
    () => scaledDotProductAttention(Q, K, V, { scale: useScale }),
    [Q, K, V, useScale],
  );

  const tok = QKV_WORKED_TOKENS[focusIdx];
  const rawRow = res.rawScores[focusIdx];
  const scaledRow = res.scaledScores[focusIdx];
  const weightRow = res.weights[focusIdx];
  const outVec = res.output[focusIdx];

  return (
    <div className="space-y-6">
      {/* Header + controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Conta feita na mão</div>
          <div className="text-sm font-bold text-[#1A1918]">
            Frase: "O gato dorme" (3 tokens, d_k = 2)
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {QKV_WORKED_TOKENS.map((t, idx) => (
            <button
              key={t}
              onClick={() => setFocusIdx(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                focusIdx === idx
                  ? 'bg-[#1A1918] text-[#FBF9F5]'
                  : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              Foco: "{t}"
            </button>
          ))}
          <button
            onClick={() => setUseScale((v) => !v)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              useScale
                ? 'bg-[#2F6F4E] text-[#FBF9F5]'
                : 'border border-[#B84A27] bg-[#B84A27]/10 text-[#B84A27]'
            }`}
          >
            {useScale ? 'Escala ÷√2: ON' : 'Escala ÷√2: OFF'}
          </button>
        </div>
      </div>

      {/* Stage tabs */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {STAGES.map((label, idx) => (
          <button
            key={label}
            onClick={() => setStage(idx)}
            className={`rounded-md border px-2 py-2 text-xs font-semibold transition-colors ${
              stage === idx
                ? 'border-[#1D4ED8] bg-[#1A1918] text-[#FBF9F5]'
                : 'border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57] hover:bg-[#EBE5DB]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stage explanation + exact math */}
      <div className="space-y-3 space-y-3 py-1">
        {stage === 0 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 1: Cada embedding x vira 3 vetores — Q, K e V
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Multiplicamos a matriz de entrada <strong>X [3×2]</strong> por três matrizes de peso
              aprendidas no treino: <strong>W_q</strong> (Query), <strong>W_k</strong> (Key) e{' '}
              <strong>W_v</strong> (Value). Para o token <strong>"{tok}"</strong>:
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-4">
              <MathLine
                text={`x("${tok}") = [${QKV_WORKED_X[focusIdx].join(', ')}] | Q = [${Q[focusIdx].join(', ')}] | K = [${K[focusIdx].join(', ')}] | V = [${V[focusIdx].join(', ')}]`}
                compact
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-[11px]">
              {QKV_WORKED_TOKENS.map((t, i) => (
                <div
                  key={t}
                  className={`rounded border p-2 ${
                    i === focusIdx
                      ? 'border-[#1D4ED8] bg-[#1D4ED8]/6'
                      : 'border-[#E6E2DA] bg-[#F3EFE8]'
                  }`}
                >
                  <div className="mb-1 font-bold text-[#1A1918]">"{t}"</div>
                  <div className="text-[#1D4ED8]">Q: [{Q[i].join(', ')}]</div>
                  <div className="text-[#B84A27]">K: [{K[i].join(', ')}]</div>
                  <div className="text-[#2F6F4E]">V: [{V[i].join(', ')}]</div>
                </div>
              ))}
            </div>
          </>
        )}

        {stage === 1 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 2: Produto escalar Q · Kᵀ (medindo compatibilidade)
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Para descobrir com quem <strong>"{tok}"</strong> combina mais, multiplicamos a sua
              Query <strong>Q = [{Q[focusIdx].join(', ')}]</strong> pela Key de cada token da frase
              (multiplica par a par e soma). O resultado tem formato <strong>[3×3]</strong>.
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-4">
              <MathLine
                text={QKV_WORKED_TOKENS.map(
                  (t, j) =>
                    `score("${tok}"→"${t}") = (${Q[focusIdx][0]}·${K[j][0]}) + (${Q[focusIdx][1]}·${K[j][1]}) = ${rawRow[j]}`,
                ).join(' | ')}
                compact
              />
            </div>
          </>
        )}

        {stage === 2 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 3: Dividir por √d_k para impedir o Softmax de saturar
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Quando os vetores são grandes (em modelos reais, d_k = 64 ou 128), o produto escalar
              pode dar valores enormes como 25 ou 40. Isso empurra o Softmax para extremos (99.9% vs.
              0.0%), onde o gradiente quase zera. Dividir por <strong>√d_k</strong> (aqui √2 ≈ 1.414)
              mantém os scores em uma faixa saudável. Alterne o botão{' '}
              <strong>Escala ÷√2</strong> acima para comparar!
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-4">
              <MathLine
                text={
                  useScale
                    ? `Scores escalados (÷ 1.414): [${scaledRow.map((v) => v.toFixed(2)).join(', ')}]`
                    : `Sem escala (÷ 1.000): [${rawRow.map((v) => v.toFixed(2)).join(', ')}] — diferença maior entre scores`
                }
                compact
              />
            </div>
          </>
        )}

        {stage === 3 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 4: Softmax transforma scores em pesos que somam 100%
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Aplicamos a função Softmax (Lição 2.5) em cada linha: valores maiores recebem fatias
              maiores e todos ficam positivos somando exatamente <strong>1.00 (100%)</strong>.
            </p>
            <div className="space-y-2 pt-1">
              {QKV_WORKED_TOKENS.map((t, j) => {
                const pct = weightRow[j] * 100;
                return (
                  <div key={t} className="space-y-1">
                    <div className="flex justify-between font-mono text-xs tabular-nums">
                      <span className="font-semibold text-[#1A1918]">
                        "{tok}" → "{t}"
                      </span>
                      <span className="font-bold text-[#1D4ED8]">
                        {weightRow[j].toFixed(3)} ({pct.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6E2DA]">
                      <div
                        className="h-full rounded-full bg-[#1D4ED8]"
                        style={{
                          width: `${pct}%`,
                          transition: 'width 350ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {stage === 4 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 5: Soma ponderada dos Values (V) gera a saída final
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Por fim, usamos as porcentagens do Softmax para misturar os vetores{' '}
              <strong>V</strong> de cada token. O resultado preserva o formato{' '}
              <strong>[3×2]</strong>, mas agora cada palavra já absorveu o contexto da frase.
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-4">
              <MathLine
                text={`out("${tok}") = ${QKV_WORKED_TOKENS.map(
                  (_, j) => `${weightRow[j].toFixed(2)}·[${V[j].join(', ')}]`,
                ).join(' + ')} | ⇒ [${outVec[0].toFixed(2)}, ${outVec[1].toFixed(2)}]`}
                compact
              />
            </div>
          </>
        )}
      </div>

      {/* Compact matrix preview */}
      <div className="space-y-2 py-1">
        <div className="mb-2 flex items-center justify-between font-mono text-[10.5px] font-semibold text-[#625E57]">
          <span>
            {stage <= 1
              ? 'Matriz bruta Q · Kᵀ [3×3]'
              : stage === 2
                ? useScale
                  ? 'Matriz escalada (Q · Kᵀ) / √2 [3×3]'
                  : 'Matriz sem escala Q · Kᵀ [3×3]'
                : 'Matriz de pesos Softmax [3×3] (cada linha soma 100%)'}
          </span>
          <span className="text-[#1D4ED8]">Linha em foco: "{tok}"</span>
        </div>
        <div className="overflow-x-auto">
          <table className="mx-auto w-full max-w-[380px] border-collapse font-mono text-xs tabular-nums">
            <thead>
              <tr>
                <th className="p-1.5 text-left text-[#625E57]">Q ↓ / K →</th>
                {QKV_WORKED_TOKENS.map((t) => (
                  <th key={t} className="p-1.5 text-center text-[#1A1918]">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {QKV_WORKED_TOKENS.map((rowTok, i) => {
                const isRow = i === focusIdx;
                return (
                  <tr key={rowTok} className={isRow ? 'bg-[#1D4ED8]/8' : ''}>
                    <td className="p-1.5 font-semibold text-[#1A1918]">{rowTok}</td>
                    {QKV_WORKED_TOKENS.map((colTok, j) => {
                      const val =
                        stage <= 1
                          ? res.rawScores[i][j].toFixed(0)
                          : stage === 2
                            ? res.scaledScores[i][j].toFixed(2)
                            : `${(res.weights[i][j] * 100).toFixed(0)}%`;
                      const alpha =
                        stage >= 3 ? Math.max(0.06, res.weights[i][j] * 0.45) : isRow ? 0.12 : 0;
                      return (
                        <td
                          key={colTok}
                          className="border border-[#E6E2DA] p-2 text-center font-semibold text-[#1A1918]"
                          style={{
                            backgroundColor:
                              stage >= 3
                                ? `rgba(29, 78, 216, ${alpha})`
                                : isRow
                                  ? 'rgba(29, 78, 216, 0.08)'
                                  : '#FBF9F5',
                          }}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer nav */}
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
