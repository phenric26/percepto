import { useState } from 'react';
import { Layers } from 'lucide-react';
import { getWorkedQKV, QKV_WORKED_TOKENS, QKV_WORKED_X } from '../../engine/transformer';
import { MathLine } from './MathEquation';

type Role = 'Q' | 'K' | 'V';

const ROLE_INFO: Record<
  Role,
  {
    name: string;
    question: string;
    color: string;
    bg: string;
    matrixName: string;
    formula: string;
    analogy: string;
  }
> = {
  Q: {
    name: 'Query (Consulta)',
    question: 'O que eu estou procurando?',
    color: '#1D4ED8',
    bg: 'rgba(29, 78, 216,0.12)',
    matrixName: 'W_q [2×2]',
    formula: 'q = x · W_q',
    analogy: 'É o texto que você digita na barra de busca de uma biblioteca.',
  },
  K: {
    name: 'Key (Chave)',
    question: 'O que eu contenho?',
    color: '#B84A27',
    bg: 'rgba(184, 74, 39,0.12)',
    matrixName: 'W_k [2×2]',
    formula: 'k = x · W_k',
    analogy: 'É a etiqueta na lombada de cada livro que responde se combina com a busca.',
  },
  V: {
    name: 'Value (Valor)',
    question: 'O que eu ofereço de conteúdo?',
    color: '#2F6F4E',
    bg: 'rgba(47, 111, 78,0.12)',
    matrixName: 'W_v [2×2]',
    formula: 'v = x · W_v',
    analogy: 'É o conteúdo real dentro do livro escolhido que será misturado na resposta final.',
  },
};

interface QKV3DAnatomyProps {
  caption?: string;
}

