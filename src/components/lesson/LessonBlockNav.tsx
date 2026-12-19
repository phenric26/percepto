interface BlockAnchor {
  id: string;
  label: string;
}

interface LessonBlockNavProps {
  items: BlockAnchor[];
}

export function LessonBlockNav({ items }: LessonBlockNavProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Seções desta lição"
      className="sticky top-0 z-20 -mx-6 mb-10 flex items-center gap-4 overflow-x-auto border-b border-[#E6E2DA] bg-[#FBF9F5]/95 px-6 py-2.5 backdrop-blur-xs lg:-mx-14 lg:px-14"
    >
      <span className="shrink-0 font-mono text-[11px] text-[#625E57]">Nesta lição</span>
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => scrollTo(item.id)}
          className="shrink-0 border-b border-transparent pb-0.5 text-xs text-[#625E57] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
