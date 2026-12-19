import { useEffect, useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import { DeepMLPTrainer } from '../../engine/deepTrainer';
import { FeatureKey, getFeatureDef } from '../../engine/features';

interface MiniNeuronCanvasProps {
  trainer: DeepMLPTrainer;
  layerIdx: number;
  nodeIdx: number;
  version: number;
  size: number;
}

const MINI_RES = 14;

function MiniNeuronCanvas({ trainer, layerIdx, nodeIdx, version, size }: MiniNeuronCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(MINI_RES, MINI_RES);
    const data = img.data;

    for (let row = 0; row < MINI_RES; row++) {
      const x2 = 1 - ((row + 0.5) / MINI_RES) * 2;
      for (let col = 0; col < MINI_RES; col++) {
        const x1 = ((col + 0.5) / MINI_RES) * 2 - 1;
        const val = trainer.predictNode(layerIdx, nodeIdx, x1, x2);
        const idx = (row * MINI_RES + col) * 4;
        if (val >= 0) {
          const t = Math.min(1, val) * 0.8;
          data[idx] = Math.round(251 - t * (251 - 29));
          data[idx + 1] = Math.round(249 - t * (249 - 78));
          data[idx + 2] = Math.round(245 - t * (245 - 216));
        } else {
          const t = Math.min(1, -val) * 0.72;
          data[idx] = Math.round(251 - t * (251 - 184));
          data[idx + 1] = Math.round(249 - t * (249 - 74));
          data[idx + 2] = Math.round(245 - t * (245 - 39));
        }
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, [trainer, layerIdx, nodeIdx, version]);

  return (
    <canvas
      ref={ref}
      width={MINI_RES}
      height={MINI_RES}
      style={{ width: size, height: size }}
      className="block rounded-sm"
    />
  );
}

interface NetworkGraphViewProps {
  trainer: DeepMLPTrainer;
  features: FeatureKey[];
  hiddenLayers: number[];
  version: number;
  hoveredNode: { layerIdx: number; nodeIdx: number } | null;
  onHoverNode: (node: { layerIdx: number; nodeIdx: number } | null) => void;
  onAddLayer: () => void;
  onRemoveLayer: () => void;
  onChangeNeurons: (hiddenIdx: number, delta: number) => void;
}

export function NetworkGraphView({
  trainer,
  features,
  hiddenLayers,
  version,
  hoveredNode,
  onHoverNode,
  onAddLayer,
  onRemoveLayer,
  onChangeNeurons,
}: NetworkGraphViewProps) {
  const layerSizes = trainer.layerSizes;
  const numCols = layerSizes.length;
  const maxNodes = Math.max(...layerSizes, 2);

  const nodeSize = 28;
  const rowGap = 40;
  const height = Math.max(196, maxNodes * rowGap + 24);
  const width = 560;
  const padX = 52;
  const colSpan = numCols > 1 ? (width - padX * 2) / (numCols - 1) : 0;

  const getColX = (colIdx: number) => padX + colIdx * colSpan;
  const getNodeY = (colIdx: number, nodeIdx: number) => {
    const count = layerSizes[colIdx];
    const totalH = (count - 1) * rowGap;
    return height / 2 - totalH / 2 + nodeIdx * rowGap;
  };

  const shapeLabel = layerSizes.map((s) => `[${s}]`).join(' → ');

  return (
    <div className="space-y-3 border-t border-[#E6E2DA] pt-4">
      {/* Header with explicit shape + layer controls */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-[#1A1918]">Arquitetura da rede</span>
          <span className="rounded bg-[#F3EFE8] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1D4ED8] tabular-nums">
            {shapeLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[#625E57]">Camadas ocultas:</span>
          <button
            onClick={onRemoveLayer}
            disabled={hiddenLayers.length === 0}
            aria-label="Remover camada oculta"
            className="p-1 text-[#625E57] hover:text-[#1A1918] disabled:opacity-35"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-4 text-center font-mono font-semibold tabular-nums">
            {hiddenLayers.length}
          </span>
          <button
            onClick={onAddLayer}
            disabled={hiddenLayers.length >= 3}
            aria-label="Adicionar camada oculta"
            className="p-1 text-[#625E57] hover:text-[#1A1918] disabled:opacity-35"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Per-hidden-layer neuron +/- strip */}
      {hiddenLayers.length > 0 && (
        <div className="mb-2 flex flex-wrap items-center gap-3 text-[11px] text-[#625E57]">
          {hiddenLayers.map((count, hIdx) => (
            <div key={hIdx} className="inline-flex items-center gap-1 rounded bg-[#F3EFE8] px-2 py-1">
              <span>Oculta {hIdx + 1}:</span>
              <button
                onClick={() => onChangeNeurons(hIdx, -1)}
                disabled={count <= 1}
                aria-label={`Diminuir neurônios da camada oculta ${hIdx + 1}`}
                className="rounded bg-[#FBF9F5] p-0.5 ring-1 ring-[#E6E2DA] hover:bg-[#EBE5DB] disabled:opacity-35"
              >
                <Minus className="h-2.5 w-2.5" />
              </button>
              <span className="w-3 text-center font-mono font-semibold text-[#1A1918] tabular-nums">
                {count}
              </span>
              <button
                onClick={() => onChangeNeurons(hIdx, 1)}
                disabled={count >= 6}
                aria-label={`Aumentar neurônios da camada oculta ${hIdx + 1}`}
                className="rounded bg-[#FBF9F5] p-0.5 ring-1 ring-[#E6E2DA] hover:bg-[#EBE5DB] disabled:opacity-35"
              >
                <Plus className="h-2.5 w-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* SVG + HTML Overlay for crisp mini-heatmaps */}
      <div className="overflow-x-auto">
        <div className="relative mx-auto" style={{ width, height }}>
          <svg width={width} height={height} className="block">
            {/* Weight connections */}
            {trainer.weights.map((wMat, lIdx) =>
              wMat.map((row, outIdx) =>
                row.map((w, inIdx) => {
                  const x1 = getColX(lIdx) + nodeSize / 2;
                  const y1 = getNodeY(lIdx, inIdx);
                  const x2 = getColX(lIdx + 1) - nodeSize / 2;
                  const y2 = getNodeY(lIdx + 1, outIdx);
                  const absW = Math.min(3, Math.abs(w));
                  const strokeWidth = 0.7 + absW * 1.15;
                  const opacity = 0.22 + Math.min(0.72, absW * 0.28);
                  const isFocused =
                    hoveredNode &&
                    ((hoveredNode.layerIdx === lIdx && hoveredNode.nodeIdx === inIdx) ||
                      (hoveredNode.layerIdx === lIdx + 1 && hoveredNode.nodeIdx === outIdx));

                  return (
                    <line
                      key={`${lIdx}-${outIdx}-${inIdx}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={w >= 0 ? '#1D4ED8' : '#B84A27'}
                      strokeWidth={isFocused ? Math.max(2, strokeWidth + 0.8) : strokeWidth}
                      opacity={hoveredNode ? (isFocused ? 0.95 : 0.1) : opacity}
                    />
                  );
                })
              )
            )}
          </svg>

          {/* Nodes rendered as crisp boxes with mini heatmaps */}
          {layerSizes.map((count, colIdx) =>
            Array.from({ length: count }, (_, nodeIdx) => {
              const cx = getColX(colIdx);
              const cy = getNodeY(colIdx, nodeIdx);
              const isInput = colIdx === 0;
              const isOutput = colIdx === numCols - 1;
              const isHovered =
                hoveredNode?.layerIdx === colIdx && hoveredNode?.nodeIdx === nodeIdx;

              return (
                <div
                  key={`n-${colIdx}-${nodeIdx}`}
                  onMouseEnter={() => {
                    if (!isOutput) onHoverNode({ layerIdx: colIdx, nodeIdx });
                  }}
                  onMouseLeave={() => onHoverNode(null)}
                  style={{
                    left: cx - nodeSize / 2,
                    top: cy - nodeSize / 2,
                    width: nodeSize,
                    height: nodeSize,
                  }}
                  className={`absolute flex items-center justify-center rounded border bg-[#FBF9F5] transition-transform ${
                    isHovered
                      ? 'z-10 scale-110 border-[#1A1918]'
                      : isOutput
                        ? 'border-[#2F6F4E]'
                        : 'border-[#C9C3B8]'
                  } ${!isOutput ? 'cursor-pointer' : ''}`}
                  title={
                    isInput
                      ? `Feature ${getFeatureDef(features[nodeIdx]).formula}`
                      : isOutput
                        ? 'Saída (probabilidade)'
                        : `Passe o mouse para ver o mapa do neurônio C${colIdx}·N${nodeIdx + 1}`
                  }
                >
                  <MiniNeuronCanvas
                    trainer={trainer}
                    layerIdx={colIdx}
                    nodeIdx={nodeIdx}
                    version={version}
                    size={nodeSize - 4}
                  />
                  {isInput && (
                    <span className="pointer-events-none absolute right-[34px] whitespace-nowrap font-mono text-[10px] font-medium text-[#625E57]">
                      {getFeatureDef(features[nodeIdx]).label}
                    </span>
                  )}
                  {isOutput && (
                    <span className="pointer-events-none absolute left-[34px] whitespace-nowrap font-mono text-[10px] font-semibold text-[#2F6F4E]">
                      ŷ
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <p className="mt-2 text-xs text-[#625E57]">
        Passe o mouse sobre qualquer feature ou neurônio oculto para ver no mapa 2D o que ele
        aprendeu. Fios <span className="font-medium text-[#1D4ED8]">azuis</span> indicam pesos
        positivos; fios <span className="font-medium text-[#B84A27]">vermelhos</span> indicam pesos
        negativos (quanto mais grossos, mais fortes).
      </p>
    </div>
  );
}
