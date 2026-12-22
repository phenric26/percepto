import { useEffect, useMemo, useState } from 'react';
import { LAB_PRESETS, scaledDotProductAttention } from '../../engine/transformer';
import { computeSamplingDistribution } from '../../engine/llm';

interface TransformerLabVisualizerProps {
  onMissionComplete?: (missionId: string) => void;
}

const NEXT_TOKEN_LOGITS: Record<string, { prompt: string; candidates: { token: string; logit: number }[] }> = {
  'gato-preto': {
    prompt: 'O gato preto dorme bem ___',
    candidates: [
      { token: 'no', logit: 3.1 },
      { token: 'na', logit: 2.6 },
      { token: 'hoje', logit: 1.9 },
      { token: 'cedo', logit: 1.3 },
      { token: 'demais', logit: 0.7 },
    ],
  },
  'banco-praca': {
    prompt: 'Sentei no banco da praça ___',
    candidates: [
      { token: 'para', logit: 2.9 },
      { token: 'ontem', logit: 2.3 },
      { token: 'central', logit: 2.0 },
      { token: 'cedo', logit: 1.1 },
      { token: 'calma', logit: 0.8 },
    ],
  },
  'banco-dinheiro': {
    prompt: 'Fui ao banco sacar dinheiro ___',
    candidates: [
      { token: 'hoje', logit: 3.0 },
      { token: 'vivo', logit: 2.4 },
      { token: 'rápido', logit: 1.8 },
      { token: 'antes', logit: 1.2 },
      { token: 'novo', logit: 0.5 },
    ],
  },
};

