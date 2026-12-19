import { ArrowUpRight } from 'lucide-react';
import { getReferencesForLesson } from '../../data/references';

interface ReferencesFooterProps {
  lessonId: string;
  moduleId: string;
}

export function ReferencesFooter({ lessonId, moduleId }: ReferencesFooterProps) {
  const refs = getReferencesForLesson(lessonId, moduleId);
  if (refs.length === 0) return null;

  return (
    <section aria-label="Ir além e referências" className="mb-12 pt-4">
      <div className="mb-4 max-w-[65ch]">
        <h3 className="font-display text-xl font-medium tracking-tight text-[#1A1918]">
          Ir além e referências
        </h3>
        <p className="mt-1 text-xs text-[#625E57]">
          Recursos selecionados para quando você quiser ver este conceito em código real ou na literatura original.
        </p>
      </div>

      <ul className="divide-y divide-[#E6E2DA] border-y border-[#E6E2DA]">
        {refs.map((ref) => (
          <li key={ref.url}>
            <a
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between gap-4 py-3.5 transition-colors hover:bg-[#F3EFE8]/60 sm:px-2"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-sm font-medium text-[#1A1918] group-hover:underline group-hover:decoration-[#1A1918]/30 group-hover:underline-offset-4">
                    {ref.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#625E57]">{ref.kind}</span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#625E57]">
                  <span className="font-medium text-[#1A1918]">{ref.author}:</span> {ref.why}
                </p>
              </div>
              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#625E57] transition-colors group-hover:text-[#1A1918]" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
