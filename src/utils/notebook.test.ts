import { describe, expect, it } from 'vitest';
import { buildPytorchNotebook, getNotebookFilename } from './notebook';

describe('notebook generator', () => {
  it('generates valid nbformat 4.5 JSON with markdown and code cells', () => {
    const raw = buildPytorchNotebook({
      lessonNumber: '4.2',
      lessonTitle: 'Queries, Keys e Values (Q, K, V)',
      lessonSubtitle: 'Dividindo cada palavra em Q, K e V.',
      codeLines: ['import torch', 'scores = Q @ K.T'],
      lessonUrl: 'https://example.com/?lesson=qkv',
    });
    const parsed = JSON.parse(raw);

    expect(parsed.nbformat).toBe(4);
    expect(parsed.nbformat_minor).toBe(5);
    expect(parsed.cells).toHaveLength(2);
    expect(parsed.cells[0].cell_type).toBe('markdown');
    expect(parsed.cells[1].cell_type).toBe('code');
    expect(parsed.cells[1].source).toEqual(['import torch\n', 'scores = Q @ K.T']);
  });

  it('formats a clean filename', () => {
    expect(getNotebookFilename('1.14')).toBe('percepto-licao-1.14.ipynb');
  });
});
