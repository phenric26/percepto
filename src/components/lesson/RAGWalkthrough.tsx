import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  chunkDocument,
  isChunkingContextIntact,
  RAG_CHUNKING_DOC,
  RAG_QUERIES,
  retrieveRAGChunks,
} from '../../engine/llm';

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
    desc: 'Calculamos cos(q, d) contra todos os chunks do banco e pegamos apenas os Top-k mais próximos que cabem no orçamento de tokens. Teste também o caso "Armadilha: cosseno errado" para ver quando o cosseno puro falha em negações e termos parecidos.',
  },
  {
    label: '4. Prompt aumentado',
    title: 'Geração ancorada: só os trechos escolhidos entram no prompt do LLM',
    desc: 'Montamos um prompt combinando os trechos recuperados + a pergunta. O LLM lê aquele contexto curto e responde citando a fonte, sem precisar memorizar a empresa inteira nos pesos.',
  },
  {
    label: '5. Diagnóstico: Chunking',
    title: 'Cenário quebrado: chunking que corta a exceção no meio',
    desc: 'Este documento começa quebrado (chunk curto sem overlap), separando a regra principal ("10 dias úteis") da sua exceção ("aprovação prévia"). Ajuste o tamanho do chunk e o overlap até manter regra e exceção juntas no mesmo trecho.',
  },
];