export function QKV3DAnatomy({ caption }: QKV3DAnatomyProps) {
  const [tokenIdx, setTokenIdx] = useState(1); // default: "gato"
  const [activeRole, setActiveRole] = useState<Role>('Q');
  const { Q, K, V } = getWorkedQKV();

  const token = QKV_WORKED_TOKENS[tokenIdx];
  const xVec = QKV_WORKED_X[tokenIdx];
  const outputs: Record<Role, number[]> = {
    Q: Q[tokenIdx],
    K: K[tokenIdx],
    V: V[tokenIdx],
  };

  const roles: Role[] = ['Q', 'K', 'V'];
  const yCenters: Record<Role, number> = { Q: 64, K: 126, V: 188 };
  const roleInfo = ROLE_INFO[activeRole];

  return (
    <figure className="my-6 space-y-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1918]">
          <Layers className="h-3.5 w-3.5 text-[#1D4ED8]" />
          <span>Projeção 3D: um único token gera Q, K e V</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {QKV_WORKED_TOKENS.map((tok, idx) => (
            <button
              key={tok}
              onClick={() => setTokenIdx(idx)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                tokenIdx === idx
                  ? 'bg-[#1A1918] text-[#FBF9F5]'
                  : 'border border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57] hover:bg-[#EBE5DB]'
              }`}
            >
              "{tok}"
            </button>
          ))}
        </div>
      </div>

      {/* Role selector pills */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {roles.map((r) => {
          const info = ROLE_INFO[r];
          const isActive = activeRole === r;
          return (
            <button
              key={r}
              onClick={() => setActiveRole(r)}
              className="rounded-md px-3 py-1.5 text-xs font-semibold transition-all"
              style={{
                backgroundColor: isActive ? info.color : '#FBF9F5',
                color: isActive ? '#FBF9F5' : '#625E57',
                border: `1px solid ${isActive ? info.color : '#E6E2DA'}`,
              }}
            >
              {r} · {info.name.split(' ')[0]}
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto py-3">
        <svg viewBox="0 0 620 242" className="mx-auto w-full max-w-[620px]">
          <text x="80" y="22" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">
            Embedding x [1×2]
          </text>
          <text x="278" y="22" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">
            3 placas de peso aprendidas
          </text>
          <text x="498" y="22" textAnchor="middle" className="fill-[#1A1918] font-mono text-[9.5px] font-semibold">
            3 papéis diferentes [1×2]
          </text>

          {/* 3D Input Token Prism */}
          <polygon points="32,102 126,102 140,88 46,88" fill="#E6E2DA" stroke="#1A1918" strokeWidth="1.2" />
          <polygon points="126,102 140,88 140,144 126,158" fill="#E6E2DA" stroke="#1A1918" strokeWidth="1.2" />
          <rect x="32" y="102" width="94" height="56" rx="3" fill="#FBF9F5" stroke="#1A1918" strokeWidth="1.8" />
          <text x="79" y="124" textAnchor="middle" className="fill-[#1A1918] font-mono text-[11px] font-bold">
            "{token}"
          </text>
          <text x="79" y="144" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10.5px] font-semibold tabular-nums">
            [{xVec[0]}, {xVec[1]}]
          </text>

          {/* Projection branches */}
          {roles.map((r) => {
            const info = ROLE_INFO[r];
            const yc = yCenters[r];
            const isActive = activeRole === r;
            const outVec = outputs[r];
            return (
              <g
                key={r}
                onClick={() => setActiveRole(r)}
                style={{ cursor: 'pointer', opacity: isActive ? 1 : 0.45, transition: 'opacity 250ms ease' }}
              >
                {/* Ray x -> W */}
                <path
                  d={`M 140 124 C 174 124, 180 ${yc}, 214 ${yc}`}
                  fill="none"
                  stroke={info.color}
                  strokeWidth={isActive ? 2.5 : 1.3}
                />

                {/* 3D Isometric Weight Plate W_q / W_k / W_v */}
                <g
                  style={{
                    transform: isActive ? 'translateX(4px)' : 'translateX(0px)',
                    transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <polygon
                    points={`216,${yc - 20} 322,${yc - 20} 336,${yc - 32} 230,${yc - 32}`}
                    fill={info.bg}
                    stroke={info.color}
                    strokeWidth="1.2"
                  />
                  <polygon
                    points={`322,${yc - 20} 336,${yc - 32} 336,${yc + 8} 322,${yc + 20}`}
                    fill={info.bg}
                    stroke={info.color}
                    strokeWidth="1.2"
                  />
                  <rect
                    x="216"
                    y={yc - 20}
                    width="106"
                    height="40"
                    rx="3"
                    fill="#FBF9F5"
                    stroke={info.color}
                    strokeWidth={isActive ? 2.2 : 1.3}
                  />
                  <text
                    x="269"
                    y={yc - 2}
                    textAnchor="middle"
                    fill={info.color}
                    className="font-mono text-[10.5px] font-bold"
                  >
                    W_{r.toLowerCase()}
                  </text>
                  <text x="269" y={yc + 12} textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px]">
                    [2 × 2]
                  </text>
                </g>

                {/* Ray W -> output */}
                <line
                  x1="340"
                  y1={yc}
                  x2="404"
                  y2={yc}
                  stroke={info.color}
                  strokeWidth={isActive ? 2.4 : 1.2}
                  strokeDasharray={isActive ? undefined : '3 2'}
                />

                {/* 3D Output Vector card */}
                <polygon
                  points={`406,${yc - 20} 580,${yc - 20} 592,${yc - 30} 418,${yc - 30}`}
                  fill={info.bg}
                  stroke={info.color}
                  strokeWidth="1"
                />
                <rect
                  x="406"
                  y={yc - 20}
                  width="174"
                  height="40"
                  rx="4"
                  fill="#FBF9F5"
                  stroke={info.color}
                  strokeWidth={isActive ? 2.2 : 1.2}
                />
                <text
                  x="420"
                  y={yc - 2}
                  fill={info.color}
                  className="font-mono text-[10.5px] font-bold"
                >
                  {r}("{token}") = [{outVec[0]}, {outVec[1]}]
                </text>
                <text x="420" y={yc + 12} className="fill-[#625E57] font-mono text-[8.5px]">
                  {info.question}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected role readout */}
      <div
        className="mt-3 rounded-md border px-4 py-3 text-xs leading-relaxed text-[#625E57]"
        style={{ borderColor: roleInfo.color, backgroundColor: roleInfo.bg }}
      >
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-[#1A1918]">
            {roleInfo.name} — "{roleInfo.question}"
          </span>
          <span className="font-mono text-[11px] font-semibold" style={{ color: roleInfo.color }}>
            {roleInfo.matrixName}
          </span>
        </div>
        <p className="mb-1.5">{roleInfo.analogy}</p>
        <MathLine
          text={`${roleInfo.formula} | "${token}": [${xVec[0]}, ${xVec[1]}] → [${outputs[activeRole][0]}, ${outputs[activeRole][1]}]`}
          compact
        />
      </div>

      {caption && (
        <figcaption className="mt-3 border-t border-[#E6E2DA] pt-2.5 text-center text-xs leading-relaxed text-[#625E57]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
