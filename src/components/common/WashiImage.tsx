import { useState } from 'react';
import { Mountain } from 'lucide-react';

interface WashiImageProps {
  src: string;
  alt: string;
  className?: string;
  caption?: string;
}

export function WashiImage({ src, alt, className = '', caption }: WashiImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="w-full">
      <div className="relative overflow-hidden bg-[#EFEAE1] border border-[#E2DBD0]">
        {failed ? (
          <div
            className={`w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F3EEE5] to-[#E6DEC8] text-[#57534E] p-8 ${className}`}
          >
            <Mountain className="w-7 h-7 text-[#991B1B]/70" strokeWidth={1.5} />
            <span className="font-serif-jp text-sm text-center">{alt}</span>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full object-cover ${className}`}
          />
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs text-[#57534E] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
