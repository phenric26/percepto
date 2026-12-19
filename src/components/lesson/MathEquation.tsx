import React from 'react';

const SUB_MAP: Record<string, string> = {
  'ᵢ': 'i',
  'ⱼ': 'j',
  'ₜ': 't',
  'ₙ': 'n',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₋': '−',
};

function decodeSub(s: string) {
  return s
    .split('')
    .map((ch) => SUB_MAP[ch] ?? ch)
    .join('');
}

function BigSigma({ sub }: { sub?: string }) {
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle leading-none">
      <span className="font-display text-[1.45em] font-normal leading-[0.8] text-[#1A1918]">
        ∑
      </span>
      {sub && (
        <span className="mt-[1px] font-display text-[0.62em] italic font-normal leading-none text-[#625E57]">
          {sub}
        </span>
      )}
    </span>
  );
}

/**
 * Converts a single math line into crisp typographic React nodes:
 * - Σ_u, Σ_v, Σⱼ, Σᵢ, Σ → stacked editorial serif ∑
 * - ident_sub → real <sub>
 * - base^{exp} or e^3.2 → real <sup>
 */
export function MathInline({ text }: { text: string }) {
  const pattern =
    /(Σ_[A-Za-z0-9]+|Σ[ᵢⱼₜₙ₁₂₃]|Σ|[A-Za-z0-9ŷ∂\)\]]\^\{[^}]+\}|[A-Za-z]\^[-−]?[0-9]+(?:\.[0-9]+)?|[A-Za-zÀ-ÿ0-9]+_[A-Za-zÀ-ÿ0-9]+)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const tok = match[0];

    if (tok === 'Σ') {
      nodes.push(<BigSigma key={key++} />);
    } else if (tok.startsWith('Σ_')) {
      nodes.push(<BigSigma key={key++} sub={tok.slice(2)} />);
    } else if (tok.startsWith('Σ')) {
      nodes.push(<BigSigma key={key++} sub={decodeSub(tok.slice(1))} />);
    } else if (tok.includes('^{')) {
      const idx = tok.indexOf('^{');
      const base = tok.slice(0, idx);
      const exp = tok.slice(idx + 2, -1);
      nodes.push(
        <span key={key++} className="whitespace-nowrap">
          {base}
          <sup className="ml-[0.5px] text-[0.68em] font-medium leading-none">{exp}</sup>
        </span>,
      );
    } else if (tok.includes('^')) {
      const idx = tok.indexOf('^');
      const base = tok.slice(0, idx);
      const exp = tok.slice(idx + 1);
      nodes.push(
        <span key={key++} className="whitespace-nowrap">
          {base}
          <sup className="ml-[0.5px] text-[0.68em] font-medium leading-none">{exp}</sup>
        </span>,
      );
    } else if (tok.includes('_')) {
      const idx = tok.indexOf('_');
      const base = tok.slice(0, idx);
      const sub = tok.slice(idx + 1);
      nodes.push(
        <span key={key++} className="whitespace-nowrap">
          {base}
          <sub className="ml-[0.5px] text-[0.68em] font-medium leading-none text-[#625E57]">
            {sub}
          </sub>
        </span>,
      );
    } else {
      nodes.push(tok);
    }

    lastIndex = match.index + tok.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <>{nodes}</>;
}

const KNOWN_LABEL_RE =
  /^(Shape|Equivariância|Warmup|Cosine|Xavier|He|Backprop|Padrão clássico|Checklist rápido|Regularização|Loss|Params|Saída|Regra|Resumo|Resultado|Defaults modernos|Diagnóstico|Fix|Checar|Causa mais comum|PyTorch)\s*:\s*(.+)$/i;

/**
 * Editorial equation block: indented with a single left rule — no closed box, no horizontal row rules.
 */
export function MathEquation({ equation }: { equation: string }) {
  const parts = equation
    .split(/\s+\|\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="my-5 space-y-2.5 border-l-2 border-[#1A1918]/30 py-1 pl-4">
      {parts.map((part, idx) => {
        const labelMatch = part.match(KNOWN_LABEL_RE);
        const label = labelMatch ? labelMatch[1] : null;
        const expr = labelMatch ? labelMatch[2] : part;

        return (
          <div key={idx} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {label && (
              <span className="font-mono text-[11px] font-medium text-[#625E57]">{label}</span>
            )}
            <span className="font-mono text-[14.5px] leading-relaxed text-[#1A1918] tabular-nums">
              <MathInline text={expr} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Clean inline/stacked formula sequence with left indent only (no closed boxes, no inner horizontal rules).
 */
export function MathLine({ text, compact = false }: { text: string; compact?: boolean }) {
  const parts = text
    .split(/\s+\|\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    return (
      <div
        className={`${
          compact ? 'text-[12.5px]' : 'text-[13.5px]'
        } font-mono leading-relaxed text-[#1A1918] tabular-nums`}
      >
        <MathInline text={text.trim()} />
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {parts.map((part, idx) => (
        <div
          key={idx}
          className={`${
            compact ? 'text-[12.5px]' : 'text-[13px]'
          } font-mono leading-relaxed text-[#1A1918] tabular-nums`}
        >
          <MathInline text={part} />
        </div>
      ))}
    </div>
  );
}
