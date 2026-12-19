import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { trainBPE } from '../../engine/seq';
import { MathLine } from './MathEquation';

const PRESETS = [
  { label: 'minbpe clássico', text: 'aaabdaaabac' },
  { label: 'Frase PT-BR', text: 'o gato comeu o rato e o rato fugiu' },
  { label: 'Acentos & emoji', text: 'olá mundo 🚀 olá IA 🚀' },
];

const TOKEN_COLORS = [
  'bg-[#1D4ED8]/12 text-[#1D4ED8] border-[#1D4ED8]/35',
  'bg-[#2F6F4E]/12 text-[#2F6F4E] border-[#2F6F4E]/35',
  'bg-[#B84A27]/12 text-[#B84A27] border-[#B84A27]/35',
  'bg-[#1A1918]/10 text-[#1A1918] border-[#625E57]',
];

export function BPEStepWalkthrough() {
  const [text, setText] = useState(PRESETS[0].text);
  const [stage, setStage] = useState(0); // 0..3

  const bpe = useMemo(() => trainBPE(text, 3), [text]);
  const totalBytes = bpe.initialBytes.length;

  const stepIndex = stage - 1;
  const activeStep = stage > 0 && stepIndex < bpe.steps.length ? bpe.steps[stepIndex] : null;
  const tokensNow =
    stage === 0
      ? bpe.initialBytes
      : activeStep
        ? activeStep.tokensAfter
        : bpe.finalTokens;

  const pctSaved =
    totalBytes > 0 ? Math.round((1 - tokensNow.length / totalBytes) * 100) : 0;

  const buildStageInfo = (s: number) => {
    if (s === 0) {
      return {
        title: 'Etapa 1: Texto cru vira bytes UTF-8 (IDs 0 a 255)',
        explanation:
          totalBytes === 0
            ? 'Digite qualquer texto no campo acima para ver cada caractere transformado em byte UTF-8.'
            : 'Cada caractere da sua entrada vira um ou mais bytes UTF-8 (acentos gastam 2 bytes e emojis gastam 4). Assim nenhuma palavra gera erro de token desconhecido.',
        math: `Entrada: "${text}"  |  ${totalBytes} bytes iniciais  |  Vocabulário base: 0..255`,
      };
    }

    const st = bpe.steps[s - 1];
    if (!st) {
      return {
        title: `Etapa ${s + 1}: Nenhum par repetido restante para fundir`,
        explanation:
          'O BPE só funde pares que aparecem pelo menos 2 vezes na sequência atual. Tente repetir palavras ou letras no campo acima (ex.: "banana banana") para gerar novas fusões!',
        math: `Tokens atuais: ${bpe.finalTokens.length} (de ${totalBytes} bytes)  |  Economia: ${pctSaved}%`,
      };
    }

    const prevLen = s === 1 ? totalBytes : bpe.steps[s - 2].tokensAfter.length;
    return {
      title: `Etapa ${s + 1}: Fusão #${st.step} — par mais frequente (${st.pairLabel})`,
      explanation: `Contamos todos os pares vizinhos e "${st.pairLabel}" apareceu ${st.count}×. Fundimos esse par no novo token ID ${st.newTokenId} ("${st.newTokenText}"), reduzindo a sequência de ${prevLen} para ${st.tokensAfter.length} tokens.`,
      math: `${st.pairLabel}  →  novo token ${st.newTokenId} ("${st.newTokenText}")  |  comprimento: ${prevLen} → ${st.tokensAfter.length}`,
    };
  };

  const current = buildStageInfo(stage);

  return (
    <div className="my-6 space-y-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · interativo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Teste o BPE com qualquer texto (3 fusões ao vivo)
          </h4>
        </div>
        <span className="font-mono text-xs font-semibold text-[#2F6F4E] tabular-nums">
          {totalBytes} bytes → {tokensNow.length} tokens ({pctSaved}% menor)
        </span>
      </div>

      {/* Custom user input + quick presets */}
      <div className="mb-4 space-y-2 space-y-2 py-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="bpe-custom-input" className="text-xs font-semibold text-[#625E57]">
            Digite sua entrada para tokenizar:
          </label>
          <div className="flex flex-wrap gap-1">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => setText(p.text)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  text === p.text
                    ? 'bg-[#1A1918] text-[#FBF9F5]'
                    : 'border border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57] hover:bg-[#EBE5DB]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <input
          id="bpe-custom-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Digite qualquer frase, código ou emoji..."
          className="w-full rounded-md border border-[#E6E2DA] bg-[#F3EFE8] px-3 py-2 font-mono text-xs text-[#1A1918] focus:border-[#1D4ED8] focus:bg-[#FBF9F5] focus:outline-none"
        />
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Bytes', '2. Fusão 1', '3. Fusão 2', '4. Fusão 3'].map((lbl, idx) => {
          const unavailable = idx > 0 && !bpe.steps[idx - 1];
          return (
            <button
              key={lbl}
              onClick={() => setStage(idx)}
              className={`rounded py-1.5 font-mono text-[11px] font-medium transition-colors ${
                stage === idx
                  ? 'bg-[#1A1918] text-[#FBF9F5]'
                  : unavailable
                    ? 'border border-dashed border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
                    : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {lbl}
            </button>
          );
        })}
      </div>

      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4">
          <MathLine text={current.math} compact />
        </div>
      </div>

      {/* Colored Token Pills (Tiktokenizer style!) */}
      <div className="space-y-3 py-1">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-semibold text-[#625E57]">
          <span>Sequência de tokens atual (texto · ID inteiro)</span>
          {activeStep && (
            <span className="text-[#1D4ED8]">borda azul = token recém-fundido</span>
          )}
        </div>
        {tokensNow.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tokensNow.map((id, idx) => {
              const isNew = activeStep !== null && id === activeStep.newTokenId;
              const colorCls = TOKEN_COLORS[id % TOKEN_COLORS.length];
              return (
                <div
                  key={`${idx}-${id}`}
                  className={`flex flex-col items-center rounded-md border px-2.5 py-1.5 font-mono transition-all duration-300 ${
                    isNew ? 'ring-2 ring-[#1D4ED8] ' : ''
                  }${colorCls}`}
                >
                  <span className="text-xs font-bold">{bpe.vocab[id]}</span>
                  <span className="text-[9.5px] opacity-75">{id}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded border border-dashed border-[#C9C3B8] px-3 py-4 text-center text-xs text-[#625E57]">
            Digite um texto acima para gerar os bytes e tokens.
          </div>
        )}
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
