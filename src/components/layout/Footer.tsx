import { SectionId } from '../../types';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#E2DBD0] bg-[#F3EEE5]/60 mt-20">
      <div className="max-w-[1160px] mx-auto px-5 md:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pb-8 border-b border-[#E2DBD0]">
          <div className="max-w-md">
            <p className="font-serif-jp text-lg font-bold text-[#1C1917] leading-snug">
              AKEOME（令和九年度新年歓迎非常歓喜世界情報閲覧網新年歓迎道具）
            </p>
            <p className="mt-1 text-[11px] text-[#78716C] leading-snug">
              Reiwa 9 <span className="text-[#991B1B] font-semibold">A</span>nnual New Year Welcoming, <span className="text-[#991B1B] font-semibold">K</span>eenly Joyful, <span className="text-[#991B1B] font-semibold">E</span>xtraordinary <span className="text-[#991B1B] font-semibold">O</span>nline World Information <span className="text-[#991B1B] font-semibold">M</span>onitoring Network New Year <span className="text-[#991B1B] font-semibold">E</span>quipment
            </p>
            <p className="mt-2.5 text-xs text-[#57534E] leading-relaxed">
              新年の挨拶を中心に、おみくじ・2028年カウントダウン・贈与税試算・書き初めを一つにまとめた閲覧用道具です。贈与税計算は国税庁公表の暦年課税税率に基づく参考値であり、実際の申告時は所轄の税務署または税理士にご確認ください。
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#57534E]">
            <a
              href="#greeting"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('greeting');
              }}
              className="hover:text-[#1C1917] whitespace-nowrap"
            >
              ご挨拶
            </a>
            <a
              href="#notices"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('notices');
              }}
              className="hover:text-[#1C1917] whitespace-nowrap"
            >
              お知らせ
            </a>
            <a
              href="#omikuji"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('omikuji');
              }}
              className="hover:text-[#1C1917] whitespace-nowrap"
            >
              おみくじ
            </a>
            <a
              href="#lottery"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('lottery');
              }}
              className="hover:text-[#1C1917] whitespace-nowrap"
            >
              年賀くじ
            </a>
            <a
              href="#countdown"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('countdown');
              }}
              className="hover:text-[#1C1917] whitespace-nowrap"
            >
              2028年カウントダウン
            </a>
            <a
              href="#gift-tax"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('gift-tax');
              }}
              className="hover:text-[#1C1917] whitespace-nowrap"
            >
              お年玉の贈与税
            </a>
            <a
              href="#kakizome"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('kakizome');
              }}
              className="hover:text-[#1C1917] whitespace-nowrap"
            >
              書き初め自動化
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#57534E]">
          <span>令和九年（二〇二七年）丁未</span>
          <button
            type="button"
            onClick={scrollToTop}
            className="text-left sm:text-right hover:text-[#1C1917] underline underline-offset-4 cursor-pointer"
          >
            先頭へ戻る
          </button>
        </div>
      </div>
    </footer>
  );
}
