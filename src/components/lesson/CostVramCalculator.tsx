import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

interface CostVramCalculatorProps {
  lessonId: string;
}

const GPU_TARGETS = [
  { label: 'RTX 3060', gb: 12 },
  { label: 'RTX 4090', gb: 24 },
];

export function CostVramCalculator({ lessonId }: CostVramCalculatorProps) {
  const { locale } = useLanguage();
  const isVramMode = lessonId === 'kv-cache' || lessonId === 'quantization';
  const isCostMode = lessonId === 'rag-context';

  // VRAM state
  const [paramsB, setParamsB] = useState<number>(8);
  const [precision, setPrecision] = useState<'fp16' | 'int8' | 'int4'>('int4');
  const [contextK, setContextK] = useState<number>(8);

  // RAG Cost state
  const [reqPerDayK, setReqPerDayK] = useState<number>(20); // 20k req/day
  const [topK, setTopK] = useState<number>(6);
  const [chunkTokens, setChunkTokens] = useState<number>(350);
  const [format, setFormat] = useState<'compact' | 'json'>('compact');

  if (!isVramMode && !isCostMode) return null;

  if (isVramMode) {
    const bytesPerParam = precision === 'fp16' ? 2 : precision === 'int8' ? 1 : 0.55;
    const weightsGb = paramsB * bytesPerParam;
    // Approximate GQA KV Cache (~0.13 GB per 1K tokens for 8B FP16; scales with params)
    const kvGb = contextK * (0.13 * (paramsB / 8));
    const overheadGb = 1.2;
    const totalGb = weightsGb + kvGb + overheadGb;
    const fits3060 = totalGb <= 12;
    const fits4090 = totalGb <= 24;

    return (
      <section
        aria-label="Calculadora de VRAM"
        className="mb-12 border-y border-[#E6E2DA] py-7"
      >
        <div className="mb-5 max-w-[65ch]">
          <p className="font-mono text-[11px] text-[#625E57]">
            {locale === 'pt'
              ? 'Restrição física real · Memória de GPU (VRAM)'
              : 'Real hardware constraint · GPU Memory (VRAM)'}
          </p>
          <h3 className="font-display mt-1 text-xl font-medium tracking-tight text-[#1A1918]">
            {locale === 'pt'
              ? 'Cabe em uma RTX 3060 (12 GB) ou estoura a VRAM?'
              : 'Does this fit on an RTX 3060 (12 GB) or OOM?'}
          </h3>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <div className="mb-2 font-mono text-[11px] text-[#625E57]">
              {locale === 'pt' ? 'Tamanho do modelo' : 'Model size'}
            </div>
            <div className="flex gap-1.5">
              {[7, 8, 13].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setParamsB(b)}
                  className={`border px-2.5 py-1 font-mono text-xs transition-colors ${
                    paramsB === b
                      ? 'border-[#1A1918] bg-[#1A1918] text-[#FBF9F5]'
                      : 'border-[#E6E2DA] text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]'
                  }`}
                >
                  {b}B
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 font-mono text-[11px] text-[#625E57]">
              {locale === 'pt' ? 'Precisão dos pesos' : 'Weight precision'}
            </div>
            <div className="flex gap-1.5">
              {(['fp16', 'int8', 'int4'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPrecision(p)}
                  className={`border px-2.5 py-1 font-mono text-xs uppercase transition-colors ${
                    precision === p
                      ? 'border-[#1A1918] bg-[#1A1918] text-[#FBF9F5]'
                      : 'border-[#E6E2DA] text-[#625E57] hover:border-[#1A1918] hover:text-[#1A1918]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <div className="mb-2 flex justify-between font-mono text-[11px] text-[#625E57] tabular-nums">
              <span>{locale === 'pt' ? 'Contexto (KV Cache)' : 'Context (KV Cache)'}</span>
              <span className="text-[#1A1918]">{contextK}K tokens</span>
            </div>
            <input
              type="range"
              min={2}
              max={32}
              step={2}
              value={contextK}
              onChange={(e) => setContextK(Number(e.target.value))}
              className="w-full accent-[#1A1918]"
            />
          </label>
        </div>

        {/* Live VRAM readout */}
        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 border-t border-[#E6E2DA] pt-5">
          <div className="font-mono text-xs text-[#625E57] tabular-nums">
            {locale === 'pt' ? 'Pesos' : 'Weights'}:{' '}
            <strong className="text-[#1A1918]">{weightsGb.toFixed(1)} GB</strong> · KV Cache:{' '}
            <strong className="text-[#1A1918]">{kvGb.toFixed(1)} GB</strong> · Overhead:{' '}
            <strong className="text-[#1A1918]">{overheadGb.toFixed(1)} GB</strong>
          </div>

          <div className="font-mono text-sm font-medium tabular-nums">
            <span className="text-[#625E57]">Total: </span>
            <span className={fits3060 ? 'text-[#1A1918]' : 'text-[#B84A27]'}>
              {totalGb.toFixed(1)} GB
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-6 font-mono text-xs tabular-nums">
          {GPU_TARGETS.map((gpu) => {
            const fits = gpu.gb === 12 ? fits3060 : fits4090;
            return (
              <span key={gpu.label} className={fits ? 'text-[#1A1918]' : 'text-[#B84A27]'}>
                {gpu.label} ({gpu.gb} GB):{' '}
                <strong>
                  {fits
                    ? locale === 'pt'
                      ? 'Cabe com folga'
                      : 'Fits'
                    : locale === 'pt'
                      ? `Estoura (+${(totalGb - gpu.gb).toFixed(1)} GB OOM)`
                      : `OOM (+${(totalGb - gpu.gb).toFixed(1)} GB)`}
                </strong>
              </span>
            );
          })}
        </div>
      </section>
    );
  }

  // Cost mode (RAG)
  const formatMultiplier = format === 'json' ? 1.45 : 1.0;
  const inputTokensPerReq = Math.round(250 + topK * chunkTokens * formatMultiplier);
  const monthlyInputMillions = (reqPerDayK * 1000 * 30 * inputTokensPerReq) / 1_000_000;
  // Illustrative frontier-class input pricing ($2.50 / 1M input tokens)
  const monthlyCostUsd = monthlyInputMillions * 2.5;
  const compactTokensPerReq = 250 + topK * chunkTokens;
  const compactCostUsd = ((reqPerDayK * 1000 * 30 * compactTokensPerReq) / 1_000_000) * 2.5;
  const formatWasteUsd = Math.max(0, monthlyCostUsd - compactCostUsd);

  return (
    <section
      aria-label="Calculadora de Custo RAG"
      className="mb-12 border-y border-[#E6E2DA] py-7"
    >
      <div className="mb-5 max-w-[65ch]">
        <p className="font-mono text-[11px] text-[#625E57]">
          {locale === 'pt'
            ? 'Trade-off financeiro real · Orçamento de tokens em produção'
            : 'Real financial trade-off · Production token budget'}
        </p>
        <h3 className="font-display mt-1 text-xl font-medium tracking-tight text-[#1A1918]">
          {locale === 'pt'
            ? 'Quanto seu chunking e formato custam por mês?'
            : 'How much do your chunking and format cost per month?'}
        </h3>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <div className="mb-1.5 flex justify-between font-mono text-[11px] text-[#625E57] tabular-nums">
            <span>{locale === 'pt' ? 'Volume' : 'Volume'}</span>
            <span className="text-[#1A1918]">{reqPerDayK}k req/dia</span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            step={1}
            value={reqPerDayK}
            onChange={(e) => setReqPerDayK(Number(e.target.value))}
            className="w-full accent-[#1A1918]"
          />
        </label>

        <label className="block">
          <div className="mb-1.5 flex justify-between font-mono text-[11px] text-[#625E57] tabular-nums">
            <span>Top-k chunks</span>
            <span className="text-[#1A1918]">{topK}</span>
          </div>
          <input
            type="range"
            min={2}
            max={12}
            step={1}
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
            className="w-full accent-[#1A1918]"
          />
        </label>

        <label className="block">
          <div className="mb-1.5 flex justify-between font-mono text-[11px] text-[#625E57] tabular-nums">
            <span>{locale === 'pt' ? 'Tamanho do chunk' : 'Chunk size'}</span>
            <span className="text-[#1A1918]">{chunkTokens} tok</span>
          </div>
          <input
            type="range"
            min={150}
            max={600}
            step={50}
            value={chunkTokens}
            onChange={(e) => setChunkTokens(Number(e.target.value))}
            className="w-full accent-[#1A1918]"
          />
        </label>

        <div>
          <div className="mb-1.5 font-mono text-[11px] text-[#625E57]">
            {locale === 'pt' ? 'Formato no prompt' : 'Prompt format'}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setFormat('compact')}
              className={`border px-2.5 py-1 font-mono text-xs transition-colors ${
                format === 'compact'
                  ? 'border-[#1A1918] bg-[#1A1918] text-[#FBF9F5]'
                  : 'border-[#E6E2DA] text-[#625E57] hover:border-[#1A1918]'
              }`}
            >
              {locale === 'pt' ? 'Texto enxuto' : 'Compact'}
            </button>
            <button
              type="button"
              onClick={() => setFormat('json')}
              className={`border px-2.5 py-1 font-mono text-xs transition-colors ${
                format === 'json'
                  ? 'border-[#B84A27] bg-[#B84A27] text-[#FBF9F5]'
                  : 'border-[#E6E2DA] text-[#625E57] hover:border-[#1A1918]'
              }`}
            >
              JSON (+45%)
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 border-t border-[#E6E2DA] pt-5 font-mono tabular-nums">
        <div className="text-xs text-[#625E57]">
          <strong className="text-[#1A1918]">{inputTokensPerReq.toLocaleString()}</strong> tokens/req ·{' '}
          <strong className="text-[#1A1918]">{monthlyInputMillions.toFixed(0)}M</strong> tokens/mês
        </div>

        <div className="text-sm font-medium">
          <span className="text-[#625E57]">
            {locale === 'pt' ? 'Custo estimado ($2.50/1M): ' : 'Est. cost ($2.50/1M): '}
          </span>
          <span className={format === 'json' ? 'text-[#B84A27]' : 'text-[#1A1918]'}>
            ${Math.round(monthlyCostUsd).toLocaleString()}/mês
          </span>
        </div>
      </div>

      {format === 'json' && formatWasteUsd > 0 && (
        <p className="mt-2 font-mono text-xs text-[#B84A27] tabular-nums">
          {locale === 'pt'
            ? `Você está pagando +$${Math.round(formatWasteUsd).toLocaleString()}/mês apenas por chaves e aspas extras de JSON.`
            : `You are paying +$${Math.round(formatWasteUsd).toLocaleString()}/month purely for JSON formatting overhead.`}
        </p>
      )}
    </section>
  );
}
