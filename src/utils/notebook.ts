export interface NotebookOptions {
  lessonNumber: string;
  lessonTitle: string;
  lessonSubtitle?: string;
  codeLines: string[];
  lessonUrl?: string;
}

function toNotebookSource(lines: string[]): string[] {
  return lines.map((line, idx) => (idx < lines.length - 1 ? `${line}\n` : line));
}

export function buildPytorchNotebook(opts: NotebookOptions): string {
  const mdLines = [
    `# Lição ${opts.lessonNumber}: ${opts.lessonTitle}`,
    '',
    ...(opts.lessonSubtitle ? [opts.lessonSubtitle, ''] : []),
    opts.lessonUrl
      ? `> Gerado pelo **Percepto** · [Abrir lição original](${opts.lessonUrl})`
      : '> Gerado pelo **Percepto**.',
    '',
    'Execute a célula abaixo no Google Colab ou Jupyter local para testar o código equivalente em PyTorch.',
  ];

  const notebook = {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      kernelspec: {
        display_name: 'Python 3',
        language: 'python',
        name: 'python3',
      },
      language_info: {
        name: 'python',
        version: '3.10',
      },
    },
    cells: [
      {
        cell_type: 'markdown',
        id: 'dlv-header',
        metadata: {},
        source: toNotebookSource(mdLines),
      },
      {
        cell_type: 'code',
        id: 'dlv-pytorch-code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: toNotebookSource(opts.codeLines),
      },
    ],
  };

  return JSON.stringify(notebook, null, 2);
}

export function getNotebookFilename(lessonNumber: string): string {
  const safe = lessonNumber.replace(/[^a-zA-Z0-9.-]/g, '_');
  return `percepto-licao-${safe}.ipynb`;
}