export function RAGWalkthrough() {
  const [step, setStep] = useState(2);
  const [queryIdx, setQueryIdx] = useState(0);
  const [topK, setTopK] = useState(2);
  const [budget, setBudget] = useState(110);
  const [chunkSize, setChunkSize] = useState(12);
  const [overlap, setOverlap] = useState(0);

  const query = RAG_QUERIES[queryIdx];
  const { ranked, usedTokens } = useMemo(
    () => retrieveRAGChunks(query.vec, topK, budget),
    [query, topK, budget],
  );
  const chunks = useMemo(
    () => chunkDocument(RAG_CHUNKING_DOC, chunkSize, overlap),
    [chunkSize, overlap],
  );
  const chunkingFixed = useMemo(() => isChunkingContextIntact(chunks), [chunks]);

  const selectedChunks = ranked.filter((c) => c.fitsBudget);
  const isTrapActive = Boolean(query.trapNote && ranked[0]?.id === query.trapChunkId);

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

      {/* Query selector (visible on steps 1..3) */}
      {step >= 1 && step <= 3 && (
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E2DA] pb-3">
          <div className="flex flex-wrap gap-4 text-xs">
            {RAG_QUERIES.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setQueryIdx(idx)}
                className={`border-b-2 pb-1 transition-colors ${
                  queryIdx === idx
                    ? q.trapNote
                      ? 'border-[#B84A27] font-medium text-[#B84A27]'
                      : 'border-[#1A1918] font-medium text-[#1A1918]'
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

      {step >= 1 && step <= 3 && (
        <div
          className={`border-l-2 py-1 pl-4 text-sm text-[#1A1918] ${
            isTrapActive ? 'border-[#B84A27]' : 'border-[#1D4ED8]'
          }`}
        >
          <span className="font-mono text-[11px] text-[#625E57]">Pergunta: </span>
          {query.question}{' '}
          <span
            className={`ml-2 font-mono text-[11px] tabular-nums ${
              isTrapActive ? 'text-[#B84A27]' : 'text-[#1D4ED8]'
            }`}
          >
            q = [{query.vec.map((v) => v.toFixed(2)).join(', ')}]
          </span>
        </div>
      )}

      {step >= 2 && step <= 3 && isTrapActive && query.trapNote && (
        <div className="max-w-[65ch] border-l-2 border-[#B84A27] bg-[#F3EFE8]/60 py-2.5 pl-4 text-xs leading-[1.7] text-[#1A1918]">
          <div className="mb-1 font-mono text-[11px] font-medium text-[#B84A27]">
            Por que o cosseno trouxe o trecho errado em #1?
          </div>
          {query.trapNote}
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

      {/* Step 0..2: Vector DB chunks | Step 3: Assembled augmented prompt | Step 4: Broken Chunking Diagnostic */}
      {step < 3 ? (
        <div className="divide-y divide-[#E6E2DA] border-y border-[#E6E2DA]">
          {ranked.map((chunk) => {
            const isMisleadingTop = isTrapActive && chunk.id === query.trapChunkId;
            return (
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
                        <span
                          className={
                            isMisleadingTop
                              ? 'font-medium text-[#B84A27]'
                              : chunk.fitsBudget
                                ? 'text-[#1D4ED8]'
                                : 'text-[#625E57]'
                          }
                        >
                          cos = {chunk.score.toFixed(2)}
                        </span>
                        {step === 2 && (
                          <span
                            className={
                              isMisleadingTop
                                ? 'font-medium text-[#B84A27]'
                                : chunk.fitsBudget
                                  ? 'font-medium text-[#1D4ED8]'
                                  : chunk.selected
                                    ? 'font-medium text-[#B84A27]'
                                    : 'text-[#625E57]'
                            }
                          >
                            {isMisleadingTop
                              ? 'falso positivo (negação)'
                              : chunk.fitsBudget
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
            );
          })}
        </div>
      ) : step === 3 ? (
        <div className="space-y-3 border-l-2 border-[#1A1918]/30 bg-[#F3EFE8]/55 py-3 pl-4 font-mono text-xs leading-relaxed text-[#1A1918]">
          <div className="text-[#625E57]"># Prompt final enviado ao LLM ({usedTokens} tokens de contexto):</div>
          <div>Responda usando apenas os trechos abaixo e cite a fonte:</div>
          {selectedChunks.length > 0 ? (
            selectedChunks.map((c) => (
              <div
                key={c.id}
                className={
                  isTrapActive && c.id === query.trapChunkId ? 'text-[#B84A27]' : 'text-[#1D4ED8]'
                }
              >
                [{c.source}] {c.text}
              </div>
            ))
          ) : (
            <div className="text-[#B84A27]">(Nenhum trecho coube no orçamento — risco alto de erro!)</div>
          )}
          <div>Pergunta: {query.question}</div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] pb-3">
            <span
              className={`font-mono text-xs font-medium ${
                chunkingFixed ? 'text-[#1D4ED8]' : 'text-[#B84A27]'
              }`}
            >
              {chunkingFixed
                ? 'Diagnóstico resolvido: regra principal e exceção permanecem no mesmo chunk.'
                : 'Cenário quebrado: o corte separou a regra ("10 dias úteis") da exceção ("aprovação prévia").'}
            </span>
            <button
              onClick={() => {
                setChunkSize(12);
                setOverlap(0);
              }}
              className="border-b border-[#E6E2DA] pb-0.5 font-mono text-[11px] text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              Resetar cenário quebrado
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex justify-between font-mono text-xs">
                <span className="text-[#625E57]">Tamanho do chunk (palavras)</span>
                <span className="font-medium text-[#1A1918] tabular-nums">{chunkSize}</span>
              </div>
              <input
                type="range"
                min={8}
                max={34}
                step={2}
                value={chunkSize}
                onChange={(e) => {
                  const next = parseInt(e.target.value, 10);
                  setChunkSize(next);
                  if (overlap >= next) setOverlap(Math.max(0, next - 2));
                }}
                className="w-full"
              />
            </div>
            <div>
              <div className="mb-2 flex justify-between font-mono text-xs">
                <span className="text-[#625E57]">Overlap entre chunks (palavras)</span>
                <span className="font-medium text-[#1A1918] tabular-nums">{overlap}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.min(16, chunkSize - 2)}
                step={2}
                value={overlap}
                onChange={(e) => setOverlap(parseInt(e.target.value, 10))}
                className="w-full"
              />
            </div>
          </div>

          <div className="divide-y divide-[#E6E2DA] border-y border-[#E6E2DA]">
            {chunks.map((c) => {
              const intact = c.hasMainRule && c.hasException;
              return (
                <div key={c.index} className="py-3">
                  <div className="mb-1 flex items-baseline justify-between gap-2 font-mono text-[11px] tabular-nums">
                    <span className="font-medium text-[#1A1918]">
                      Chunk #{c.index + 1} · {c.wordCount} palavras
                    </span>
                    <span className={intact ? 'font-medium text-[#1D4ED8]' : 'text-[#625E57]'}>
                      {intact
                        ? 'regra + exceção juntas'
                        : c.hasMainRule
                          ? 'só regra (sem exceção)'
                          : c.hasException
                            ? 'só exceção (sem regra)'
                            : 'trecho parcial'}
                    </span>
                  </div>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-[#625E57]">{c.text}</p>
                </div>
              );
            })}
          </div>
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
