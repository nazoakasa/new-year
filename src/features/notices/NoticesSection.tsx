import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { SectionHeading } from '../../components/common/SectionHeading';
import { NOTICES_DATA } from '../../data/noticesData';

export function NoticesSection() {
  // Keep both notices open by default so visitors immediately see them
  const [openIds, setOpenIds] = useState<string[]>([
    'kingashinnen-apology',
    'myname-pen-notice',
    'postal-code-mistake',
    'akeome-launch',
  ]);

  const toggleNotice = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="notices"
      className="py-14 md:py-16 border-t border-[#E2DBD0] scroll-mt-20"
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-8">
        <SectionHeading
          index="00"
          kicker="広報・連絡"
          title="お知らせ"
          description="令和九年元旦時点での重要なお知らせ、ならびに年賀状の仕上がりに関するお詫びです。"
        />

        <div className="bg-white border border-[#D8D1C6] divide-y divide-[#E2DBD0]">
          {NOTICES_DATA.map((notice) => {
            const isOpen = openIds.includes(notice.id);
            const isApology = notice.category.includes('お詫び');

            return (
              <article key={notice.id} className="px-6 sm:px-8">
                <button
                  type="button"
                  onClick={() => toggleNotice(notice.id)}
                  aria-expanded={isOpen}
                  className="w-full py-5 text-left flex items-start justify-between gap-4 cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-1.5">
                      <span className="font-mono-num">{notice.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isApology ? 'text-[#991B1B] font-medium' : 'text-[#57534E]'}>
                        {notice.category}
                      </span>
                    </div>
                    <h3 className="font-serif-jp text-lg sm:text-xl font-bold text-[#1C1917] group-hover:text-[#991B1B] transition-colors leading-snug">
                      {notice.title}
                    </h3>
                  </div>

                  <ChevronDown
                    className={`w-5 h-5 text-[#57534E] shrink-0 mt-1 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="pb-6 pt-1 border-t border-[#E2DBD0]/70 max-w-3xl">
                    <div className="space-y-3.5 text-sm sm:text-[15px] text-[#1C1917] leading-[1.9] pt-4">
                      {notice.paragraphs.map((paragraph, idx) => (
                        <p key={`${notice.id}-p-${idx}`}>{paragraph}</p>
                      ))}
                    </div>

                    {notice.footnote && (
                      <p className="mt-5 text-xs text-[#57534E] leading-relaxed">
                        {notice.footnote}
                      </p>
                    )}

                    <p className="mt-5 text-right text-xs text-[#57534E]">
                      令和九年 元旦 · AKEOME 広報（本人）
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
