interface HankoStampProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 text-xs leading-none border',
  md: 'w-12 h-12 text-sm leading-none border-2',
  lg: 'w-16 h-16 text-lg leading-none border-2',
};

export function HankoStamp({ text, size = 'md', className = '' }: HankoStampProps) {
  const chars = Array.from(text.trim()).slice(0, 2);

  return (
    <span
      aria-hidden="true"
      className={`inline-flex flex-col items-center justify-center rounded-[3px] border-[#991B1B] bg-[#991B1B] text-[#FBF8F3] font-brush-jp select-none shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      <span className="inline-flex flex-col items-center justify-center w-[calc(100%-4px)] h-[calc(100%-4px)] border border-[#FBF8F3]/60 rounded-[2px]">
        {chars.map((ch, idx) => (
          <span key={`${ch}-${idx}`} className="block leading-[1.02]">
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}