export function TransformerLabVisualizer({ onMissionComplete }: TransformerLabVisualizerProps) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [headIdx, setHeadIdx] = useState(0);
  const [compareHeads, setCompareHeads] = useState(false);
  const [useScale, setUseScale] = useState(true);
  const [causal, setCausal] = useState(false);
  const [temperature, setTemperature] = useState(1.0);
  const [topK, setTopK] = useState<number>(5);
  const [topP, setTopP] = useState<number>(1.0);
  const [samplingDiagActive, setSamplingDiagActive] = useState(false);
  const [activeTokenIdx, setActiveTokenIdx] = useState<number>(1);
  const [guidedStep, setGuidedStep] = useState<number | null>(null);

  const GUIDED_TOUR = [
    {
      title: '1/3 · Atenção livre (Encoder)',
      desc: 'Sem máscara causal, "gato" enxerga tanto o passado ("O") quanto o futuro ("preto", "dorme").',
      apply: () => {
        setPresetIdx(0);
        setHeadIdx(0);
        setCompareHeads(false);
        setCausal(false);
        setTemperature(1.0);
        setActiveTokenIdx(1);
      },
    },
    {
      title: '2/3 · Máscara Causal (Decoder / GPT)',
      desc: 'Com Máscara Causal ligada, todas as palavras futuras após "gato" zeram exatamente em 0.00.',
      apply: () => {
        setPresetIdx(0);
        setHeadIdx(0);
        setCompareHeads(false);
        setCausal(true);
        setTemperature(1.0);
        setActiveTokenIdx(1);
      },
    },
    {
      title: '3/3 · Temperatura baixa (foco extremo)',
      desc: 'Baixando T para 0.35, o Softmax concentra quase toda a atenção no token mais compatível.',
      apply: () => {
        setPresetIdx(0);
        setHeadIdx(0);
        setCompareHeads(false);
        setCausal(true);
        setTemperature(0.35);
        setActiveTokenIdx(3);
      },
    },
  ];

  const runGuidedStep = (idx: number) => {
    const next = idx % GUIDED_TOUR.length;
    setGuidedStep(next);
    GUIDED_TOUR[next].apply();
  };

  const preset = LAB_PRESETS[presetIdx];
  const safeHeadIdx = headIdx < preset.heads.length ? headIdx : 0;
  const head = preset.heads[safeHeadIdx];
  const safeTokenIdx = activeTokenIdx < preset.tokens.length ? activeTokenIdx : 0;

  const allHeadAttns = useMemo(
    () =>
      preset.heads.map((h) =>
        scaledDotProductAttention(h.Q, h.K, h.V, {
          scale: useScale,
          causal,
          temperature,
        }),
      ),
    [preset.heads, useScale, causal, temperature],
  );

  const attn = allHeadAttns[safeHeadIdx];

  useEffect(() => {
    if (onMissionComplete && preset.id === 'gato-preto' && causal && safeTokenIdx === 1) {
      onMissionComplete('mission-attn-causal');
    }
  }, [onMissionComplete, preset.id, causal, safeTokenIdx]);

  // Next-token logits -> Top-k + Top-p (Nucleus) -> Softmax(T)
  const nextTokenData = NEXT_TOKEN_LOGITS[preset.id] ?? NEXT_TOKEN_LOGITS['gato-preto'];
  const sampledTokens = useMemo(() => {
    const dist = computeSamplingDistribution(nextTokenData.candidates, {
      temperature,
      topK,
      topP,
    });
    return dist.map((d) => ({
      token: d.token,
      logit: d.logit,
      kept: d.keptByTopK && d.keptByTopP,
      prob: d.finalProb,
    }));
  }, [nextTokenData, topK, topP, temperature]);

  const keptCount = sampledTokens.filter((t) => t.kept).length;
  const top1Prob = sampledTokens[0]?.prob ?? 0;
  const samplingDiagSolved =
    samplingDiagActive && keptCount >= 2 && keptCount <= 3 && top1Prob >= 0.45 && top1Prob <= 0.85;

  useEffect(() => {
    if (samplingDiagSolved) {
      onMissionComplete?.('mission-diag-sampling');
    }
  }, [samplingDiagSolved, onMissionComplete]);

  const loadBrokenSamplingPreset = () => {
    setTemperature(2.3);
    setTopK(5);
    setTopP(1.0);
    setSamplingDiagActive(true);
  };

  const rowWeights = attn.weights[safeTokenIdx];
  const tokenCount = preset.tokens.length;
  const spacing = 520 / Math.max(1, tokenCount - 1);
  const getTokenX = (i: number) => 60 + i * spacing;

  const renderMatrixTable = (
    matrixWeights: number[][],
    scaleFactor: number,
    headColorIdx: number,
    label: string,
  ) => (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[10.5px] text-[#625E57]">
        <span className="font-medium text-[#1A1918]">{label}</span>
        <span>
          [{tokenCount}×{tokenCount}] · √d_k = {scaleFactor.toFixed(2)}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-xs tabular-nums">
          <thead>
            <tr>
              <th className="p-1.5 text-left text-[10px] font-normal text-[#625E57]">Q ↓ / K →</th>
              {preset.tokens.map((t) => (
                <th key={t} className="p-1.5 text-center font-medium text-[#1A1918]">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preset.tokens.map((rowTok, i) => {
              const isRow = i === safeTokenIdx;
              return (
                <tr
                  key={rowTok}
                  onMouseEnter={() => setActiveTokenIdx(i)}
                  onClick={() => setActiveTokenIdx(i)}
                  className="cursor-pointer"
                >
                  <td
                    className={`p-1.5 font-medium ${
                      isRow ? 'text-[#1D4ED8]' : 'text-[#1A1918]'
                    }`}
                  >
                    {rowTok}
                  </td>
                  {preset.tokens.map((colTok, j) => {
                    const isMasked = causal && j > i;
                    const w = matrixWeights[i][j];
                    const bg = isMasked
                      ? 'rgba(184, 74, 39, 0.14)'
                      : headColorIdx === 0
                        ? `rgba(29, 78, 216, ${Math.min(0.85, w * 1.15)})`
                        : `rgba(47, 111, 78, ${Math.min(0.85, w * 1.15)})`;
                    const textColor = isMasked
                      ? '#B84A27'
                      : w > 0.42
                        ? '#FBF9F5'
                        : '#1A1918';
                    return (
                      <td
                        key={colTok}
                        className={`border p-2 text-center font-medium ${
                          isRow ? 'border-[#1A1918]' : 'border-[#E6E2DA]'
                        }`}
                        style={{ backgroundColor: bg, color: textColor }}
                      >
                        {isMasked ? '0.00' : w.toFixed(2)}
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
  );

  return (
    <div className="space-y-8">
      {/* Guided Step-by-Step Tour (3 short steps before free exploration) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[11px] text-[#625E57]">
            {guidedStep !== null ? GUIDED_TOUR[guidedStep].title : 'Modo guiado · 3 passos rápidos'}
          </div>
          <p className="mt-0.5 text-xs text-[#1A1918]">
            {guidedStep !== null
              ? GUIDED_TOUR[guidedStep].desc
              : 'Primeira vez aqui? Rode o roteiro curto para ver Atenção Livre, Máscara Causal e Temperatura em ação.'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => runGuidedStep(guidedStep === null ? 0 : guidedStep + 1)}
            className="bg-[#1A1918] px-3 py-1.5 font-mono text-[11px] font-medium text-[#FBF9F5] transition-opacity hover:opacity-85"
          >
            {guidedStep === null ? 'Iniciar passo a passo' : 'Próximo passo →'}
          </button>
          {guidedStep !== null && (
            <button
              type="button"
              onClick={() => setGuidedStep(null)}
              className="border-b border-[#E6E2DA] pb-0.5 font-mono text-[11px] text-[#625E57] hover:text-[#1A1918]"
            >
              Explorar livre
            </button>
          )}
        </div>
      </div>

      {/* Top sentence presets & head mode */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E6E2DA] pb-4">
        <div className="flex flex-wrap gap-4 text-xs">
          {LAB_PRESETS.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => {
                setPresetIdx(idx);
                setHeadIdx(0);
                setCompareHeads(false);
                setActiveTokenIdx(idx === 0 ? 1 : 2);
              }}
              className={`-mb-[17px] border-b-2 pb-4 transition-colors ${
                presetIdx === idx
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset.heads.length > 1 && (
          <div className="flex flex-wrap items-center gap-4 text-xs">
            {preset.heads.map((h, i) => (
              <button
                key={h.id}
                onClick={() => {
                  setCompareHeads(false);
                  setHeadIdx(i);
                }}
                className={`border-b-2 pb-0.5 transition-colors ${
                  !compareHeads && safeHeadIdx === i
                    ? i === 0
                      ? 'border-[#1D4ED8] font-medium text-[#1D4ED8]'
                      : 'border-[#2F6F4E] font-medium text-[#2F6F4E]'
                    : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
                }`}
              >
                {h.label}
              </button>
            ))}
            <button
              onClick={() => setCompareHeads((v) => !v)}
              className={`border-b-2 pb-0.5 font-mono transition-colors ${
                compareHeads
                  ? 'border-[#1A1918] font-medium text-[#1A1918]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              Lado a lado
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="grid gap-6 sm:grid-cols-3 sm:items-center">
        <button
          onClick={() => setUseScale((v) => !v)}
          className={`justify-self-start border-b-2 pb-1 font-mono text-xs transition-colors ${
            useScale
              ? 'border-[#1D4ED8] font-medium text-[#1D4ED8]'
              : 'border-[#B84A27] font-medium text-[#B84A27]'
          }`}
        >
          Escala 1/√d_k: {useScale ? 'LIGADA' : 'DESLIGADA'}
        </button>

        <button
          onClick={() => setCausal((v) => !v)}
          className={`justify-self-start border-b-2 pb-1 font-mono text-xs transition-colors ${
            causal
              ? 'border-[#B84A27] font-medium text-[#B84A27]'
              : 'border-[#E6E2DA] text-[#625E57] hover:text-[#1A1918]'
          }`}
        >
          Máscara causal: {causal ? 'LIGADA' : 'DESLIGADA'}
        </button>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#625E57]">
            <span>Temperatura (T)</span>
            <span className="font-medium text-[#1A1918] tabular-nums">
              {temperature.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="0.3"
            max="2.5"
            step="0.05"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      {/* Live interactive arc diagram directly on paper */}
      <div className="space-y-2 py-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <span className="text-[#625E57]">
            Passe o mouse ou clique em um token para ver quem ele consulta
          </span>
          <span className="font-mono text-[11px] text-[#1D4ED8]">
            Query ativa: "{preset.tokens[safeTokenIdx]}"
          </span>
        </div>

        <div className="overflow-x-auto">
          <svg viewBox="0 0 640 165" className="mx-auto w-full max-w-[740px]">
            {preset.tokens.map((tok, j) => {
              if (j === safeTokenIdx) return null;
              const x1 = getTokenX(safeTokenIdx);
              const x2 = getTokenX(j);
              const w = rowWeights[j];
              const isMasked = causal && j > safeTokenIdx;
              const dist = Math.abs(j - safeTokenIdx);
              const apexY = Math.max(12, 84 - dist * 20);
              return (
                <g key={`arc-${tok}`}>
                  <path
                    d={`M ${x1} 96 Q ${(x1 + x2) / 2} ${apexY} ${x2} 96`}
                    fill="none"
                    stroke={isMasked ? '#B84A27' : safeHeadIdx === 0 ? '#1D4ED8' : '#2F6F4E'}
                    strokeWidth={isMasked ? 1 : Math.max(0.8, w * 10)}
                    strokeDasharray={isMasked ? '3 3' : undefined}
                    opacity={isMasked ? 0.45 : Math.max(0.18, Math.min(0.95, w * 1.6))}
                    style={{ transition: 'all 250ms ease' }}
                  />
                  {(w >= 0.08 || isMasked) && (
                    <text
                      x={(x1 + x2) / 2}
                      y={(apexY + 96) / 2 - 4}
                      textAnchor="middle"
                      fill={isMasked ? '#B84A27' : safeHeadIdx === 0 ? '#1D4ED8' : '#2F6F4E'}
                      className="font-mono text-[9px] font-medium tabular-nums"
                    >
                      {isMasked ? '0%' : `${(w * 100).toFixed(0)}%`}
                    </text>
                  )}
                </g>
              );
            })}

            {preset.tokens.map((tok, i) => {
              const cx = getTokenX(i);
              const isQuery = i === safeTokenIdx;
              const w = rowWeights[i];
              const isMasked = causal && i > safeTokenIdx;
              return (
                <g
                  key={`tok-${tok}-${i}`}
                  onMouseEnter={() => setActiveTokenIdx(i)}
                  onClick={() => setActiveTokenIdx(i)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={cx - 46}
                    y="98"
                    width="92"
                    height="36"
                    rx="4"
                    fill={
                      isQuery ? '#1A1918' : isMasked ? 'rgba(184,74,39,0.08)' : '#F3EFE8'
                    }
                    stroke={
                      isQuery
                        ? '#1A1918'
                        : isMasked
                          ? '#B84A27'
                          : w > 0.25
                            ? '#1D4ED8'
                            : '#C9C3B8'
                    }
                    strokeWidth={isQuery || w > 0.25 ? 1.8 : 1.1}
                  />
                  <text
                    x={cx}
                    y="120"
                    textAnchor="middle"
                    fill={isQuery ? '#FBF9F5' : isMasked ? '#B84A27' : '#1A1918'}
                    className="font-mono text-[11px] font-medium"
                  >
                    {tok}
                  </text>
                  <text
                    x={cx}
                    y="150"
                    textAnchor="middle"
                    fill={isMasked ? '#B84A27' : '#625E57'}
                    className="font-mono text-[9px] tabular-nums"
                  >
                    {isMasked ? 'bloqueado' : `${(w * 100).toFixed(0)}%`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Attention Matrix N x N (single or side-by-side heads) */}
      <div className={`border-t border-[#E6E2DA] pt-6 ${compareHeads && preset.heads.length > 1 ? 'grid gap-8 md:grid-cols-2' : ''}`}>
        {compareHeads && preset.heads.length > 1
          ? preset.heads.map((h, i) => (
              <div key={h.id}>
                {renderMatrixTable(allHeadAttns[i].weights, allHeadAttns[i].scaleFactor, i, h.label)}
              </div>
            ))
          : renderMatrixTable(attn.weights, attn.scaleFactor, safeHeadIdx, `Matriz Softmax · ${head.label}`)}
      </div>

      {/* Next-token generation preview (Transformer Explainer style) */}
      <div className="space-y-4 border-t border-[#E6E2DA] pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h4 className="font-display text-lg font-medium text-[#1A1918]">
              Próximo token: logits → Top-k / Top-p → Softmax
            </h4>
            <p className="mt-0.5 font-mono text-xs text-[#625E57]">{nextTokenData.prompt}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
            <button
              onClick={loadBrokenSamplingPreset}
              className={`border-b-2 pb-0.5 transition-colors ${
                samplingDiagActive
                  ? 'border-[#B84A27] font-medium text-[#B84A27]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              Cenário quebrado: geração caótica
            </button>
            <span className="text-[#625E57]">Top-k</span>
            {[1, 2, 3, 5].map((k) => (
              <button
                key={k}
                onClick={() => setTopK(k)}
                className={`border-b-2 pb-0.5 transition-colors ${
                  topK === k
                    ? 'border-[#1A1918] font-medium text-[#1A1918]'
                    : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
                }`}
              >
                {k === 5 ? 'Todos' : k}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-[65ch]">
          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#625E57]">
              <span>Top-p (Nucleus Sampling)</span>
              <span className="font-medium text-[#1A1918] tabular-nums">
                {topP.toFixed(2)} ({keptCount}/{sampledTokens.length} candidatos ativos)
              </span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.0"
              step="0.05"
              value={topP}
              onChange={(e) => setTopP(parseFloat(e.target.value))}
              className="w-full"
            />
          </label>
        </div>

        {samplingDiagActive && (
          <div
            className={`max-w-[65ch] border-l-2 py-1 pl-3 text-xs leading-relaxed ${
              samplingDiagSolved
                ? 'border-[#1D4ED8] text-[#1D4ED8]'
                : 'border-[#B84A27] text-[#1A1918]'
            }`}
          >
            {samplingDiagSolved ? (
              <span className="font-medium">
                Diagnóstico resolvido: {keptCount} candidatos ativos com topo em{' '}
                {(top1Prob * 100).toFixed(1)}% (coerente sem colapsar para determinístico).
              </span>
            ) : (
              <span>
                <strong>Quebrado (T = {temperature.toFixed(2)}, Top-p = {topP.toFixed(2)}):</strong>{' '}
                a cauda inteira está competindo no sorteio. Calibre Temperatura e Top-p até manter
                apenas 2 ou 3 candidatos ativos com o topo entre 45% e 85%.
              </span>
            )}
          </div>
        )}

        <div className="max-w-[65ch] space-y-2.5">
          {sampledTokens.map((t) => (
            <div
              key={t.token}
              className={`grid grid-cols-[76px_1fr_56px_54px] items-center gap-3 text-xs ${
                t.kept ? 'opacity-100' : 'opacity-35'
              }`}
            >
              <span className="font-mono font-medium text-[#1A1918]">"{t.token}"</span>
              <div className="h-2.5 w-full overflow-hidden bg-[#F3EFE8]">
                <div
                  className="h-full transition-all duration-200"
                  style={{
                    width: `${Math.max(t.kept ? 2 : 0, t.prob * 100)}%`,
                    backgroundColor: t.kept ? '#1D4ED8' : '#C9C3B8',
                  }}
                />
              </div>
              <span className="text-right font-mono text-[11px] text-[#625E57] tabular-nums">
                z={t.logit.toFixed(1)}
              </span>
              <span className="text-right font-mono text-[11px] font-medium text-[#1A1918] tabular-nums">
                {t.kept ? `${(t.prob * 100).toFixed(1)}%` : '0.0%'}
              </span>
            </div>
          ))}
        </div>
        <p className="max-w-[65ch] text-xs leading-[1.65] text-[#625E57]">
          Temperatura baixa (<span className="font-mono">T → 0.3</span>) concentra a probabilidade
          no token mais provável; temperatura alta (<span className="font-mono">T → 2.5</span>)
          achata a distribuição e deixa o modelo mais criativo. O corte Top-k descarta candidatos de
          cauda antes do sorteio.
        </p>
      </div>
    </div>
  );
}
