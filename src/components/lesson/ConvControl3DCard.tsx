import { useEffect, useState } from 'react';
import { Play, Pause } from 'lucide-react';

interface ConvControl3DCardProps {
  mode: 'padding' | 'stride' | 'dilation';
}

const iso = (ox: number, oy: number, r: number, c: number, cw = 20, ch = 11, sk = 8.5) => ({
  x: ox + c * cw - r * sk,
  y: oy + r * ch,
});

function Padding3D() {
  const [padOn, setPadOn] = useState(true);
  const size = 5; // inner 3x3 image + 1-pixel border ring = 5x5
  const ox = 118;
  const oy = 62;

  return (
    <div className="mt-3 border-t border-[#E6E2DA] pt-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] font-semibold text-[#1D4ED8]">
          {padOn ? '3D · Com Padding (P = 1): 3×3 → 5×5 → saída 3×3' : '3D · Sem Padding (P = 0): 3×3 → saída 1×1'}
        </span>
        <button
          onClick={() => setPadOn((v) => !v)}
          className="rounded-md bg-[#1D4ED8] px-2.5 py-1 text-[11px] font-medium text-[#FBF9F5] hover:opacity-85"
        >
          {padOn ? 'Ver sem Padding (P = 0)' : 'Ver com Padding (P = 1)'}
        </button>
      </div>
      <svg viewBox="0 0 460 132" className="mx-auto w-full max-w-[460px]">
        {/* Left: Input + optional dashed 3D border ring */}
        <text x="128" y="18" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">
          Entrada 3×3 {padOn ? '+ moldura de zeros' : '(sem borda)'}
        </text>
        {Array.from({ length: size * size }).map((_, i) => {
          const r = Math.floor(i / size);
          const c = i % size;
          const isPad = r === 0 || r === size - 1 || c === 0 || c === size - 1;
          const p = iso(ox, oy - 16, r, c, 22, 12, 9);
          const poly = `${p.x},${p.y} ${p.x + 21},${p.y} ${p.x + 12},${p.y + 11} ${p.x - 9},${p.y + 11}`;
          return (
            <g
              key={`p-${i}`}
              style={{
                opacity: isPad && !padOn ? 0.12 : 1,
                transform: isPad && !padOn ? 'translateY(-6px)' : 'translateY(0px)',
                transition: 'all 420ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <polygon
                points={poly}
                fill={isPad ? '#FBF9F5' : 'rgba(29, 78, 216,0.22)'}
                stroke={isPad ? '#1D4ED8' : '#1D4ED8'}
                strokeDasharray={isPad ? '3 2' : undefined}
                strokeWidth={isPad ? 1 : 1.3}
              />
              {isPad && (
                <text
                  x={p.x + 6}
                  y={p.y + 8.2}
                  textAnchor="middle"
                  className="fill-[#1D4ED8] font-mono text-[7.5px] font-semibold"
                >
                  0
                </text>
              )}
            </g>
          );
        })}

        {/* Arrow */}
        <line x1="228" y1="74" x2="296" y2="74" stroke="#1A1918" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="262" y="64" textAnchor="middle" className="fill-[#625E57] font-mono text-[8.5px] font-semibold">
          Kernel 3×3
        </text>

        {/* Right: Output 3D slab (3x3 vs 1x1) */}
        <text x="372" y="18" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">
          Saída: {padOn ? '3×3 (preservada!)' : '1×1 (encolheu!)'}
        </text>
        {Array.from({ length: 9 }).map((_, i) => {
          const r = Math.floor(i / 3);
          const c = i % 3;
          const active = padOn || (r === 1 && c === 1);
          const p = iso(346, 56, r, c, 24, 13, 10);
          const poly = `${p.x},${p.y} ${p.x + 23},${p.y} ${p.x + 13},${p.y + 12} ${p.x - 10},${p.y + 12}`;
          return (
            <polygon
              key={`po-${i}`}
              points={poly}
              fill={active ? 'rgba(47, 111, 78,0.28)' : '#F3EFE8'}
              stroke={active ? '#2F6F4E' : '#E6E2DA'}
              strokeWidth={active ? 1.4 : 0.8}
              style={{
                opacity: active ? 1 : 0.25,
                transition: 'all 400ms ease',
              }}
            />
          );
        })}
      </svg>
    </div>
  );
}

function Stride3D() {
  const [stride, setStride] = useState<1 | 2>(2);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const positions =
    stride === 1
      ? [
          [0, 0],
          [0, 1],
          [0, 2],
        ]
      : [
          [0, 0],
          [0, 2],
        ];

  useEffect(() => {
    setStep(0);
  }, [stride]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setStep((s) => (s + 1) % positions.length);
    }, 850);
    return () => window.clearInterval(t);
  }, [playing, positions.length]);

  const [fr, fc] = positions[step % positions.length];
  const ox = 104;
  const oy = 56;
  const fTop = iso(ox, oy - 24, fr, fc, 21, 11, 8.5);

  return (
    <div className="mt-3 border-t border-[#E6E2DA] pt-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] font-semibold text-[#2F6F4E]">
          {stride === 2 ? '3D · Stride S = 2: salta 2 pixels (saída 2×2)' : '3D · Stride S = 1: anda 1 pixel (saída 3×3)'}
        </span>
        <div className="flex gap-1.5">
          <button
            onClick={() => setStride((s) => (s === 2 ? 1 : 2))}
            className="rounded-md border border-[#E6E2DA] bg-[#F3EFE8] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1A1918]"
          >
            S = {stride} → {stride === 2 ? 1 : 2}
          </button>
          <button
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-md bg-[#2F6F4E] px-2.5 py-1 text-[11px] font-medium text-[#FBF9F5]"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
            {playing ? 'Pausar' : 'Animar pulo'}
          </button>
        </div>
      </div>

      <svg viewBox="0 0 460 132" className="mx-auto w-full max-w-[460px]">
        <text x="128" y="18" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">
          Laje 5×5 + filtro 3×3 pulando de {stride} em {stride}
        </text>
        {/* 5x5 slab */}
        {Array.from({ length: 25 }).map((_, i) => {
          const r = Math.floor(i / 5);
          const c = i % 5;
          const hit = r >= fr && r < fr + 3 && c >= fc && c < fc + 3;
          const p = iso(ox, oy, r, c, 21, 11, 8.5);
          const poly = `${p.x},${p.y} ${p.x + 20},${p.y} ${p.x + 11.5},${p.y + 10} ${p.x - 8.5},${p.y + 10}`;
          return (
            <polygon
              key={`s-${i}`}
              points={poly}
              fill={hit ? 'rgba(47, 111, 78,0.25)' : '#F3EFE8'}
              stroke={hit ? '#2F6F4E' : '#C9C3B8'}
              strokeWidth={hit ? 1.3 : 0.8}
              style={{ transition: 'all 320ms ease' }}
            />
          );
        })}

        {/* Floating sliding 3x3 frame */}
        <g
          style={{
            transform: `translate(${fTop.x}px, ${fTop.y}px)`,
            transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {Array.from({ length: 9 }).map((_, i) => {
            const kr = Math.floor(i / 3);
            const kc = i % 3;
            const p = iso(0, 0, kr, kc, 21, 11, 8.5);
            const poly = `${p.x},${p.y} ${p.x + 20},${p.y} ${p.x + 11.5},${p.y + 10} ${p.x - 8.5},${p.y + 10}`;
            return (
              <polygon
                key={`sk-${i}`}
                points={poly}
                fill="rgba(47, 111, 78,0.72)"
                stroke="#1A1918"
                strokeWidth="0.9"
              />
            );
          })}
        </g>

        <line x1="232" y1="74" x2="296" y2="74" stroke="#1A1918" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="264" y="64" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[8.5px] font-semibold">
          pulo = {stride} px
        </text>

        {/* Output slab: 3x3 (S=1) vs 2x2 (S=2) */}
        <text x="372" y="18" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">
          Saída: {stride === 1 ? '3×3 (9 células)' : '2×2 (4 células!)'}
        </text>
        {Array.from({ length: 9 }).map((_, i) => {
          const r = Math.floor(i / 3);
          const c = i % 3;
          const visible = stride === 1 || (r < 2 && c < 2);
          const active = r === 0 && c === step % (stride === 1 ? 3 : 2);
          const p = iso(346, 56, r, c, 24, 13, 10);
          const poly = `${p.x},${p.y} ${p.x + 23},${p.y} ${p.x + 13},${p.y + 12} ${p.x - 10},${p.y + 12}`;
          return (
            <polygon
              key={`so-${i}`}
              points={poly}
              fill={active ? '#2F6F4E' : visible ? 'rgba(47, 111, 78,0.2)' : '#F3EFE8'}
              stroke={active ? '#1A1918' : visible ? '#2F6F4E' : '#E6E2DA'}
              strokeWidth={active ? 1.8 : 0.9}
              style={{ opacity: visible ? 1 : 0.14, transition: 'all 350ms ease' }}
            />
          );
        })}
      </svg>
    </div>
  );
}

function Dilation3D() {
  const [dil, setDil] = useState<1 | 2>(2);
  const ox = 118;
  const oy = 52;
  const kEff = dil === 1 ? 3 : 5;

  return (
    <div className="mt-3 border-t border-[#E6E2DA] pt-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] font-semibold text-[#B84A27]">
          {dil === 2
            ? '3D · Dilation D = 2: 9 pesos cobrem área 5×5!'
            : '3D · Dilation D = 1: 9 pesos juntos cobrem 3×3'}
        </span>
        <button
          onClick={() => setDil((d) => (d === 2 ? 1 : 2))}
          className="rounded-md bg-[#B84A27] px-2.5 py-1 text-[11px] font-medium text-[#FBF9F5] hover:bg-[#B81D2D]"
        >
          {dil === 2 ? 'Juntar pesos (D = 1)' : 'Espaçar pesos (D = 2)'}
        </button>
      </div>

      <svg viewBox="0 0 460 132" className="mx-auto w-full max-w-[460px]">
        <text x="148" y="18" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px] font-semibold">
          Laje 5×5 · mesmos 9 pesos flutuando acima
        </text>
        {Array.from({ length: 25 }).map((_, i) => {
          const r = Math.floor(i / 5);
          const c = i % 5;
          const hit = r < kEff && c < kEff && r % dil === 0 && c % dil === 0;
          const p = iso(ox, oy + 6, r, c, 22, 12, 9);
          const poly = `${p.x},${p.y} ${p.x + 21},${p.y} ${p.x + 12},${p.y + 11} ${p.x - 9},${p.y + 11}`;
          return (
            <polygon
              key={`d-${i}`}
              points={poly}
              fill={hit ? 'rgba(184, 74, 39,0.28)' : '#F3EFE8'}
              stroke={hit ? '#B84A27' : '#C9C3B8'}
              strokeWidth={hit ? 1.4 : 0.8}
              style={{ transition: 'all 350ms ease' }}
            />
          );
        })}

        {/* 9 floating weight cubes smoothly separating! */}
        {Array.from({ length: 9 }).map((_, i) => {
          const kr = Math.floor(i / 3);
          const kc = i % 3;
          const bot = iso(ox, oy + 6, kr * dil, kc * dil, 22, 12, 9);
          const top = { x: bot.x, y: bot.y - 28 };
          const poly = `${top.x},${top.y} ${top.x + 21},${top.y} ${top.x + 12},${top.y + 11} ${top.x - 9},${top.y + 11}`;
          return (
            <g key={`dk-${i}`} style={{ transition: 'all 480ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <line
                x1={top.x + 6}
                y1={top.y + 6}
                x2={bot.x + 6}
                y2={bot.y + 6}
                stroke={dil === 2 ? '#B84A27' : '#1D4ED8'}
                strokeWidth="0.9"
                strokeDasharray="2 2"
                opacity="0.65"
              />
              <polygon
                points={poly}
                fill={dil === 2 ? 'rgba(184, 74, 39,0.88)' : 'rgba(29, 78, 216,0.88)'}
                stroke="#1A1918"
                strokeWidth="0.9"
              />
            </g>
          );
        })}

        {/* Comparison callout box on the right */}
        <rect x="276" y="34" width="166" height="78" rx="6" fill="#F3EFE8" stroke="#E6E2DA" />
        <text x="359" y="56" textAnchor="middle" className="fill-[#1A1918] font-mono text-[10px] font-bold">
          Alcance efetivo (k')
        </text>
        <text
          x="359"
          y="80"
          textAnchor="middle"
          className="font-mono text-[17px] font-bold"
          fill={dil === 2 ? '#B84A27' : '#1D4ED8'}
        >
          {kEff} × {kEff}
        </text>
        <text x="359" y="99" textAnchor="middle" className="fill-[#625E57] font-mono text-[9px]">
          ainda só 9 pesos treináveis!
        </text>
      </svg>
    </div>
  );
}

export function ConvControl3DCard({ mode }: ConvControl3DCardProps) {
  if (mode === 'padding') return <Padding3D />;
  if (mode === 'stride') return <Stride3D />;
  return <Dilation3D />;
}
