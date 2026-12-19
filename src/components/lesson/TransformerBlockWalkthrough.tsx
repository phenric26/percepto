import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { estimateTransformerBlockParams } from '../../engine/transformer';
import { MathLine } from './MathEquation';

const STAGES = [
  '1. Entrada + PE',
  '2. Pre-LN + MHA',
  '3. Residual (+ x)',
  '4. Pre-LN + FFN',
  '5. Escala 8B',
];

export function TransformerBlockWalkthrough() {
  const [stage, setStage] = useState(0);
  const [arch, setArch] = useState<'decoder' | 'encoder'>('decoder');

  const llamaParams = estimateTransformerBlockParams(4096, 2.6);
  const mhaM = (llamaParams.mhaParams / 1e6).toFixed(1);
  const ffnM = (llamaParams.ffnParams / 1e6).toFixed(1);
  const totalBlockM = (llamaParams.totalPerBlock / 1e6).toFixed(1);
  const total32B = ((llamaParams.totalPerBlock * 32) / 1e9).toFixed(2);

  const isActive = (idx: number) => stage === idx;

  return (
    <div className="space-y-6">
      {/* Header + Decoder/Encoder toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Fluxo completo ponta a ponta</div>
          <div className="text-sm font-bold text-[#1A1918]">
            Por dentro de 1 Bloco Transformer Pre-Norm
          </div>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setArch('decoder')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              arch === 'decoder'
                ? 'bg-[#B84A27] text-[#FBF9F5]'
                : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            Decoder (GPT / Llama)
          </button>
          <button
            onClick={() => setArch('encoder')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              arch === 'encoder'
                ? 'bg-[#1A1918] text-[#FBF9F5]'
                : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            Encoder (BERT)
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

      {/* Animated schematic */}
      <div className="overflow-x-auto space-y-3 py-1">
        <svg viewBox="0 0 640 198" className="mx-auto w-full max-w-[640px]">
          <defs>
            <marker id="arr-tbw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1A1918" />
            </marker>
            <marker id="arr-tbw-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
            </marker>
          </defs>

          {/* Residual skip 1 */}
          <path
            d="M 118 102 L 118 46 L 314 46 L 314 82"
            fill="none"
            stroke="#2F6F4E"
            strokeWidth={isActive(2) ? 3.4 : 1.6}
            opacity={isActive(2) ? 1 : 0.45}
            markerEnd="url(#arr-tbw-g)"
          />
          <text
            x="216"
            y="38"
            textAnchor="middle"
            className="fill-[#2F6F4E] font-mono text-[9px] font-bold"
            opacity={isActive(2) ? 1 : 0.65}
          >
            autoestrada residual (+ x)
          </text>

          {/* Residual skip 2 */}
          <path
            d="M 342 102 L 342 46 L 542 46 L 542 82"
            fill="none"
            stroke="#2F6F4E"
            strokeWidth={isActive(2) || isActive(3) ? 3.2 : 1.6}
            opacity={isActive(2) || isActive(3) ? 1 : 0.45}
            markerEnd="url(#arr-tbw-g)"
          />
          <text
            x="442"
            y="38"
            textAnchor="middle"
            className="fill-[#2F6F4E] font-mono text-[9px] font-bold"
            opacity={isActive(2) || isActive(3) ? 1 : 0.65}
          >
            residual (+ h)
          </text>

          {/* Node 0: Embedding + PE */}
          <g opacity={isActive(0) || isActive(4) ? 1 : 0.55}>
            <rect
              x="16"
              y="78"
              width="86"
              height="48"
              rx="6"
              fill={isActive(0) ? 'rgba(29, 78, 216,0.12)' : '#F3EFE8'}
              stroke={isActive(0) ? '#1D4ED8' : '#1A1918'}
              strokeWidth={isActive(0) ? 2.4 : 1.4}
            />
            <text x="59" y="99" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-bold">
              Emb + PE
            </text>
            <text x="59" y="114" textAnchor="middle" className="fill-[#625E57] font-mono text-[8px]">
              [B, T, d]
            </text>
          </g>

          <line x1="102" y1="102" x2="132" y2="102" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-tbw)" />

          {/* Node 1: Pre-LN + MHA */}
          <g opacity={isActive(1) || isActive(4) ? 1 : 0.5}>
            <rect
              x="136"
              y="74"
              width="148"
              height="56"
              rx="6"
              fill={isActive(1) ? 'rgba(29, 78, 216,0.12)' : '#F3EFE8'}
              stroke={isActive(1) ? '#1D4ED8' : arch === 'decoder' ? '#B84A27' : '#1D4ED8'}
              strokeWidth={isActive(1) ? 2.5 : 1.5}
            />
            <text x="210" y="95" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-bold">
              Pre-LN → MHA
            </text>
            <text
              x="210"
              y="111"
              textAnchor="middle"
              fill={arch === 'decoder' ? '#B84A27' : '#1D4ED8'}
              className="font-mono text-[8.5px] font-semibold"
            >
              {arch === 'decoder' ? 'Causal (só passado)' : 'Bidirecional (tudo)'}
            </text>
            <text x="210" y="124" textAnchor="middle" className="fill-[#625E57] font-mono text-[7.5px]">
              ~{mhaM}M params (Llama 3)
            </text>
          </g>

          <line x1="284" y1="102" x2="298" y2="102" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-tbw)" />

          {/* Sum 1 */}
          <circle
            cx="314"
            cy="102"
            r="14"
            fill={isActive(2) ? 'rgba(47, 111, 78,0.2)' : '#FBF9F5'}
            stroke="#2F6F4E"
            strokeWidth={isActive(2) ? 2.6 : 1.8}
          />
          <text x="314" y="107" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-sm font-bold">+</text>
          <line x1="328" y1="102" x2="360" y2="102" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-tbw)" />

          {/* Node 3: Pre-LN + FFN */}
          <g opacity={isActive(3) || isActive(4) ? 1 : 0.5}>
            <rect
              x="364"
              y="74"
              width="148"
              height="56"
              rx="6"
              fill={isActive(3) ? 'rgba(184, 74, 39,0.12)' : '#F3EFE8'}
              stroke={isActive(3) ? '#B84A27' : '#1A1918'}
              strokeWidth={isActive(3) ? 2.5 : 1.5}
            />
            <text x="438" y="95" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-bold">
              Pre-LN → FFN
            </text>
            <text x="438" y="111" textAnchor="middle" className="fill-[#B84A27] font-mono text-[8.5px] font-semibold">
              d → 4d → d (MLP)
            </text>
            <text x="438" y="124" textAnchor="middle" className="fill-[#625E57] font-mono text-[7.5px]">
              ~{ffnM}M params (SwiGLU)
            </text>
          </g>

          <line x1="512" y1="102" x2="526" y2="102" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-tbw)" />

          {/* Sum 2 */}
          <circle
            cx="542"
            cy="102"
            r="14"
            fill={isActive(2) ? 'rgba(47, 111, 78,0.2)' : '#FBF9F5'}
            stroke="#2F6F4E"
            strokeWidth={isActive(2) ? 2.6 : 1.8}
          />
          <text x="542" y="107" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-sm font-bold">+</text>
          <line x1="556" y1="102" x2="574" y2="102" stroke="#1A1918" strokeWidth="1.4" markerEnd="url(#arr-tbw)" />

          {/* Output */}
          <rect x="578" y="78" width="48" height="48" rx="6" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="1.8" />
          <text x="602" y="99" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-bold">
            out
          </text>
          <text x="602" y="114" textAnchor="middle" className="fill-[#625E57] font-mono text-[7.5px]">
            × N
          </text>

          <text x="320" y="168" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px]">
            Shape permanece idêntico do início ao fim: [B, T, d_model] — por isso podemos empilhar 32 ou 96 blocos.
          </text>
        </svg>
      </div>

      {/* Stage narrative card */}
      <div className="space-y-2.5 space-y-3 py-1">
        {stage === 0 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 1: O ponto de partida vem direto do Módulo 3
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Texto cru vira tokens BPE (Lição 3.1), cada token busca seu vetor denso na tabela de
              Embeddings (Lição 3.2) e recebe o sinal de ordem via Positional Encoding (Lição 3.4)
              — ou RoPE em modelos modernos. O tensor entra no primeiro bloco com shape{' '}
              <strong>[B, T, d_model]</strong>.
            </p>
          </>
        )}
        {stage === 1 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 2: Pre-Norm estabiliza a entrada antes da atenção
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              No paper original de 2017 usava-se <em>Post-Norm</em> (normalizar depois da soma).
              Hoje todos os LLMs modernos usam <strong>Pre-Norm</strong> (<code>x + MHA(LN(x))</code>),
              o que deixa o caminho do gradiente totalmente limpo e dispensa truques extremos de
              Warmup. Em <strong>{arch === 'decoder' ? 'Decoders (GPT/Llama)' : 'Encoders (BERT)'}</strong>,
              a atenção {arch === 'decoder' ? 'usa máscara causal para gerar texto.' : 'enxerga os dois lados para classificar ou entender.'}
            </p>
          </>
        )}
        {stage === 2 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 3: Conexões Residuais (+ x) — o legado da ResNet (Lição 2.7)
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              A mesma ideia que permitiu empilhar 152 camadas em visão computacional permite empilhar
              96 blocos em LLMs. O bloco não precisa reescrever o vetor do zero: ele calcula apenas
              um ajuste fino <em>Δx</em> e soma na autoestrada <strong>x + sublayer(x)</strong>.
            </p>
          </>
        )}
        {stage === 3 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 4: Feed-Forward (FFN) — a MLP da Lição 1.3 volta em cena
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Enquanto a atenção <strong>mistura informação entre tokens diferentes</strong>, a FFN
              processa <strong>cada token individualmente</strong> expandindo a dimensão (ex.:{' '}
              <em>d → 4d → d</em> ou <em>SwiGLU</em>) para guardar fatos e raciocínio não-linear.
              Cerca de <strong>2/3 dos parâmetros</strong> de um Transformer moram aqui dentro!
            </p>
          </>
        )}
        {stage === 4 && (
          <>
            <h4 className="text-sm font-bold text-[#1A1918]">
              Etapa 5: De onde saem os "8 bilhões" de parâmetros do Llama 3 8B?
            </h4>
            <p className="text-xs leading-relaxed text-[#625E57]">
              Com <strong>d = 4096</strong>, expansão SwiGLU <strong>r = 2.6</strong> e{' '}
              <strong>32 blocos</strong> empilhados, a conta real fecha quase exata:
            </p>
            <div className="border-l-2 border-[#E6E2DA] py-1 pl-4">
              <MathLine
                text={`MHA = 4·d² = ${mhaM}M | SwiGLU FFN = 3·r·d² = ${ffnM}M | 1 bloco ≈ ${totalBlockM}M | 32 blocos ≈ ${total32B}B (+ ~1.5B emb/head ≈ 8B)`}
                compact
              />
            </div>
          </>
        )}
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
