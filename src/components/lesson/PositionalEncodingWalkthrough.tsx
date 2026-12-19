import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { sinusoidalPE } from '../../engine/seq';
import { MathLine } from './MathEquation';

const TOK_GATO = [0.2, 0.8, 0.4, -0.3];

export function PositionalEncodingWalkthrough() {
  const [sentence, setSentence] = useState<'a' | 'b'>('a');
  const [stage, setStage] = useState(0);

  const pe0 = sinusoidalPE(0, 4);
  const pe1 = sinusoidalPE(1, 4);
  const pe3 = sinusoidalPE(3, 4);

  const gatoPos = sentence === 'a' ? 1 : 3;
  const gatoPE = sinusoidalPE(gatoPos, 4);
  const gatoFinal = TOK_GATO.map((v, i) => Number((v + gatoPE[i]).toFixed(2)));

  const words =
    sentence === 'a'
      ? ['O', 'gato', 'caçou', 'o', 'rato']
      : ['O', 'rato', 'caçou', 'o', 'gato'];

  const stages = [
    {
      title: 'Etapa 1: Mesmas palavras, sentidos opostos',
      explanation:
        'Alterne entre as duas frases no topo: elas usam exatamente os mesmos 5 tokens! Sem posição, o embedding de "gato" seria idêntico nos dois casos.',
      math: sentence === 'a' ? '"O gato caçou o rato"  →  gato na posição 1' : '"O rato caçou o gato"  →  gato na posição 3',
    },
    {
      title: 'Etapa 2: Cada posição tem uma assinatura sen/cos única',
      explanation:
        'Em Transformers clássicos (e UDL Book Cap. 12), somamos ondas de seno e cosseno em frequências diferentes — formando uma "impressão digital" única para cada índice.',
      math: `PE(pos=0) = [${pe0.map((v) => v.toFixed(2)).join(', ')}]  |  PE(pos=1) = [${pe1.map((v) => v.toFixed(2)).join(', ')}]`,
    },
    {
      title: 'Etapa 3: Soma elemento a elemento (Token + Posição)',
      explanation: `Na frase selecionada, "gato" está na posição ${gatoPos}. Somamos o vetor de significado E("gato") com PE(${gatoPos}) sem aumentar a dimensão!`,
      math: `[${TOK_GATO.join(', ')}] + [${gatoPE.map((v) => v.toFixed(2)).join(', ')}] = [${gatoFinal.join(', ')}]`,
    },
    {
      title: 'Etapa 4: Duas abordagens no mundo real',
      explanation:
        'GPT-2 e Raschka (LLMs-from-scratch) usam nn.Embedding(max_len, d_model) aprendido no treino; já Attention Is All You Need usa sen/cos fixo (e LLMs modernos evoluíram para RoPE).',
      math: `PE(pos=3) = [${pe3.map((v) => v.toFixed(2)).join(', ')}]  |  Shape final: [B, T, d_model]`,
    },
  ];

  const current = stages[stage];

  // Sinusoidal wave paths
  const makeWave = (freq: number, isCos: boolean) =>
    Array.from({ length: 65 }, (_, i) => {
      const t = (i / 64) * 8;
      const x = 44 + (i / 64) * 400;
      const val = isCos ? Math.cos(t * freq) : Math.sin(t * freq);
      const y = 72 - val * 42;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');

  const markerX = 44 + (gatoPos / 8) * 400;

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Injetando ordem: Token Embedding + Positional Encoding
          </h4>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setSentence('a')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${sentence === 'a' ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
          >
            Gato caçou rato
          </button>
          <button
            onClick={() => setSentence('b')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${sentence === 'b' ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
          >
            Rato caçou gato
          </button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Ordem', '2. Ondas', '3. Soma', '4. Prática'].map((lbl, idx) => (
          <button
            key={lbl}
            onClick={() => setStage(idx)}
            className={`rounded py-1.5 font-mono text-[11px] font-medium ${
              stage === idx ? 'bg-[#1A1918] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="mb-4 max-w-[65ch] space-y-2">
        <div className="mb-1 text-sm font-semibold text-[#1A1918]">{current.title}</div>
        <p className="text-sm leading-relaxed text-[#625E57]">{current.explanation}</p>
        <div className="mt-3 border-l-2 border-[#E6E2DA] py-1 pl-4">
          <MathLine text={current.math} compact />
        </div>
      </div>

      <div className="space-y-4">
        {/* Sequence pills */}
        <div className="flex flex-wrap justify-center gap-2">
          {words.map((w, idx) => {
            const isGato = w === 'gato';
            return (
              <div
                key={`${w}-${idx}`}
                className={`rounded-md border px-3 py-1.5 text-center font-mono text-xs transition-all ${
                  isGato
                    ? 'border-[#1D4ED8] bg-[#1D4ED8]/12 text-[#1D4ED8] ring-1 ring-[#1D4ED8]'
                    : 'border-[#E6E2DA] bg-[#F3EFE8] text-[#625E57]'
                }`}
              >
                <div className="font-bold">{w}</div>
                <div className="text-[9.5px] opacity-75">pos = {idx}</div>
              </div>
            );
          })}
        </div>

        {/* Sinusoidal waves SVG */}
        <svg viewBox="0 0 480 132" className="mx-auto w-full max-w-[480px]">
          <line x1="44" y1="72" x2="444" y2="72" stroke="#C9C3B8" strokeWidth="1" />
          <path d={makeWave(1.0, false)} fill="none" stroke="#1D4ED8" strokeWidth="2" opacity="0.85" />
          <path d={makeWave(0.42, true)} fill="none" stroke="#B84A27" strokeWidth="2" opacity="0.75" strokeDasharray="4 2" />
          <line x1={markerX} y1="18" x2={markerX} y2="120" stroke="#2F6F4E" strokeWidth="2" />
          <text x={markerX} y="14" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-bold">
            "gato" (pos = {gatoPos})
          </text>
          <text x="444" y="124" textAnchor="end" className="fill-[#625E57] font-mono text-[8.5px]">
            — dim 0 (sen) · -- dim 1 (cos) · frequências distintas
          </text>
        </svg>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => setStage((s) => Math.max(0, s - 1))}
          disabled={stage === 0}
          className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918] disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Etapa anterior
        </button>
        <span className="font-mono text-xs text-[#625E57] tabular-nums">Etapa {stage + 1} de 4</span>
        <button
          onClick={() => setStage((s) => Math.min(3, s + 1))}
          disabled={stage === 3}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#1A1918] px-3 py-1.5 text-xs font-medium text-[#FBF9F5] disabled:opacity-35"
        >
          Próxima etapa
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
