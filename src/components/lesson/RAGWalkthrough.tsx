import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { RAG_QUERIES, retrieveRAGChunks } from '../../engine/llm';

const STEPS = [
  {
    label: '1. Indexar (offline)',
    title: 'Fase Offline: fatiar documentos em chunks e salvar embeddings',
    desc: 'Antes de qualquer usuário perguntar, os PDFs da empresa são quebrados em pequenos trechos (chunks) de ~40–50 tokens. Cada trecho vira um vetor (embedding) e vai para o Banco Vetorial.',
  },
  {
    label: '2. Pergunta → vetor',
    title: 'Fase Online: a pergunta do usuário vira um vetor de busca q',
    desc: 'Quando o usuário faz uma pergunta, o mesmo modelo de embedding transforma a frase em um vetor q no mesmo espaço geométrico dos trechos salvos.',
  },
  {
    label: '3. Busca (Top-k)',
    title: 'Busca semântica: similaridade de cosseno ranqueia os trechos',
    desc: 'Calculamos cos(q, d) contra todos os chunks do banco e pegamos apenas os Top-k mais próximos que cabem no orçamento de tokens da Context Window.',
  },
  {
    label: '4. Prompt aumentado',
    title: 'Geração ancorada: só os trechos escolhidos entram no prompt do LLM',
    desc: 'Montamos um prompt combinando os trechos recuperados + a pergunta. O LLM lê aquele contexto curto e responde citando a fonte, sem precisar memorizar a empresa inteira nos pesos.',
  },
];

export function RAGWalkthrough() {
  const [step, setStep] = useState(2);
  const [queryIdx, setQueryIdx] = useState(0);
  const [topK, setTopK] = useState(2);
  const [budget, setBudget] = useState(110);

  const query = RAG_QUERIES[queryIdx];
  const { ranked, usedTokens } = useMemo(
    () => retrieveRAGChunks(query.vec, topK, budget),
    [query, topK, budget],
  );

  const selectedChunks = ranked.filter((c) => c.fitsBudget);

  return (
    <div className="my-6 space-y-6">
      {/* Step tabs */}
      <div className="flex flex-wrap gap-6 border-b border-[#E6E2DA]">
        {STEPS.map((s, idx) => (
          <button
            key={s.label}
            onClick={() => setStep(idx)}
            className={`-mb-px border-b-2 pb-2.5 font-mono text-xs transition-colors ${
              step === idx
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Step explanation */}
      <div className="max-w-[65ch] space-y-1.5">
        <div className="text-sm font-semibold text-[#1A1918]">{STEPS[step].title}</div>
        <p className="text-sm leading-[1.7] text-[#625E57]">{STEPS[step].desc}</p>
      </div>

      {/* Query selector (visible from step 1 onwards) */}
      {step >= 1 && (
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E2DA] pb-3">
          <div className="flex flex-wrap gap-4 text-xs">
            {RAG_QUERIES.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setQueryIdx(idx)}
                className={`border-b-2 pb-1 transition-colors ${
                  queryIdx === idx
                    ? 'border-[#1A1918] font-medium text-[#1A1918]'
                    : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
            Orçamento usado: {usedTokens}/{budget} tokens
          </span>
        </div>
      )}

      {step >= 1 && (
        <div className="border-l-2 border-[#1D4ED8] py-1 pl-4 text-sm text-[#1A1918]">
          <span className="font-mono text-[11px] text-[#625E57]">Pergunta: </span>
          {query.question}{' '}
          <span className="ml-2 font-mono text-[11px] text-[#1D4ED8] tabular-nums">
            q = [{query.vec.map((v) => v.toFixed(2)).join(', ')}]
          </span>
        </div>
      )}

      {/* Controls on step 2 (Retrieval) */}
      {step === 2 && (
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex justify-between font-mono text-xs">
              <span className="text-[#625E57]">Top-k trechos buscados</span>
              <span className="font-medium text-[#1A1918] tabular-nums">{topK}</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={topK}
              onChange={(e) => setTopK(parseInt(e.target.value, 10))}
              className="w-full"
            />
          </div>
          <div>
            <div className="mb-2 flex justify-between font-mono text-xs">
              <span className="text-[#625E57]">Orçamento na Context Window</span>
              <span className="font-medium text-[#1A1918] tabular-nums">{budget} tokens</span>
            </div>
            <input
              type="range"
              min={50}
              max={250}
              step={10}
              value={budget}
              onChange={(e) => setBudget(parseInt(e.target.value, 10))}
              className="w-full"
            />
          </div>
        </div>
      )}

      {/* Step 0..2: Vector DB chunks | Step 3: Assembled augmented prompt */}
      {step < 3 ? (
        <div className="divide-y divide-[#E6E2DA] border-y border-[#E6E2DA]">
          {ranked.map((chunk) => (
            <div
              key={chunk.id}
              className={`py-3 transition-opacity ${
                step < 2 || chunk.fitsBudget ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[#1A1918]">
                  {chunk.source}
                </span>
                <div className="flex items-center gap-4 font-mono text-[11px] tabular-nums">
                  <span className="text-[#625E57]">{chunk.tokens} tok</span>
                  {step === 0 ? (
                    <span className="text-[#625E57]">
                      emb = [{chunk.vec.map((v) => v.toFixed(2)).join(', ')}]
                    </span>
                  ) : (
                    <>
                      <span className={chunk.fitsBudget ? 'text-[#1D4ED8]' : 'text-[#625E57]'}>
                        cos = {chunk.score.toFixed(2)}
                      </span>
                      {step === 2 && (
                        <span
                          className={
                            chunk.fitsBudget
                              ? 'font-medium text-[#1D4ED8]'
                              : chunk.selected
                                ? 'font-medium text-[#B84A27]'
                                : 'text-[#625E57]'
                          }
                        >
                          {chunk.fitsBudget
                            ? 'no prompt'
                            : chunk.selected
                              ? 'cortado (janela)'
                              : 'ignorado'}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
              <p className="max-w-[65ch] text-sm leading-relaxed text-[#625E57]">{chunk.text}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3 border-l-2 border-[#1A1918]/30 bg-[#F3EFE8]/55 py-3 pl-4 font-mono text-xs leading-relaxed text-[#1A1918]">
          <div className="text-[#625E57]"># Prompt final enviado ao LLM ({usedTokens} tokens de contexto):</div>
          <div>Responda usando apenas os trechos abaixo e cite a fonte:</div>
          {selectedChunks.length > 0 ? (
            selectedChunks.map((c) => (
              <div key={c.id} className="text-[#1D4ED8]">
                [{c.source}] {c.text}
              </div>
            ))
          ) : (
            <div className="text-[#B84A27]">(Nenhum trecho coube no orçamento — risco alto de erro!)</div>
          )}
          <div>Pergunta: {query.question}</div>
        </div>
      )}

      {/* Stepper footer */}
      <div className="flex items-center justify-between border-t border-[#E6E2DA] pt-4">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
          Etapa {step + 1} de {STEPS.length}
        </span>
        <button
          onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
          disabled={step === STEPS.length - 1}
          className="inline-flex items-center gap-1.5 bg-[#1A1918] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] transition-opacity hover:opacity-85 disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
