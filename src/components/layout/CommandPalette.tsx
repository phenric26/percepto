import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Hash, Search, X } from 'lucide-react';
import { getAllLessons } from '../../data/curriculum';
import { GLOSSARY } from '../../data/glossary';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectLesson: (lessonId: string) => void;
}

interface SearchItem {
  id: string;
  kind: 'lesson' | 'glossary';
  title: string;
  subtitle: string;
  meta?: string;
  lessonId: string;
  haystack: string;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function CommandPalette({ open, onClose, onSelectLesson }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<SearchItem[]>(() => {
    const lessons: SearchItem[] = getAllLessons().map((l) => ({
      id: `lesson-${l.id}`,
      kind: 'lesson',
      title: `${l.number} ${l.title}`,
      subtitle: l.subtitle,
      meta: l.duration,
      lessonId: l.id,
      haystack: normalize(`${l.number} ${l.title} ${l.subtitle} ${l.id}`),
    }));

    const terms: SearchItem[] = GLOSSARY.map((g) => ({
      id: `term-${g.term}`,
      kind: 'glossary',
      title: g.term,
      subtitle: g.summary,
      meta: g.shape,
      lessonId: g.lessonId,
      haystack: normalize(`${g.term} ${g.summary} ${g.shape ?? ''} ${g.lessonId}`),
    }));

    return [...lessons, ...terms];
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return items.slice(0, 12);
    return items.filter((item) => item.haystack.includes(q)).slice(0, 18);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIdx(0);
    window.setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const choose = (item: SearchItem) => {
    onSelectLesson(item.lessonId);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) =>
        filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      choose(filtered[activeIdx]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A1918]/30 px-4 pt-16 backdrop-blur-[1px] sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Buscar lições e glossário"
    >
      <div
        className="w-full max-w-xl overflow-hidden border border-[#E6E2DA] bg-[#FBF9F5] shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-[#E6E2DA] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#625E57]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar lição, sigla ou conceito (ex.: AdamW, CHW, máscara causal)..."
            className="w-full bg-transparent text-sm text-[#1A1918] placeholder:text-[#625E57]/70 focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Fechar busca"
            className="p-1 text-[#625E57] hover:text-[#1A1918]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-96 divide-y divide-[#E6E2DA] overflow-y-auto">
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-[#625E57]">
              Nenhum resultado para "{query}". Tente outro termo ou sigla.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => choose(item)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                      active ? 'bg-[#F3EFE8]' : 'bg-[#FBF9F5]'
                    }`}
                  >
                    <span className="mt-0.5 text-[#625E57]">
                      {item.kind === 'lesson' ? (
                        <BookOpen className="h-4 w-4" />
                      ) : (
                        <Hash className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#1A1918]">{item.title}</span>
                        {item.meta && (
                          <span className="font-mono text-[11px] text-[#625E57] tabular-nums">
                            {item.meta}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#625E57]">{item.subtitle}</p>
                    </div>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-[#E6E2DA] bg-[#F3EFE8] px-4 py-2 text-[11px] text-[#625E57]">
          <span>Use ↑ ↓ para navegar e Enter para abrir</span>
          <span className="font-mono">Esc</span>
        </div>
      </div>
    </div>
  );
}
