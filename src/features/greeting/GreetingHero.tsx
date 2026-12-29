import { ArrowDownRight } from 'lucide-react';
import { HankoStamp } from '../../components/common/HankoStamp';
import { WashiImage } from '../../components/common/WashiImage';
import { SectionId } from '../../types';

interface GreetingHeroProps {
  onNavigate: (section: SectionId) => void;
}

const TOOL_INDEX: Array<{
  id: SectionId;
  num: string;
  title: string;
  note: string;
}> = [
  { id: 'omikuji', num: '01', title: 'おみくじ', note: '大吉から大凶まで運勢を一引き' },
  { id: 'lottery', num: '02', title: '年賀くじ模擬', note: '1等100万分の1の現実を体験' },
  { id: 'countdown', num: '03', title: '2028年カウント', note: '令和十年の幕開けまであと何秒' },
  { id: 'gift-tax', num: '04', title: 'お年玉の贈与税', note: '110万円超えに備える厳密試算' },
  { id: 'kakizome', num: '05', title: '書き初め自動化', note: '動画再生・落款・保存まで対応' },
];

export function GreetingHero({ onNavigate }: GreetingHeroProps) {
  return (
    <section
      id="greeting"
      className="pt-10 pb-14 md:pt-14 md:pb-20 scroll-mt-20"
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-8">
        {/* Formal title strip */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-5 mb-10 border-b border-[#E2DBD0] text-xs text-[#57534E] tracking-[0.06em]">
          <div className="space-y-1">
            <p className="font-medium text-[#1C1917]">
              令和九年度新年歓迎非常歓喜世界情報閲覧網新年歓迎道具（略称：<span className="font-mono-num tracking-[0.08em] text-[#991B1B]">AKEOME</span>）
            </p>
            <p className="text-[11px] text-[#78716C] tracking-[0.02em] leading-snug">
              Reiwa 9 <span className="text-[#991B1B] font-semibold">A</span>nnual New Year Welcoming, <span className="text-[#991B1B] font-semibold">K</span>eenly Joyful, <span className="text-[#991B1B] font-semibold">E</span>xtraordinary <span className="text-[#991B1B] font-semibold">O</span>nline World Information <span className="text-[#991B1B] font-semibold">M</span>onitoring Network New Year <span className="text-[#991B1B] font-semibold">E</span>quipment
            </p>
          </div>
          <p className="whitespace-nowrap shrink-0">
            二〇二七年 · 丁未（ひのとひつじ）
          </p>
        </div>

        {/* Main 2-column greeting broadsheet */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start gap-4 mb-6">
                <HankoStamp text="元旦" size="md" className="mt-1.5" />
                <p className="text-sm text-[#57534E] leading-relaxed">
                  旧年中は大変お世話になりました。本年もどうぞよろしくお願いいたします。
                </p>
              </div>

              <h1 className="font-serif-jp text-[clamp(2.45rem,4.4vw,3.65rem)] font-extrabold leading-[1.2] tracking-[-0.01em] text-[#1C1917] text-balance">
                あけまして
                <br />
                おめでとう
                <br />
                ございます
              </h1>

              <p className="mt-6 text-[15px] text-[#57534E] leading-[1.85] max-w-md">
                名前だけやたら立派ですが、中身はただの新年の挨拶ページです。手持ち無沙汰な三が日向けに、おみくじ、2028年カウントダウン、お年玉に贈与税が襲いかかった場合の試算、そして動画で見られる書き初め自動化ツールを同梱しました。
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('omikuji')}
                className="px-6 py-3 bg-[#991B1B] text-[#FBF8F3] text-sm font-medium rounded-[3px] hover:bg-[#7F1D1D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                おみくじを引く
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kakizome')}
                className="px-6 py-3 bg-white text-[#1C1917] border border-[#D8D1C6] text-sm font-medium rounded-[3px] hover:border-[#1C1917] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                書き初めをつくる
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex">
            <div className="w-full flex flex-col justify-center">
              <WashiImage
                src="/src/assets/images/hero_sunrise_fuji_1798463359669.jpg"
                alt="初日の出と富士山を描いた和紙版画風の図版"
                className="aspect-[16/9] lg:h-full lg:min-h-[380px]"
                caption="図版一 · 初日の出と松影（令和九年 迎春図）"
              />
            </div>
          </div>
        </div>

        {/* Full-width 5-column index strip */}
        <div className="mt-14 pt-8 border-t border-[#E2DBD0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {TOOL_INDEX.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="group text-left flex flex-col justify-between pb-4 border-b border-[#E2DBD0] hover:border-[#991B1B] transition-colors cursor-pointer"
            >
              <div>
                <span className="font-mono-num text-xs text-[#991B1B] font-medium block mb-2">
                  {item.num}
                </span>
                <h2 className="font-serif-jp text-lg font-bold text-[#1C1917] group-hover:text-[#991B1B] transition-colors flex items-center justify-between gap-2">
                  <span>{item.title}</span>
                  <ArrowDownRight className="w-4 h-4 text-[#57534E] group-hover:text-[#991B1B] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </h2>
              </div>
              <p className="mt-2 text-xs text-[#57534E] leading-relaxed">
                {item.note}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
