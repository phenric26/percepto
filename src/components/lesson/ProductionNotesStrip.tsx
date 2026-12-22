import { PRODUCTION_NOTES } from '../../data/productionNotes';
import { useLanguage } from '../../i18n/LanguageContext';

interface ProductionNotesStripProps {
  lessonId: string;
}

export function ProductionNotesStrip({ lessonId }: ProductionNotesStripProps) {
  const { locale } = useLanguage();
  const rows = PRODUCTION_NOTES[lessonId];
  if (!rows || rows.length === 0) return null;

  return (
    <section
      aria-label={locale === 'pt' ? 'Onde isso aparece na prática' : 'Where this shows up at work'}
      className="mb-12 border-t border-[#E6E2DA] pt-8"
    >
      <div className="mb-4 max-w-[65ch]">
        <p className="font-mono text-[11px] text-[#625E57]">
          {locale === 'pt'
            ? 'Engenharia em produção · Diagnóstico rápido'
            : 'Production engineering · Quick diagnostics'}
        </p>
        <h3 className="font-display mt-1 text-xl font-medium tracking-tight text-[#1A1918]">
          {locale === 'pt' ? 'Onde isso aparece na prática' : 'Where this shows up at work'}
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#1A1918]/20 font-mono text-[11px] text-[#625E57]">
              <th className="py-2.5 pr-4 font-medium">
                {locale === 'pt' ? 'Sinal' : 'Signal'}
              </th>
              <th className="py-2.5 pr-4 font-medium">
                {locale === 'pt' ? 'O que observar' : 'What to watch'}
              </th>
              <th className="py-2.5 font-medium">
                {locale === 'pt' ? 'O que fazer' : 'What to do'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E2DA] text-[#1A1918]">
            {rows.map((row, idx) => (
              <tr key={idx} className="align-top">
                <td className="py-3 pr-4 font-medium text-[#B84A27]">{row.signal[locale]}</td>
                <td className="py-3 pr-4 font-mono text-[11.5px] text-[#625E57]">
                  {row.watch[locale]}
                </td>
                <td className="py-3 leading-relaxed text-[#1A1918]">{row.action[locale]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
