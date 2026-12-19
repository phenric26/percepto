import { useState } from 'react';
import { estimateKVCache } from '../../engine/llm';

export function KVCacheWalkthrough() {
  const [seqLen, setSeqLen] = useState(1024);
  const [layers, setLayers] = useState(32);
  const [bytesPerElem, setBytesPerElem] = useState<1 | 2>(2);

  const stats = estimateKVCache({
    layers,
    nKvHeads: 8, // estilo Llama 3 8B (Grouped-Query Attention)
    headDim: 128,
    seqLen,
    bytesPerElem,
  });

  const barMax = stats.projectionsNoCache;
  const cachePct = Math.max(2, (stats.projectionsWithCache / barMax) * 100);

  return (
    <div className="my-6 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E2DA] pb-3">
        <h4 className="font-display text-lg font-medium text-[#1A1918]">
          Trade-off do KV Cache (base: 8 cabeças KV · head_dim = 128)
        </h4>
        <div className="flex gap-4 font-mono text-xs">
          <button
            onClick={() => setBytesPerElem(2)}
            className={`border-b-2 pb-0.5 ${
              bytesPerElem === 2
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57]'
            }`}
          >
            FP16 (2 bytes)
          </button>
          <button
            onClick={() => setBytesPerElem(1)}
            className={`border-b-2 pb-0.5 ${
              bytesPerElem === 1
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57]'
            }`}
          >
            FP8/INT8 (1 byte)
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-[#625E57]">Comprimento da sequência (T)</span>
            <span className="font-medium text-[#1A1918] tabular-nums">{seqLen} tokens</span>
          </div>
          <input
            type="range"
            min={128}
            max={8192}
            step={128}
            value={seqLen}
            onChange={(e) => setSeqLen(parseInt(e.target.value, 10))}
            className="w-full"
          />
        </div>

        <div>
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-[#625E57]">Camadas Transformer (L)</span>
            <span className="font-medium text-[#1A1918] tabular-nums">{layers} camadas</span>
          </div>
          <input
            type="range"
            min={8}
            max={80}
            step={8}
            value={layers}
            onChange={(e) => setLayers(parseInt(e.target.value, 10))}
            className="w-full"
          />
        </div>
      </div>

      {/* Compute comparison bars */}
      <div className="space-y-4 border-t border-[#E6E2DA] pt-5">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[#625E57]">Sem KV Cache — recalcula K e V de toda a frase a cada token</span>
            <span className="font-mono font-medium text-[#B84A27] tabular-nums">
              {stats.projectionsNoCache.toLocaleString('pt-BR')} projeções
            </span>
          </div>
          <div className="h-3 w-full bg-[#B84A27]/80" />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[#625E57]">Com KV Cache — calcula apenas o token novo</span>
            <span className="font-mono font-medium text-[#1D4ED8] tabular-nums">
              {stats.projectionsWithCache.toLocaleString('pt-BR')} projeções
            </span>
          </div>
          <div className="h-3 w-full bg-[#F3EFE8]">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-200"
              style={{ width: `${cachePct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Readout strip */}
      <div className="grid gap-6 border-t border-[#E6E2DA] pt-4 sm:grid-cols-2">
        <div>
          <div className="font-mono text-[11px] text-[#625E57]">Economia de cálculo em K/V</div>
          <div className="mt-0.5 font-mono text-xl font-medium text-[#1D4ED8] tabular-nums">
            {stats.computeSavingsRatio.toFixed(0)}× menos projeções
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] text-[#625E57]">Custo de memória VRAM (por usuário)</div>
          <div className="mt-0.5 font-mono text-xl font-medium text-[#B84A27] tabular-nums">
            {stats.cacheMB >= 1024
              ? `${(stats.cacheMB / 1024).toFixed(2)} GB`
              : `${stats.cacheMB.toFixed(0)} MB`}
          </div>
        </div>
      </div>

      <p className="max-w-[65ch] text-xs leading-[1.68] text-[#625E57]">
        Fórmula:{' '}
        <span className="font-mono text-[#1A1918]">
          Memória = 2 (K e V) × {layers} × 8 × 128 × {seqLen} × {bytesPerElem} bytes
        </span>
        . É por isso que janelas de contexto longas e múltiplos usuários simultâneos rapidamente
        enchem a VRAM de GPU mesmo com modelos pequenos.
      </p>
    </div>
  );
}
