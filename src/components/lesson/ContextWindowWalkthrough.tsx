import { useState } from 'react';

export function ContextWindowWalkthrough() {
  const [windowLimit, setWindowLimit] = useState(4096);
  const [systemTokens] = useState(400);
  const [historyTokens, setHistoryTokens] = useState(1400);
  const [docTokens, setDocTokens] = useState(1600);
  const [replyReserve, setReplyReserve] = useState(600);

  const totalUsed = systemTokens + historyTokens + docTokens + replyReserve;
  const overflow = Math.max(0, totalUsed - windowLimit);
  const pct = Math.min(100, (totalUsed / windowLimit) * 100);

  const segments = [
    { label: 'System prompt', tokens: systemTokens, color: '#1A1918' },
    { label: 'Histórico do chat', tokens: historyTokens, color: '#625E57' },
    { label: 'Documentos colados', tokens: docTokens, color: '#1D4ED8' },
    { label: 'Reserva p/ resposta', tokens: replyReserve, color: '#2F6F4E' },
  ];

  return (
    <div className="my-6 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E2DA] pb-3">
        <h4 className="font-display text-lg font-medium text-[#1A1918]">
          Mesa de trabalho do LLM: o que cabe na Context Window?
        </h4>
        <div className="flex gap-4 font-mono text-xs">
          {[4096, 8192, 16384].map((lim) => (
            <button
              key={lim}
              onClick={() => setWindowLimit(lim)}
              className={`border-b-2 pb-0.5 tabular-nums ${
                windowLimit === lim
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57]'
              }`}
            >
              {(lim / 1024).toFixed(0)}k tokens
            </button>
          ))}
        </div>
      </div>

      {/* Stacked token budget bar */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs tabular-nums">
          <span className="text-[#625E57]">Uso atual da janela</span>
          <span className={overflow > 0 ? 'font-semibold text-[#B84A27]' : 'font-medium text-[#1A1918]'}>
            {totalUsed.toLocaleString('pt-BR')} / {windowLimit.toLocaleString('pt-BR')} tokens (
            {Math.round((totalUsed / windowLimit) * 100)}%)
          </span>
        </div>

        <div className="flex h-4 w-full overflow-hidden bg-[#F3EFE8]">
          {segments.map((seg) => (
            <div
              key={seg.label}
              className="h-full transition-all duration-200"
              style={{
                width: `${Math.min(100, (seg.tokens / Math.max(windowLimit, totalUsed)) * 100)}%`,
                backgroundColor: overflow > 0 && seg.label === 'Documentos colados' ? '#B84A27' : seg.color,
              }}
              title={`${seg.label}: ${seg.tokens} tokens`}
            />
          ))}
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 font-mono text-[11px] text-[#625E57] tabular-nums">
          {segments.map((seg) => (
            <span key={seg.label} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: seg.color }} />
              {seg.label}: <strong className="text-[#1A1918]">{seg.tokens}</strong>
            </span>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className="grid gap-6 border-t border-[#E6E2DA] pt-5 sm:grid-cols-3">
        <div>
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-[#625E57]">Histórico do chat</span>
            <span className="font-medium text-[#1A1918] tabular-nums">{historyTokens}</span>
          </div>
          <input
            type="range"
            min={200}
            max={6000}
            step={200}
            value={historyTokens}
            onChange={(e) => setHistoryTokens(parseInt(e.target.value, 10))}
            className="w-full"
          />
        </div>

        <div>
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-[#625E57]">Documentos colados</span>
            <span className="font-medium text-[#1D4ED8] tabular-nums">{docTokens}</span>
          </div>
          <input
            type="range"
            min={0}
            max={10000}
            step={200}
            value={docTokens}
            onChange={(e) => setDocTokens(parseInt(e.target.value, 10))}
            className="w-full"
          />
        </div>

        <div>
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-[#625E57]">Espaço p/ resposta</span>
            <span className="font-medium text-[#2F6F4E] tabular-nums">{replyReserve}</span>
          </div>
          <input
            type="range"
            min={200}
            max={2000}
            step={100}
            value={replyReserve}
            onChange={(e) => setReplyReserve(parseInt(e.target.value, 10))}
            className="w-full"
          />
        </div>
      </div>

      {/* Status diagnosis */}
      <div
        className={`border-l-2 py-1 pl-4 text-sm leading-[1.68] ${
          overflow > 0 ? 'border-[#B84A27] text-[#1A1918]' : 'border-[#1D4ED8] text-[#1A1918]'
        }`}
      >
        {overflow > 0 ? (
          <>
            <strong className="text-[#B84A27]">
              Estourou em {overflow.toLocaleString('pt-BR')} tokens!
            </strong>{' '}
            O modelo precisa descartar (truncar) as mensagens mais antigas ou cortar parte dos
            documentos — ele simplesmente deixa de "enxergar" o que caiu fora da mesa.
          </>
        ) : pct > 80 ? (
          <>
            <strong className="text-[#1A1918]">Janela quase cheia ({Math.round(pct)}%).</strong>{' '}
            Mesmo cabendo, prompts muito longos aumentam o custo do KV Cache e sofrem com{' '}
            <em>Lost in the Middle</em> (detalhes enterrados no meio recebem menos atenção).
          </>
        ) : (
          <>
            <strong className="text-[#1D4ED8]">Folga saudável na janela.</strong> Sobram{' '}
            <span className="font-mono tabular-nums">
              {(windowLimit - totalUsed).toLocaleString('pt-BR')}
            </span>{' '}
            tokens livres — mas quando a base cresce para centenas de PDFs, colar tudo no prompt
            fica inviável e entra o <strong>RAG</strong> na próxima lição.
          </>
        )}
      </div>
    </div>
  );
}
