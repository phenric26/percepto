import { useState } from 'react';
import { Layers } from 'lucide-react';
import { WORD_EMBEDDINGS_4D } from '../../engine/seq';

const SAMPLE = WORD_EMBEDDINGS_4D.slice(0, 6); // rei, rainha, príncipe, princesa, homem, mulher
const DIMS = ['realeza', 'gênero', 'animal', 'objeto'];

interface Embedding3DAnatomyProps {
  caption?: string;
}

export function Embedding3DAnatomy({ caption }: Embedding3DAnatomyProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const selected = SAMPLE[selectedIdx];

  return (
    <figure className="my-6 space-y-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1918]">
          <Layers className="h-3.5 w-3.5 text-[#1D4ED8]" />
          <span>Consulta 3D: one-hot × Matriz E [6 × 4]</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {SAMPLE.map((item, idx) => (
            <button
              key={item.word}
              onClick={() => setSelectedIdx(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedIdx === idx
                  ? 'bg-[#1A1918] text-[#FBF9F5]'
                  : 'border border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57] hover:bg-[#EBE5DB]'
              }`}
            >
              {item.word}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto py-3">
        <svg viewBox="0 0 600 222" className="mx-auto w-full max-w-[600px]">
          <text x="68" y="20" textAnchor="middle" className="fill-[#B84A27] font-mono text-[9.5px] font-semibold">
            one-hot (ID {selectedIdx})
          </text>
          <text x="270" y="20" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">
            Tabela de Embeddings E [V=6, C=4]
          </text>
          <text x="510" y="20" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9.5px] font-semibold">
            Vetor denso extraído
          </text>

          {/* One-hot vector column */}
          {SAMPLE.map((item, r) => {
            const y = 44 + r * 26;
            const active = r === selectedIdx;
            return (
              <g key={`oh-${item.word}`}>
                <text x="48" y={y + 16} textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">
                  {item.word}
                </text>
                <rect
                  x="56"
                  y={y}
                  width="26"
                  height="22"
                  rx="3"
                  fill={active ? '#B84A27' : '#FBF9F5'}
                  stroke={active ? '#B84A27' : '#C9C3B8'}
                  strokeWidth="1.2"
                  style={{ transition: 'all 300ms ease' }}
                />
                <text
                  x="69"
                  y={y + 15}
                  textAnchor="middle"
                  className="font-mono text-[10px] font-bold"
                  fill={active ? '#FBF9F5' : '#625E57'}
                >
                  {active ? '1' : '0'}
                </text>
              </g>
            );
          })}

          <text x="108" y="128" textAnchor="middle" className="fill-[#1A1918] font-mono text-lg font-bold">
            ×
          </text>

          {/* 3D Isometric Depth Frame behind Matrix E */}
          <polygon points="146,44 378,44 392,32 160,32" fill="#E6E2DA" stroke="#C9C3B8" />
          <polygon points="378,44 392,32 392,186 378,198" fill="#E6E2DA" stroke="#C9C3B8" />

          {/* Matrix E rows */}
          {DIMS.map((d, c) => (
            <text
              key={d}
              x={175 + c * 58}
              y="39"
              textAnchor="middle"
              className="fill-[#625E57] font-mono text-[8.5px] font-semibold"
            >
              {d}
            </text>
          ))}

          {SAMPLE.map((item, r) => {
            const y = 44 + r * 26;
            const active = r === selectedIdx;
            return (
              <g
                key={`row-${item.word}`}
                style={{
                  transform: active ? 'translateX(6px)' : 'translateX(0px)',
                  transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {item.vec.map((v, c) => {
                  const x = 146 + c * 58;
                  return (
                    <g key={c}>
                      <rect
                        x={x}
                        y={y}
                        width="56"
                        height="22"
                        rx="2"
                        fill={active ? 'rgba(29, 78, 216,0.16)' : '#FBF9F5'}
                        stroke={active ? '#1D4ED8' : '#E6E2DA'}
                        strokeWidth={active ? 1.5 : 0.9}
                      />
                      <text
                        x={x + 28}
                        y={y + 15}
                        textAnchor="middle"
                        className="font-mono text-[9.5px] tabular-nums"
                        fontWeight={active ? 700 : 400}
                        fill={active ? '#1D4ED8' : '#625E57'}
                      >
                        {v.toFixed(2)}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Animated connecting ray to extracted dense vector */}
          <line
            x1="386"
            y1={55 + selectedIdx * 26}
            x2="442"
            y2="112"
            stroke="#2F6F4E"
            strokeWidth="2"
            strokeDasharray="4 2"
            style={{ transition: 'all 420ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />

          {/* Extracted dense vector card (3D extruded) */}
          <polygon points="444,68 576,68 588,56 456,56" fill="rgba(47, 111, 78,0.22)" stroke="#2F6F4E" />
          <polygon points="576,68 588,56 588,162 576,174" fill="rgba(47, 111, 78,0.32)" stroke="#2F6F4E" />
          <rect x="444" y="68" width="132" height="106" rx="4" fill="#FBF9F5" stroke="#2F6F4E" strokeWidth="1.8" />
          <text x="510" y="88" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10.5px] font-bold">
            "{selected.word}"
          </text>
          {selected.vec.map((v, c) => (
            <g key={`out-${c}`}>
              <text x="456" y={108 + c * 16} className="fill-[#625E57] font-mono text-[9px]">
                {DIMS[c]}:
              </text>
              <text
                x="564"
                y={108 + c * 16}
                textAnchor="end"
                className="fill-[#1A1918] font-mono text-[9.5px] font-bold tabular-nums"
              >
                {v.toFixed(2)}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {caption && (
        <figcaption className="mt-3 border-t border-[#E6E2DA] pt-2.5 text-center text-xs leading-relaxed text-[#625E57]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
