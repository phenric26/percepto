import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export type EncoderDecoder3DMode = 'encoder-only' | 'decoder-only' | 'encoder-decoder';

interface EncoderDecoder3DCardProps {
  mode: EncoderDecoder3DMode;
}

/** Draws a clean 3D isometric slab (top, left, right faces) */
function IsoBlock({
  x,
  y,
  w = 78,
  h = 26,
  d = 12,
  fillTop,
  fillLeft,
  fillRight,
  stroke,
  label,
  sub,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  d?: number;
  fillTop: string;
  fillLeft: string;
  fillRight: string;
  stroke: string;
  label: string;
  sub?: string;
}) {
  const top = `${x},${y} ${x + d},${y - d * 0.65} ${x + w + d},${y - d * 0.65} ${x + w},${y}`;
  const front = `${x},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}`;
  const right = `${x + w},${y} ${x + w + d},${y - d * 0.65} ${x + w + d},${y + h - d * 0.65} ${x + w},${y + h}`;

  return (
    <g>
      <polygon points={top} fill={fillTop} stroke={stroke} strokeWidth={1} />
      <polygon points={right} fill={fillRight} stroke={stroke} strokeWidth={1} />
      <polygon points={front} fill={fillLeft} stroke={stroke} strokeWidth={1} />
      <text
        x={x + w / 2}
        y={y + h / 2 + (sub ? -1 : 4)}
        textAnchor="middle"
        fill="#1A1918"
        className="font-mono text-[11px] font-medium"
      >
        {label}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 10}
          textAnchor="middle"
          fill="#625E57"
          className="font-mono text-[9px]"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

export function EncoderDecoder3DCard({ mode }: EncoderDecoder3DCardProps) {
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 3), 1300);
    return () => window.clearInterval(id);
  }, [playing]);

  const title =
    mode === 'encoder-only'
      ? 'Visão 3D · Encoder-only (Atenção Bidirecional)'
      : mode === 'decoder-only'
        ? 'Visão 3D · Decoder-only (Máscara Causal -∞)'
        : 'Visão 3D · Encoder-Decoder (Cross-Attention Q → K, V)';

  const tokensEnc = ['"O"', '"banco"', '"praça"'];
  const tokensDec = ['"O"', '"gato"', '"dorme"'];
  const tokensTgt = ['"The"', '"cat"', '"sleeps"'];

  return (
    <div className="max-w-2xl space-y-2 border-l-2 border-[#E6E2DA] py-1 pl-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium text-[#1A1918]">{title}</span>
        <button
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#625E57] hover:text-[#1A1918]"
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {playing ? 'Pausar' : 'Animar'}
        </button>
      </div>

      {mode === 'encoder-only' && (
        <svg viewBox="0 0 540 165" className="w-full">
          {/* Bidirectional arcs from active token `tick` to all tokens */}
          {tokensEnc.map((_, j) => {
            if (j === tick) return null;
            const x1 = 92 + tick * 155;
            const x2 = 92 + j * 155;
            const apex = 18 + Math.abs(j - tick) * 6;
            return (
              <path
                key={`enc-arc-${j}`}
                d={`M ${x1} 82 Q ${(x1 + x2) / 2} ${apex} ${x2} 82`}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth={2}
                opacity={0.85}
                style={{ transition: 'all 300ms ease' }}
              />
            );
          })}

          {tokensEnc.map((tok, i) => {
            const active = i === tick;
            return (
              <IsoBlock
                key={tok}
                x={52 + i * 155}
                y={88}
                w={82}
                h={34}
                d={14}
                fillTop={active ? '#DBEAFE' : '#F3EFE8'}
                fillLeft={active ? '#EFF6FF' : '#FBF9F5'}
                fillRight={active ? '#BFDBFE' : '#E6E2DA'}
                stroke={active ? '#1D4ED8' : '#625E57'}
                label={tok}
                sub={active ? 'Query ativa' : 'visível'}
              />
            );
          })}

          <text x={52} y={152} fill="#625E57" className="font-mono text-[10px]">
            Query ativa: {tokensEnc[tick]} consulta passado e futuro ao mesmo tempo (sem máscara)
          </text>
        </svg>
      )}

      {mode === 'decoder-only' && (
        <svg viewBox="0 0 540 165" className="w-full">
          {tokensDec.map((_, j) => {
            if (j === tick) return null;
            const x1 = 92 + tick * 155;
            const x2 = 92 + j * 155;
            const isFuture = j > tick;
            const apex = 18 + Math.abs(j - tick) * 6;
            return (
              <g key={`dec-arc-${j}`}>
                <path
                  d={`M ${x1} 82 Q ${(x1 + x2) / 2} ${apex} ${x2} 82`}
                  fill="none"
                  stroke={isFuture ? '#B84A27' : '#1D4ED8'}
                  strokeWidth={isFuture ? 1.5 : 2.2}
                  strokeDasharray={isFuture ? '4 3' : undefined}
                  opacity={isFuture ? 0.65 : 0.9}
                  style={{ transition: 'all 300ms ease' }}
                />
                {isFuture && (
                  <text
                    x={(x1 + x2) / 2}
                    y={apex + 14}
                    textAnchor="middle"
                    fill="#B84A27"
                    className="font-mono text-[10px] font-medium"
                  >
                    -∞ bloqueado
                  </text>
                )}
              </g>
            );
          })}

          {tokensDec.map((tok, i) => {
            const active = i === tick;
            const isFuture = i > tick;
            return (
              <IsoBlock
                key={tok}
                x={52 + i * 155}
                y={88}
                w={82}
                h={34}
                d={14}
                fillTop={active ? '#DBEAFE' : isFuture ? '#FDECE6' : '#F3EFE8'}
                fillLeft={active ? '#EFF6FF' : isFuture ? '#FBF9F5' : '#FBF9F5'}
                fillRight={active ? '#BFDBFE' : isFuture ? '#F5CFC2' : '#E6E2DA'}
                stroke={active ? '#1D4ED8' : isFuture ? '#B84A27' : '#625E57'}
                label={tok}
                sub={active ? 'gerando...' : isFuture ? 'futuro (-∞)' : 'passado'}
              />
            );
          })}

          <text x={52} y={152} fill="#625E57" className="font-mono text-[10px]">
            Passo {tick + 1}: {tokensDec[tick]} só enxerga à esquerda; tokens futuros recebem -∞
          </text>
        </svg>
      )}

      {mode === 'encoder-decoder' && (
        <svg viewBox="0 0 540 190" className="w-full">
          {/* Encoder 3D stack (left) */}
          <text x={34} y={20} fill="#1D4ED8" className="font-mono text-[10.5px] font-medium">
            ENCODER (bidirecional)
          </text>
          {tokensDec.map((tok, i) => (
            <IsoBlock
              key={`enc-${tok}`}
              x={34}
              y={34 + i * 44}
              w={118}
              h={30}
              d={12}
              fillTop="#DBEAFE"
              fillLeft="#EFF6FF"
              fillRight="#BFDBFE"
              stroke="#1D4ED8"
              label={tok}
              sub="K, V prontos"
            />
          ))}

          {/* Cross-Attention animated bridge */}
          {tokensDec.map((_, i) => (
            <line
              key={`bridge-${i}`}
              x1={166}
              y1={49 + i * 44}
              x2={336}
              y2={49 + tick * 44}
              stroke="#1D4ED8"
              strokeWidth={1.6}
              strokeDasharray="4 3"
              opacity={0.75}
              style={{ transition: 'all 300ms ease' }}
            />
          ))}
          <text x={252} y={20} textAnchor="middle" fill="#625E57" className="font-mono text-[10px]">
            Cross-Attention
          </text>
          <text x={252} y={33} textAnchor="middle" fill="#1D4ED8" className="font-mono text-[9.5px]">
            K, V (Enc) ← Q (Dec)
          </text>

          {/* Decoder 3D stack (right) */}
          <text x={344} y={20} fill="#1A1918" className="font-mono text-[10.5px] font-medium">
            DECODER (causal)
          </text>
          {tokensTgt.map((tok, i) => {
            const active = i === tick;
            const isFuture = i > tick;
            return (
              <IsoBlock
                key={`dec-${tok}`}
                x={344}
                y={34 + i * 44}
                w={124}
                h={30}
                d={12}
                fillTop={active ? '#DBEAFE' : isFuture ? '#FDECE6' : '#F3EFE8'}
                fillLeft={active ? '#EFF6FF' : '#FBF9F5'}
                fillRight={active ? '#BFDBFE' : isFuture ? '#F5CFC2' : '#E6E2DA'}
                stroke={active ? '#1D4ED8' : isFuture ? '#B84A27' : '#625E57'}
                label={tok}
                sub={active ? 'Q ativa' : isFuture ? 'aguardando' : 'já gerado'}
              />
            );
          })}

          <text x={34} y={180} fill="#625E57" className="font-mono text-[10px]">
            Decoder gera {tokensTgt[tick]} consultando toda a memória K, V do Encoder em paralelo
          </text>
        </svg>
      )}
    </div>
  );
}
