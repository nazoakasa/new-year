interface SectionHeadingProps {
  index: string;
  kicker: string;
  title: string;
  description: string;
}

export function SectionHeading({ index, kicker, title, description }: SectionHeadingProps) {
  return (
    <div className="mb-10 pb-6 border-b border-[#E2DBD0]">
      <div className="flex items-center gap-2 text-xs text-[#57534E] tracking-[0.08em] mb-3">
        <span className="font-mono-num text-[#991B1B] font-medium">{index}</span>
        <span aria-hidden="true">·</span>
        <span>{kicker}</span>
      </div>
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <h2 className="font-serif-jp text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-tight text-[#1C1917] leading-tight text-balance">
          {title}
        </h2>
        <p className="text-[15px] text-[#57534E] leading-relaxed max-w-xl">
          {description}
        </p>
      </div>
    </div>
  );
}
