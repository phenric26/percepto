import { useEffect, useRef } from 'react';
import { DatasetPoint, DeepMLPTrainer } from '../../engine/deepTrainer';

interface DecisionMapCanvasProps {
  trainer: DeepMLPTrainer;
  trainPoints: DatasetPoint[];
  testPoints: DatasetPoint[];
  version: number; // increments when weights/config change
  discretize: boolean;
  showTestData: boolean;
  hoveredNode: { layerIdx: number; nodeIdx: number } | null;
  onAddPoint: (x1: number, x2: number) => void;
  size?: number;
}

const HEATMAP_RES = 60;

/** Maps value in [-1, 1] to Daylight Lab palette: #B84A27 (class 0) -> #FBF9F5 -> #1D4ED8 (class 1) */
function valueToRGB(val: number, discretize: boolean): [number, number, number] {
  const v = discretize ? (val >= 0 ? 0.65 : -0.65) : Math.max(-1, Math.min(1, val));
  if (v >= 0) {
    // Interpolate #FBF9F5 (251,249,245) -> softened #1D4ED8 tint
    const t = v * 0.58;
    return [
      Math.round(251 - t * (251 - 29)),
      Math.round(249 - t * (249 - 78)),
      Math.round(245 - t * (245 - 216)),
    ];
  }
  // Interpolate #FBF9F5 -> softened #B84A27 tint
  const t = -v * 0.52;
  return [
    Math.round(251 - t * (251 - 184)),
    Math.round(249 - t * (249 - 74)),
    Math.round(245 - t * (245 - 39)),
  ];
}

export function DecisionMapCanvas({
  trainer,
  trainPoints,
  testPoints,
  version,
  discretize,
  showTestData,
  hoveredNode,
  onAddPoint,
  size = 288,
}: DecisionMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(HEATMAP_RES, HEATMAP_RES);
    const data = img.data;

    for (let row = 0; row < HEATMAP_RES; row++) {
      // y goes from +1 (top) to -1 (bottom)
      const x2 = 1 - ((row + 0.5) / HEATMAP_RES) * 2;
      for (let col = 0; col < HEATMAP_RES; col++) {
        const x1 = ((col + 0.5) / HEATMAP_RES) * 2 - 1;
        const val = hoveredNode
          ? trainer.predictNode(hoveredNode.layerIdx, hoveredNode.nodeIdx, x1, x2)
          : trainer.predict(x1, x2) * 2 - 1;
        const [r, g, b] = valueToRGB(val, discretize);
        const idx = (row * HEATMAP_RES + col) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [trainer, version, discretize, hoveredNode]);

  const toSvgX = (x: number) => ((x + 1) / 2) * size;
  const toSvgY = (y: number) => ((1 - y) / 2) * size;

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x1 = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const x2 = 1 - ((e.clientY - rect.top) / rect.height) * 2;
    onAddPoint(Math.max(-0.95, Math.min(0.95, x1)), Math.max(-0.95, Math.min(0.95, x2)));
  };

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-[#E6E2DA] bg-[#FBF9F5]"
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        width={HEATMAP_RES}
        height={HEATMAP_RES}
        className="block h-full w-full"
        style={{ imageRendering: discretize ? 'pixelated' : 'auto' }}
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        onClick={handleClick}
        className="absolute inset-0 cursor-crosshair"
        aria-label="Mapa de decisão 2D interativo"
      >
        {/* Subtle center axes */}
        <line
          x1={0}
          y1={size / 2}
          x2={size}
          y2={size / 2}
          stroke="rgba(0,0,0,0.12)"
          strokeDasharray="3 3"
        />
        <line
          x1={size / 2}
          y1={0}
          x2={size / 2}
          y2={size}
          stroke="rgba(0,0,0,0.12)"
          strokeDasharray="3 3"
        />

        {/* Training points: filled with crisp white ring */}
        {trainPoints.map((pt, i) => (
          <circle
            key={`tr-${i}`}
            cx={toSvgX(pt.x1)}
            cy={toSvgY(pt.x2)}
            r={4.2}
            fill={pt.label === 1 ? '#1D4ED8' : '#B84A27'}
            stroke="#FBF9F5"
            strokeWidth={1.3}
          />
        ))}

        {/* Test points: dark outline ring for clear Train vs Test contrast */}
        {showTestData &&
          testPoints.map((pt, i) => (
            <circle
              key={`te-${i}`}
              cx={toSvgX(pt.x1)}
              cy={toSvgY(pt.x2)}
              r={4.6}
              fill={pt.label === 1 ? '#1D4ED8' : '#B84A27'}
              stroke="#1A1918"
              strokeWidth={1.6}
            />
          ))}
      </svg>

      {hoveredNode && (
        <div className="pointer-events-none absolute top-2 left-2 rounded bg-[#1A1918]/85 px-2 py-0.5 font-mono text-[10px] font-medium text-[#FBF9F5]">
          Inspecionando neurônio C{hoveredNode.layerIdx}·N{hoveredNode.nodeIdx + 1}
        </div>
      )}
    </div>
  );
}
