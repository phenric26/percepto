/**
 * Minimalist technical-notebook SVG illustrations for the editorial home page.
 * Strictly follows Warm Paper Editorial tokens:
 * - Ink: #1A1918, Muted: #625E57, Rule: #E6E2DA
 * - Single semantic highlight: Terracotta #B84A27 (or Cobalt #1D4ED8)
 * - No closed bounding cards, no 3D isometric chrome, no drop shadows.
 */

export function HeroAttentionSketch() {
  // Minimalist 4x4 causal attention matrix + weighted arcs in fine technical ink
  const weights = [
    [1.0, 0, 0, 0],
    [0.32, 0.68, 0, 0],
    [0.14, 0.56, 0.30, 0],
    [0.08, 0.22, 0.48, 0.22],
  ];
  const cell = 22;
  const startX = 112;
  const startY = 34;

  return (
    <svg
      viewBox="0 0 220 132"
      className="h-auto w-full max-w-[220px] select-none"
      aria-hidden="true"
    >
      {/* Left: subtle token nodes + attention arcs */}
      <g stroke="#1A1918" fill="none">
        <path d="M 22 44 C 54 44, 54 66, 86 66" strokeWidth="1" opacity="0.28" />
        <path d="M 22 66 C 54 66, 54 88, 86 88" strokeWidth="1.4" stroke="#B84A27" opacity="0.85" />
        <path d="M 22 88 C 54 88, 54 110, 86 110" strokeWidth="1" opacity="0.45" />
        <path d="M 22 44 C 58 44, 58 88, 86 88" strokeWidth="0.9" strokeDasharray="2 2" opacity="0.3" />
      </g>

      {[44, 66, 88, 110].map((cy, idx) => (
        <g key={cy}>
          <circle
            cx={22}
            cy={cy}
            r="3.2"
            fill={idx === 1 ? '#B84A27' : '#FBF9F5'}
            stroke={idx === 1 ? '#B84A27' : '#1A1918'}
            strokeWidth="1.25"
          />
          <circle
            cx={86}
            cy={cy}
            r="3.2"
            fill={idx === 2 ? '#1A1918' : '#FBF9F5'}
            stroke="#1A1918"
            strokeWidth="1.25"
          />
        </g>
      ))}

      {/* Right: 4x4 causal attention grid */}
      {weights.map((row, r) =>
        row.map((w, c) => {
          const x = startX + c * cell;
          const y = startY + r * cell;
          const masked = c > r;
          const isHighlight = r === 2 && c === 1;
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={x}
                y={y}
                width={cell - 2}
                height={cell - 2}
                fill={
                  masked
                    ? 'none'
                    : isHighlight
                      ? '#B84A27'
                      : '#1A1918'
                }
                fillOpacity={masked ? 0 : isHighlight ? 0.85 : Math.max(0.08, w * 0.55)}
                stroke={masked ? '#E6E2DA' : isHighlight ? '#B84A27' : '#1A1918'}
                strokeWidth="0.85"
                strokeDasharray={masked ? '2 2' : undefined}
              />
            </g>
          );
        }),
      )}

      <text
        x="155"
        y="24"
        textAnchor="middle"
        className="fill-[#625E57] font-mono text-[8.5px]"
      >
        Q · Kᵀ / √d_k
      </text>
      <text
        x="54"
        y="24"
        textAnchor="middle"
        className="fill-[#625E57] font-mono text-[8.5px]"
      >
        x → h
      </text>
    </svg>
  );
}

export function ModuleGlyph({ moduleNumber }: { moduleNumber: number }) {
  switch (moduleNumber) {
    case 1:
      // Perceptron / MLP: linear boundary + 2-layer nodes
      return (
        <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0" aria-hidden="true">
          <line x1="8" y1="34" x2="36" y2="10" stroke="#B84A27" strokeWidth="1.25" strokeDasharray="3 2" />
          <line x1="12" y1="14" x2="32" y2="22" stroke="#1A1918" strokeWidth="1" opacity="0.4" />
          <line x1="12" y1="30" x2="32" y2="22" stroke="#1A1918" strokeWidth="1" opacity="0.4" />
          <circle cx="12" cy="14" r="3" fill="#FBF9F5" stroke="#1A1918" strokeWidth="1.25" />
          <circle cx="12" cy="30" r="3" fill="#FBF9F5" stroke="#1A1918" strokeWidth="1.25" />
          <circle cx="32" cy="22" r="3.5" fill="#1A1918" />
        </svg>
      );
    case 2:
      // CNN: 3x3 pixel grid + highlighted sliding 2x2 kernel window
      return (
        <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0" aria-hidden="true">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={8 + c * 9}
                y={8 + r * 9}
                width="9"
                height="9"
                fill="none"
                stroke="#E6E2DA"
                strokeWidth="1"
              />
            )),
          )}
          <rect
            x="8"
            y="8"
            width="18"
            height="18"
            fill="#B84A27"
            fillOpacity="0.14"
            stroke="#B84A27"
            strokeWidth="1.35"
          />
          <rect x="8" y="8" width="27" height="27" fill="none" stroke="#1A1918" strokeWidth="1.1" />
        </svg>
      );
    case 3:
      // Sequences & Embeddings: unit circle + two semantic vectors
      return (
        <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0" aria-hidden="true">
          <circle cx="22" cy="22" r="14" fill="none" stroke="#E6E2DA" strokeWidth="1.1" />
          <line x1="22" y1="22" x2="33" y2="14" stroke="#1A1918" strokeWidth="1.35" />
          <line x1="22" y1="22" x2="34" y2="25" stroke="#B84A27" strokeWidth="1.35" />
          <circle cx="33" cy="14" r="2" fill="#1A1918" />
          <circle cx="34" cy="25" r="2" fill="#B84A27" />
          <circle cx="22" cy="22" r="1.8" fill="#1A1918" />
        </svg>
      );
    case 4:
      // Attention & Transformers: weighted arcs across tokens
      return (
        <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0" aria-hidden="true">
          <path d="M 9 28 Q 22 9 35 28" fill="none" stroke="#B84A27" strokeWidth="1.4" />
          <path d="M 9 28 Q 15.5 18 22 28" fill="none" stroke="#1A1918" strokeWidth="1" opacity="0.45" />
          <path d="M 22 28 Q 28.5 18 35 28" fill="none" stroke="#1A1918" strokeWidth="1" opacity="0.45" />
          {[9, 22, 35].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy="29"
              r="2.8"
              fill={i === 2 ? '#B84A27' : '#FBF9F5'}
              stroke={i === 2 ? '#B84A27' : '#1A1918'}
              strokeWidth="1.25"
            />
          ))}
        </svg>
      );
    default:
      // Module 5+: Stacked Transformer blocks + residual skip
      return (
        <svg viewBox="0 0 44 44" className="h-11 w-11 shrink-0" aria-hidden="true">
          <rect x="11" y="9" width="22" height="7" fill="none" stroke="#1A1918" strokeWidth="1.2" />
          <rect x="11" y="19" width="22" height="7" fill="#B84A27" fillOpacity="0.14" stroke="#B84A27" strokeWidth="1.25" />
          <rect x="11" y="29" width="22" height="7" fill="none" stroke="#1A1918" strokeWidth="1.2" />
          <path d="M 33 32.5 C 39 32.5, 39 12.5, 33 12.5" fill="none" stroke="#1A1918" strokeWidth="1.1" strokeDasharray="2 2" />
        </svg>
      );
  }
}
