import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type ArchMode = 'encoder' | 'decoder' | 'enc-dec';

interface ArchSpec {
  id: ArchMode;
  tab: string;
  title: string;
  models: string;
  attentionRule: string;
  whenToUse: string;
  taskExample: string;
  shapeFlow: string;
  /** 3x3 visibility matrix: true = can attend, false = masked (-inf) */
  matrix: boolean[][];
  rowTokens: string[];
  colTokens: string[];
  matrixCaption: string;
}

const ARCHS: ArchSpec[] = [
  {
    id: 'encoder',
    tab: '1. Encoder-only',
    title: 'Encoder-only: leitura bidirecional completa (sem máscara causal)',
    models: 'BERT · RoBERTa · Modelos de Embedding (RAG)',
    attentionRule:
      'Cada token enxerga TODOS os outros tokens da frase (passado e futuro) ao mesmo tempo.',
    whenToUse:
      'Classificação de texto, detecção de spam, extração de entidades e geração de embeddings para busca semântica (RAG).',
    taskExample: 'Entrada: "O banco da praça quebrou" → Saída: vetor semântico [1, 768] (sentido: assento).',
    shapeFlow: 'Entrada [B, T] → Self-Attention Bidirecional → Representações [B, T, d]',
    rowTokens: ['O', 'banco', 'praça'],
    colTokens: ['O', 'banco', 'praça'],
    matrix: [
      [true, true, true],
      [true, true, true],
      [true, true, true],
    ],
    matrixCaption:
      'Matriz 100% aberta: "banco" olha para trás ("O") e para frente ("praça") para resolver o sentido.',
  },
  {
    id: 'decoder',
    tab: '2. Decoder-only',
    title: 'Decoder-only: geração autoregressiva com máscara causal',
    models: 'GPT-4 · Llama · Claude · Gemini · Mini-GPT (5.8)',
    attentionRule:
      'Cada token só pode olhar para si mesmo e para tokens anteriores; o futuro recebe -∞ antes do Softmax.',
    whenToUse:
      'Geração de texto, chat, código, raciocínio passo a passo e qualquer tarefa formulada como "prever o próximo token".',
    taskExample: 'Prompt: "O gato" → prevê "dorme" → "O gato dorme" → prevê "cedo".',
    shapeFlow: 'Prompt [B, T] → Masked Self-Attention → Logits [B, T, V] → Próximo token',
    rowTokens: ['O', 'gato', 'dorme'],
    colTokens: ['O', 'gato', 'dorme'],
    matrix: [
      [true, false, false],
      [true, true, false],
      [true, true, true],
    ],
    matrixCaption:
      'Matriz triangular: durante o treino paralelo, "gato" não pode "colar" que a próxima palavra é "dorme".',
  },
  {
    id: 'enc-dec',
    tab: '3. Encoder-Decoder',
    title: 'Encoder-Decoder: leitura bidirecional + Cross-Attention na geração',
    models: 'Transformer Original (2017) · T5 · Whisper (áudio→texto)',
    attentionRule:
      'O Encoder lê a entrada inteira bidirecionalmente. O Decoder gera a saída com máscara causal e usa Cross-Attention (Q do Decoder, K e V do Encoder) para consultar a entrada.',
    whenToUse:
      'Tradução automática (PT → EN), resumo estruturado e transcrição de áudio para texto (Whisper).',
    taskExample: 'Encoder lê "O gato dorme" → Decoder gera "The cat sleeps" consultando o Encoder.',
    shapeFlow: 'Encoder [B, T_src, d] --(K, V)--> Cross-Attention <--(Q)-- Decoder [B, T_tgt, d]',
    rowTokens: ['The', 'cat', 'sleeps'],
    colTokens: ['O', 'gato', 'dorme'],
    matrix: [
      [true, true, true],
      [true, true, true],
      [true, true, true],
    ],
    matrixCaption:
      'No Cross-Attention, cada palavra gerada pelo Decoder ("cat") pode consultar livremente todas as palavras da frase original no Encoder ("O", "gato", "dorme").',
  },
];

