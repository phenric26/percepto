import { useState } from 'react';
import { Check, ChevronDown, ChevronRight, Code2, Copy, Download } from 'lucide-react';
import { buildPytorchNotebook, getNotebookFilename } from '../../utils/notebook';

interface CodeBridgeProps {
  lines: string[];
  highlightLines?: number[];
  lessonNumber?: string;
  lessonTitle?: string;
  lessonSubtitle?: string;
  lessonUrl?: string;
}

export function CodeBridge({
  lines,
  highlightLines = [],
  lessonNumber,
  lessonTitle,
  lessonSubtitle,
  lessonUrl,
}: CodeBridgeProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleDownloadNotebook = () => {
    const content = buildPytorchNotebook({
      lessonNumber: lessonNumber ?? 'dl',
      lessonTitle: lessonTitle ?? 'Equivalente em PyTorch',
      lessonSubtitle,
      codeLines: lines,
      lessonUrl,
    });
    const blob = new Blob([content], { type: 'application/x-ipynb+json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = getNotebookFilename(lessonNumber ?? 'dl');
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="border-y border-[#E6E2DA]">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-3.5 text-left text-xs font-medium text-[#1A1918] transition-colors hover:bg-[#F3EFE8]/60 sm:px-2"
      >
        <span className="inline-flex items-center gap-2">
          <Code2 className="h-4 w-4 text-[#625E57]" />
          Ver equivalente em PyTorch
        </span>
        {open ? (
          <ChevronDown className="h-4 w-4 text-[#625E57]" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[#625E57]" />
        )}
      </button>

      {open && (
        <div className="border-t border-[#E6E2DA] pb-4 pt-3">
          <div className="mb-3 flex flex-wrap items-center justify-end gap-5 text-[11px]">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#1A1918]" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copiar código
                </>
              )}
            </button>
            <button
              onClick={handleDownloadNotebook}
              className="inline-flex items-center gap-1.5 border-b border-transparent pb-0.5 text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
            >
              <Download className="h-3 w-3" />
              Baixar .ipynb (Colab)
            </button>
          </div>

          <div className="overflow-x-auto border-l-2 border-[#E6E2DA] bg-[#F3EFE8]/55 py-3 font-mono text-xs leading-relaxed tabular-nums">
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const isHighlighted = highlightLines.includes(lineNum);
              return (
                <div
                  key={lineNum}
                  className={`flex px-4 py-0.5 ${
                    isHighlighted
                      ? 'border-l-2 border-[#1A1918] bg-[#E6E2DA]/45 text-[#1A1918]'
                      : 'border-l-2 border-transparent text-[#625E57]'
                  }`}
                >
                  <span className="mr-4 w-4 shrink-0 select-none text-right text-[11px] text-[#625E57]/70 tabular-nums">
                    {lineNum}
                  </span>
                  <pre className="whitespace-pre">{line || ' '}</pre>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
