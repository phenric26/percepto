import { useState } from 'react';
import { estimateFullFineTuneVRAM } from '../../engine/llm';

export function FineTuningSFTWalkthrough() {
  const [stage, setStage] = useState<'base' | 'sft'>('base');
  const [modelB, setModelB] = useState(8);

  const vram = estimateFullFineTuneVRAM(modelB);

  return (
    <div className="my-6 space-y-7">
      {/* Part 1: Base vs SFT behavior */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E6E2DA] pb-3">
          <h4 className="font-display text-lg font-medium text-[#1A1918]">
            Mesma pergunta: Modelo Base vs. Modelo após SFT
          </h4>
          <div className="flex gap-4 text-xs">
            <button
              onClick={() => setStage('base')}
              className={`border-b-2 pb-1 transition-colors ${
                stage === 'base'
                  ? 'border-[#B84A27] font-medium text-[#B84A27]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              1. Modelo Base (pré-treino)
            </button>
            <button
              onClick={() => setStage('sft')}
              className={`border-b-2 pb-1 transition-colors ${
                stage === 'sft'
                  ? 'border-[#1D4ED8] font-medium text-[#1D4ED8]'
                  : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
              }`}
            >
              2. Após SFT (assistente)
            </button>
          </div>
        </div>

        <div className="max-w-[65ch] space-y-3">
          <div className="font-mono text-xs text-[#625E57]">
            Entrada: <span className="text-[#1A1918]">"Explique em 1 frase o que é Backpropagation."</span>
          </div>

          <div
            className={`border-l-2 py-1 pl-4 text-sm leading-[1.7] ${
              stage === 'base' ? 'border-[#B84A27]' : 'border-[#1D4ED8]'
            }`}
          >
            {stage === 'base' ? (
              <p className="text-[#1A1918]">
                <span className="font-mono text-xs text-[#B84A27]">Continuação de texto: </span>
                "Explique em 1 frase o que é Gradiente Descendente. Explique em 1 frase o que é
                Overfitting. Lista de exercícios 3 — Introdução a Redes Neurais..."
              </p>
            ) : (
              <p className="text-[#1A1918]">
                <span className="font-mono text-xs text-[#1D4ED8]">Resposta de assistente: </span>
                "Backpropagation é o algoritmo que usa a regra da cadeia de trás para frente para
                calcular quanto cada peso contribuiu para o erro e guiá-lo na direção correta."
              </p>
            )}
          </div>

          <p className="text-xs leading-[1.65] text-[#625E57]">
            {stage === 'base'
              ? 'O modelo base foi treinado apenas para prever a próxima palavra da internet — ao ver uma pergunta, ele acha que está em uma lista de exercícios e continua escrevendo mais perguntas.'
              : 'Com SFT (Supervised Fine-Tuning) sobre milhares de pares [Instrução → Resposta], o modelo aprende o formato de conversa útil sem precisar reaprender português do zero.'}
          </p>
        </div>
      </div>

      {/* Part 2: Full Fine-Tuning VRAM breakdown */}
      <div className="space-y-4 border-t border-[#E6E2DA] pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h4 className="font-display text-lg font-medium text-[#1A1918]">
            Por que Full Fine-Tuning estoura a VRAM? (AdamW + FP16)
          </h4>
          <div className="flex gap-4 font-mono text-xs">
            {[3, 8, 70].map((b) => (
              <button
                key={b}
                onClick={() => setModelB(b)}
                className={`border-b-2 pb-0.5 tabular-nums ${
                  modelB === b
                    ? 'border-[#1A1918] font-medium text-[#1A1918]'
                    : 'border-transparent text-[#625E57]'
                }`}
              >
                {b}B params
              </button>
            ))}
          </div>
        </div>

        {/* Stacked proportional bar */}
        <div className="space-y-2">
          <div className="flex h-4 w-full overflow-hidden bg-[#F3EFE8]">
            <div
              className="h-full bg-[#1A1918]"
              style={{ width: `${(vram.weightsGB / vram.totalGB) * 100}%` }}
              title="Pesos FP16"
            />
            <div
              className="h-full bg-[#1D4ED8]"
              style={{ width: `${(vram.gradientsGB / vram.totalGB) * 100}%` }}
              title="Gradientes FP16"
            />
            <div
              className="h-full bg-[#B84A27]"
              style={{ width: `${(vram.optimizerStatesGB / vram.totalGB) * 100}%` }}
              title="Estados AdamW (FP32)"
            />
          </div>

          <div className="grid gap-4 pt-2 font-mono text-xs tabular-nums sm:grid-cols-4">
            <div>
              <div className="text-[11px] text-[#625E57]">Pesos (FP16)</div>
              <div className="font-medium text-[#1A1918]">{vram.weightsGB} GB</div>
            </div>
            <div>
              <div className="text-[11px] text-[#625E57]">Gradientes (FP16)</div>
              <div className="font-medium text-[#1D4ED8]">{vram.gradientsGB} GB</div>
            </div>
            <div>
              <div className="text-[11px] text-[#625E57]">AdamW (m, v, FP32)</div>
              <div className="font-medium text-[#B84A27]">{vram.optimizerStatesGB} GB</div>
            </div>
            <div>
              <div className="text-[11px] text-[#625E57]">Total treino (sem ativações)</div>
              <div className="font-semibold text-[#1A1918]">{vram.totalGB} GB</div>
            </div>
          </div>
        </div>

        <p className="max-w-[65ch] text-xs leading-[1.68] text-[#625E57]">
          Enquanto rodar o modelo {modelB}B em inferência FP16 pede{' '}
          <span className="font-mono text-[#1A1918]">{vram.inferenceFP16GB} GB</span>, treiná-lo por
          completo exige <span className="font-mono text-[#B84A27]">{vram.totalGB} GB</span> (8×
          mais!) só para pesos, gradientes e estados do otimizador — é exatamente essa dor que o{' '}
          <strong className="text-[#1A1918]">LoRA</strong> resolve na próxima lição.
        </p>
      </div>
    </div>
  );
}