export function EncoderDecoderWalkthrough() {
  const [step, setStep] = useState(0);
  const arch = ARCHS[step];

  return (
    <div className="my-6 space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-6 border-b border-[#E6E2DA]">
        {ARCHS.map((a, idx) => (
          <button
            key={a.id}
            onClick={() => setStep(idx)}
            className={`-mb-px border-b-2 pb-2.5 font-mono text-xs transition-colors ${
              step === idx
                ? 'border-[#1A1918] font-medium text-[#1A1918]'
                : 'border-transparent text-[#625E57] hover:text-[#1A1918]'
            }`}
          >
            {a.tab}
          </button>
        ))}
      </div>

      {/* Explanation */}
      <div className="max-w-[65ch] space-y-2">
        <div className="text-sm font-semibold text-[#1A1918]">{arch.title}</div>
        <div className="font-mono text-[11px] text-[#1D4ED8]">{arch.models}</div>
        <p className="text-sm leading-[1.7] text-[#625E57]">{arch.attentionRule}</p>
      </div>

      {/* Visual comparison: SVG matrix + concrete flow */}
      <div className="grid gap-8 border-y border-[#E6E2DA] py-6 md:grid-cols-[260px_1fr] md:items-center">
        <div className="space-y-2">
          <div className="font-mono text-[11px] text-[#625E57]">
            {arch.id === 'enc-dec' ? 'Cross-Attention (Decoder → Encoder)' : 'Matriz de visibilidade da Atenção'}
          </div>
          <svg viewBox="0 0 240 185" className="w-full max-w-[240px]">
            {/* Column headers (Keys) */}
            {arch.colTokens.map((tok, j) => (
              <text
                key={`col-${tok}`}
                x={86 + j * 48}
                y={22}
                textAnchor="middle"
                fill="#625E57"
                className="font-mono text-[11px]"
              >
                {tok}
              </text>
            ))}

            {/* Rows (Queries) */}
            {arch.rowTokens.map((tok, i) => (
              <g key={`row-${tok}`}>
                <text
                  x={52}
                  y={58 + i * 44}
                  textAnchor="end"
                  fill="#1A1918"
                  className="font-mono text-[11px] font-medium"
                >
                  {tok}
                </text>
                {arch.matrix[i].map((visible, j) => (
                  <g key={`cell-${i}-${j}`}>
                    <rect
                      x={64 + j * 48}
                      y={34 + i * 44}
                      width={42}
                      height={36}
                      rx={3}
                      fill={visible ? 'rgba(29, 78, 216, 0.14)' : 'rgba(184, 74, 39, 0.10)'}
                      stroke={visible ? '#1D4ED8' : '#B84A27'}
                      strokeWidth={1}
                      strokeDasharray={visible ? undefined : '3 2'}
                    />
                    <text
                      x={85 + j * 48}
                      y={56 + i * 44}
                      textAnchor="middle"
                      fill={visible ? '#1D4ED8' : '#B84A27'}
                      className="font-mono text-[10px] font-medium"
                    >
                      {visible ? 'vê' : '-∞'}
                    </text>
                  </g>
                ))}
              </g>
            ))}
          </svg>
        </div>

        <div className="space-y-4">
          <div className="border-l-2 border-[#1A1918] py-1 pl-4">
            <div className="font-mono text-[11px] text-[#625E57]">Fluxo de shapes</div>
            <div className="mt-0.5 font-mono text-xs text-[#1A1918]">{arch.shapeFlow}</div>
          </div>

          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#625E57]">Exemplo prático</div>
            <p className="text-sm leading-relaxed text-[#1A1918]">{arch.taskExample}</p>
          </div>

          <div className="space-y-1">
            <div className="font-mono text-[11px] text-[#625E57]">Quando usar na prática</div>
            <p className="text-sm leading-relaxed text-[#625E57]">{arch.whenToUse}</p>
          </div>

          <p className="font-mono text-[11px] leading-relaxed text-[#625E57]">
            {arch.matrixCaption}
          </p>
        </div>
      </div>

      {/* Stepper footer */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Arquitetura anterior
        </button>
        <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
          {step + 1} de {ARCHS.length}
        </span>
        <button
          onClick={() => setStep((s) => Math.min(ARCHS.length - 1, s + 1))}
          disabled={step === ARCHS.length - 1}
          className="inline-flex items-center gap-1.5 bg-[#1A1918] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] transition-opacity hover:opacity-85 disabled:opacity-35"
        >
          Próxima arquitetura
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
