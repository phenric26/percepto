import { useEffect, useMemo, useState } from 'react';
import {
  cosineSimilarity,
  findNearestWords,
  trainBPE,
  vectorAdd,
  vectorSub,
  WORD_EMBEDDINGS_4D,
} from '../../engine/seq';

interface SequenceLabVisualizerProps {
  onMissionComplete?: (missionId: string) => void;
}

const BPE_PRESETS = [
  {
    label: 'Política de reembolso',
    text: 'O cliente devolveu o pedido em 7 dias. Reembolso aprovado após validação do pedido.',
  },
  {
    label: 'Log de erro / stack trace',
    text: 'ERROR 504 GatewayTimeout: timeout ao chamar /v1/chat/completions (retry=3, timeout=30s)',
  },
  {
    label: 'Documento com negação',
    text: 'A garantia NÃO cobre danos por líquido. O plano básico NÃO inclui reembolso automático.',
  },
  { label: 'minbpe clássico', text: 'aaabdaaabacaaabdaaabac' },
  { label: 'Acentos & emoji', text: 'olá mundo 🚀 olá IA 🚀 coração' },
];

const TOKEN_COLORS = [
  'bg-[#1D4ED8]/12 text-[#1D4ED8] border-[#1D4ED8]/35',
  'bg-[#2F6F4E]/12 text-[#2F6F4E] border-[#2F6F4E]/35',
  'bg-[#B84A27]/12 text-[#B84A27] border-[#B84A27]/35',
  'bg-[#1A1918]/10 text-[#1A1918] border-[#625E57]',
];

