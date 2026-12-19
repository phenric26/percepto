import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cosineSimilarity, findNearestWords, vectorAdd, vectorSub, WORD_EMBEDDINGS_4D } from '../../engine/seq';
import { MathLine } from './MathEquation';

const getVec = (w: string) => WORD_EMBEDDINGS_4D.find((e) => e.word === w)!.vec;

export function CosineSimilarityWalkthrough() {
  const [stage, setStage] = useState(0);
  const [pair, setPair] = useState<'close' | 'far'>('close');

  const vGato = getVec('gato');
  const vCao = getVec('cão');
  const vGel = getVec('geladeira');
  const simClose = cosineSimilarity(vGato, vCao);
  const simFar = cosineSimilarity(vGato, vGel);

  const analogyVec = vectorAdd(vectorSub(getVec('rei'), getVec('homem')), getVec('mulher'));
  const nearest = findNearestWords(analogyVec, ['rei', 'homem', 'mulher'], 2);

  const stages = [
    {
      title: 'Etapa 1: Como o Word2Vec aprende pela vizinhança',
      explanation:
        'Inspirado no Illustrated Word2Vec (Jay Alammar): o modelo desliza uma janela sobre milhões de frases. No CBOW, prevê a palavra central pelo contexto; no Skip-gram, usa a palavra central para prever as vizinhas.',
      math: 'CBOW: ["O gato", ___, "no sofá"] → "dorme"  |  Skip-gram: "dorme" → ["gato", "sofá"]',
    },
    {
      title: 'Etapa 2: Similaridade de cosseno mede direção, não tamanho',
      explanation:
        pair === 'close'
          ? 'Comparando "gato" e "cão", as duas setas apontam quase para a mesma direção (eixo animal) — o cosseno fica muito perto de +1.0!'
          : 'Comparando "gato" e "geladeira", as setas ficam quase perpendiculares (90°) — o cosseno cai perto de 0.0!',
      math:
        pair === 'close'
          ? `cos(gato, cão) = ${simClose.toFixed(3)}  (muito próximos!)`
          : `cos(gato, geladeira) = ${simFar.toFixed(3)}  (quase sem relação!)`,
    },
    {
      title: 'Etapa 3: Conta real — rei − homem + mulher',
      explanation:
        'Subtraindo "homem" de "rei", cancelamos o eixo gênero masculino e preservamos o conceito "realeza". Ao somar "mulher", adicionamos o gênero feminino.',
      math: `[0.95, 0.90] − [0.05, 0.90] + [0.05, −0.90]  =  [${analogyVec[0].toFixed(2)}, ${analogyVec[1].toFixed(2)}]`,
    },
    {
      title: 'Etapa 4: Busca da palavra mais próxima no espaço',
      explanation: `Calculando o cosseno do vetor resultante contra todo o vocabulário, o vizinho mais próximo é "${nearest[0].word}" com similaridade ${nearest[0].similarity.toFixed(3)}!`,
      math: `1º: "${nearest[0].word}" (cos = ${nearest[0].similarity.toFixed(3)})  |  2º: "${nearest[1].word}" (cos = ${nearest[1].similarity.toFixed(3)})`,
    },
  ];

  const current = stages[stage];

  return (
    <div className="my-6 space-y-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#1D4ED8]">Exemplo passo a passo · Word2Vec</div>
          <h4 className="font-display text-base font-medium text-[#1A1918]">
            Ângulo entre palavras e a analogia rei − homem + mulher
          </h4>
        </div>
        {stage <= 1 && (
          <div className="flex gap-1.5">
            <button
              onClick={() => setPair('close')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${pair === 'close' ? 'bg-[#2F6F4E] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
            >
              gato vs. cão
            </button>
            <button
              onClick={() => setPair('far')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${pair === 'far' ? 'bg-[#B84A27] text-[#FBF9F5]' : 'border border-[#E6E2DA] bg-[#FBF9F5] text-[#625E57]'}`}
            >
              gato vs. geladeira
            </button>
          </div>
        )}
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1">
        {['1. Janela', '2. Ângulo', '3. Soma', '4. Resultado'].map((lbl, idx) => (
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

      <div className="overflow-x-auto space-y-3 py-1">
        {stage <= 1 ? (
          <svg viewBox="0 0 460 165" className="mx-auto w-full max-w-[460px]">
            <defs>
              <marker id="arr-w-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
              <marker id="arr-w-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
              </marker>
              <marker id="arr-w-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#B84A27" />
              </marker>
            </defs>
            <line x1="90" y1="142" x2="380" y2="142" stroke="#C9C3B8" strokeWidth="1.2" />
            <line x1="90" y1="142" x2="90" y2="24" stroke="#C9C3B8" strokeWidth="1.2" />
            <text x="380" y="156" textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">eixo animal</text>
            <text x="82" y="30" textAnchor="end" className="fill-[#625E57] font-mono text-[9px]">objeto</text>

            {/* gato vector */}
            <line x1="90" y1="142" x2="292" y2="122" stroke="#1D4ED8" strokeWidth="2.6" markerEnd="url(#arr-w-b)" />
            <text x="302" y="124" className="fill-[#1D4ED8] font-mono text-[10.5px] font-bold">gato</text>

            {pair === 'close' ? (
              <>
                <line x1="90" y1="142" x2="288" y2="108" stroke="#2F6F4E" strokeWidth="2.6" markerEnd="url(#arr-w-g)" />
                <text x="298" y="108" className="fill-[#2F6F4E] font-mono text-[10.5px] font-bold">cão</text>
                <text x="220" y="54" className="fill-[#2F6F4E] font-mono text-xs font-bold">
                  θ pequeno → cos = {simClose.toFixed(3)}
                </text>
              </>
            ) : (
              <>
                <line x1="90" y1="142" x2="96" y2="34" stroke="#B84A27" strokeWidth="2.6" markerEnd="url(#arr-w-r)" />
                <text x="108" y="42" className="fill-[#B84A27] font-mono text-[10.5px] font-bold">geladeira</text>
                <text x="200" y="72" className="fill-[#B84A27] font-mono text-xs font-bold">
                  θ ≈ 87° → cos = {simFar.toFixed(3)}
                </text>
              </>
            )}
          </svg>
        ) : (
          <svg viewBox="0 0 460 175" className="mx-auto w-full max-w-[460px]">
            <defs>
              <marker id="arr-a-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
              </marker>
              <marker id="arr-a-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F6F4E" />
              </marker>
            </defs>
            <line x1="70" y1="146" x2="390" y2="146" stroke="#C9C3B8" />
            <line x1="230" y1="158" x2="230" y2="20" stroke="#C9C3B8" />
            <text x="390" y="162" textAnchor="end" className="fill-[#625E57] font-mono text-[8.5px]">masc →</text>
            <text x="70" y="162" className="fill-[#625E57] font-mono text-[8.5px]">← fem</text>
            <text x="236" y="26" className="fill-[#625E57] font-mono text-[8.5px]">realeza ↑</text>

            {/* Points */}
            <circle cx="330" cy="136" r="6" fill="#625E57" />
            <text x="330" y="124" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">homem</text>

            <circle cx="130" cy="136" r="6" fill="#625E57" />
            <text x="130" y="124" textAnchor="middle" className="fill-[#625E57] font-mono text-[9.5px] font-semibold">mulher</text>

            <circle cx="330" cy="48" r="6.5" fill="#1D4ED8" />
            <text x="330" y="36" textAnchor="middle" className="fill-[#1D4ED8] font-mono text-[10px] font-bold">rei</text>

            <circle cx="130" cy="48" r="7" fill="#2F6F4E" stroke="#FBF9F5" strokeWidth="1.5" />
            <text x="130" y="36" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[10px] font-bold">rainha ✓</text>

            {/* Parallel shift arrows */}
            <line x1="324" y1="136" x2="138" y2="136" stroke="#B84A27" strokeWidth="1.6" strokeDasharray="4 2" />
            <line x1="322" y1="48" x2="140" y2="48" stroke="#2F6F4E" strokeWidth="2.4" markerEnd="url(#arr-a-g)" />
            <line x1="330" y1="128" x2="330" y2="57" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#arr-a-b)" />
            <line x1="130" y1="128" x2="130" y2="57" stroke="#2F6F4E" strokeWidth="1.8" markerEnd="url(#arr-a-g)" />
            <text x="230" y="42" textAnchor="middle" className="fill-[#2F6F4E] font-mono text-[9px] font-semibold">
              − homem + mulher
            </text>
          </svg>
        )}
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
