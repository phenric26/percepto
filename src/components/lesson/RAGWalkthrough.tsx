import { useMemo, useState } from 'react';
import { RAG_QUERIES, retrieveRAGChunks } from '../../engine/llm';

export function RAGWalkthrough() {
  const [queryIdx, setQueryIdx] = useState(0);
  const [topK, setTopK] = useState(2);
  const [budget, setBudget] = useState(110);

  const query = RAG_QUERIES[queryIdx];
  const { ranked, usedTokens } = useMemo(
    () => retrieveRAGChunks(query.vec, topK, budget),
    [query, topK, budget],
  );

  return (
    <div className="my-6 space-y-6">
      {/* Query tabs */}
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
          Janela usada: {usedTokens}/{budget} tokens
        </span>
      </div>

      {/* Prompt */}
      <div className="border-l-2 border-[#1D4ED8] py-1 pl-4 text-sm text-[#1A1918]">
        <span className="font-mono text-[11px] text-[#625E57]">Pergunta: </span>
        {query.question}
      </div>

      {/* Controls */}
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
            <span className="text-[#625E57]">Orçamento da Context Window</span>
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

      {/* Ranked chunks */}
      <div className="divide-y divide-[#E6E2DA] border-y border-[#E6E2DA]">
        {ranked.map((chunk) => (
          <div
            key={chunk.id}
            className={`py-3.5 transition-opacity ${
              chunk.fitsBudget ? 'opacity-100' : 'opacity-45'
            }`}
          >
            <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono text-xs font-medium text-[#1A1918]">
                {chunk.source}
              </span>
              <div className="flex items-center gap-4 font-mono text-[11px] tabular-nums">
                <span className="text-[#625E57]">{chunk.tokens} tok</span>
                <span className={chunk.fitsBudget ? 'text-[#1D4ED8]' : 'text-[#625E57]'}>
                  cos = {chunk.score.toFixed(2)}
                </span>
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
              </div>
            </div>
            <p className="max-w-[65ch] text-sm leading-relaxed text-[#625E57]">{chunk.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