export function SequenceLabVisualizer({ onMissionComplete }: SequenceLabVisualizerProps) {
  const [tab, setTab] = useState<'bpe' | 'word2vec'>('bpe');

  // BPE state
  const [text, setText] = useState(BPE_PRESETS[0].text);
  const [merges, setMerges] = useState(4);

  // Word2Vec state
  const [wordA, setWordA] = useState('rei');
  const [wordB, setWordB] = useState('homem');
  const [wordC, setWordC] = useState('mulher');

  const bpe = useMemo(() => trainBPE(text, merges), [text, merges]);
  const ratio = bpe.finalTokens.length > 0 ? text.length / bpe.finalTokens.length : 0;

  useEffect(() => {
    if (
      onMissionComplete &&
      bpe.steps.length >= 3 &&
      bpe.finalTokens.length < bpe.initialBytes.length
    ) {
      onMissionComplete('mission-seq-bpe');
    }
  }, [bpe.steps.length, bpe.finalTokens.length, bpe.initialBytes.length, onMissionComplete]);

  const getVec = (w: string) =>
    WORD_EMBEDDINGS_4D.find((e) => e.word === w)?.vec ?? [0, 0, 0, 0];

  const targetVec = useMemo(
    () => vectorAdd(vectorSub(getVec(wordA), getVec(wordB)), getVec(wordC)),
    [wordA, wordB, wordC],
  );
  const nearest = useMemo(
    () => findNearestWords(targetVec, [wordA, wordB, wordC], 4),
    [targetVec, wordA, wordB, wordC],
  );
  const simAC = cosineSimilarity(getVec(wordA), getVec(wordC));

  return (
    <div className="space-y-7">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('bpe')}
          className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
            tab === 'bpe'
              ? 'bg-[#1A1918] text-[#FBF9F5]'
              : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
          }`}
        >
          1. Mini-Tiktokenizer (BPE ao vivo)
        </button>
        <button
          onClick={() => setTab('word2vec')}
          className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
            tab === 'word2vec'
              ? 'bg-[#1A1918] text-[#FBF9F5]'
              : 'border-b border-transparent text-[#625E57] hover:text-[#1A1918]'
          }`}
        >
          2. Explorador Semântico (Cosseno & Analogias)
        </button>
      </div>

      {tab === 'bpe' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {BPE_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => setText(p.text)}
                className="rounded-md border border-[#E6E2DA] bg-[#F3EFE8] px-2.5 py-1 text-xs font-medium text-[#625E57] hover:bg-[#EBE5DB]"
              >
                {p.label}
              </button>
            ))}
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            className="w-full rounded-md border border-[#E6E2DA] bg-[#F3EFE8] px-3 py-2 font-mono text-xs text-[#1A1918] focus:border-[#1D4ED8] focus:bg-[#FBF9F5] focus:outline-none"
            placeholder="Digite qualquer texto em português, código ou emojis..."
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex flex-1 items-center gap-3 text-xs font-medium text-[#625E57]">
              <span className="shrink-0">Fusões BPE:</span>
              <input
                type="range"
                min={0}
                max={12}
                value={merges}
                onChange={(e) => setMerges(Number(e.target.value))}
                className="flex-1 accent-[#1D4ED8]"
              />
              <span className="w-6 font-mono font-bold text-[#1D4ED8] tabular-nums">{merges}</span>
            </label>
            <div className="flex gap-4 font-mono text-xs tabular-nums">
              <span>
                Bytes: <strong>{bpe.initialBytes.length}</strong>
              </span>
              <span className="text-[#2F6F4E]">
                Tokens: <strong>{bpe.finalTokens.length}</strong>
              </span>
              <span className="text-[#625E57]">
                {ratio.toFixed(2)} chars/tok
              </span>
            </div>
          </div>

          {/* Colored tokens output */}
          <div className="border-t border-[#E6E2DA] pt-3">
            <div className="mb-2 font-mono text-[10px] font-semibold text-[#625E57]">
              Tokens gerados (texto · ID)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {bpe.finalTokens.map((id, i) => (
                <span
                  key={`${i}-${id}`}
                  className={`inline-flex items-baseline gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    TOKEN_COLORS[id % TOKEN_COLORS.length]
                  }`}
                >
                  <span>{bpe.vocab[id]}</span>
                  <span className="text-[9px] opacity-65">{id}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Merge log */}
          {bpe.steps.length > 0 && (
            <div className="space-y-2 py-1">
              <div className="mb-1.5 font-mono text-[10px] font-semibold text-[#625E57]">
                Histórico de fusões aprendidas
              </div>
              <div className="flex flex-wrap gap-2">
                {bpe.steps.map((s) => (
                  <span
                    key={s.step}
                    className="rounded bg-[#F3EFE8] px-2 py-1 font-mono text-[10px] text-[#625E57] tabular-nums"
                  >
                    #{s.step} {s.pairLabel} → <strong>{s.newTokenId}</strong> ({s.count}×)
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Palavra A (+)', val: wordA, set: setWordA },
              { label: 'Palavra B (−)', val: wordB, set: setWordB },
              { label: 'Palavra C (+)', val: wordC, set: setWordC },
            ].map((s) => (
              <label key={s.label} className="block text-xs font-medium text-[#625E57]">
                <span className="mb-1 block">{s.label}</span>
                <select
                  value={s.val}
                  onChange={(e) => s.set(e.target.value)}
                  className="w-full rounded-md border border-[#E6E2DA] bg-[#F3EFE8] px-2.5 py-2 font-mono text-xs font-semibold text-[#1A1918]"
                >
                  {WORD_EMBEDDINGS_4D.map((e) => (
                    <option key={e.word} value={e.word}>
                      {e.word}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <div className="bg-[#F3EFE8]/70 px-4 py-3 font-mono text-xs text-[#1A1918] tabular-nums">
            <strong>{wordA} − {wordB} + {wordC}</strong> = [{targetVec.map((v) => v.toFixed(2)).join(', ')}]
            <span className="ml-3 text-[#625E57]">
              (cos({wordA}, {wordC}) = {simAC.toFixed(3)})
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="font-mono text-[10px] font-semibold text-[#625E57]">
              Palavras mais próximas no espaço (ranking por cosseno)
            </div>
            {nearest.map((item, idx) => (
              <div key={item.word}>
                <div className="mb-1 flex justify-between font-mono text-xs tabular-nums">
                  <span className={idx === 0 ? 'font-bold text-[#2F6F4E]' : 'text-[#625E57]'}>
                    {idx + 1}º {item.word}
                  </span>
                  <span className="font-semibold text-[#1A1918]">
                    cos = {item.similarity.toFixed(3)}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EBE5DB]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, ((item.similarity + 1) / 2) * 100)}%`,
                      backgroundColor: idx === 0 ? '#2F6F4E' : '#1D4ED8',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
