import { RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SectionHeading } from '../../components/common/SectionHeading';
import { WashiImage } from '../../components/common/WashiImage';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { drawOmikuji } from '../../lib/omikujiEngine';
import { OmikujiSlipData } from '../../types';
import { OmikujiHistory } from './OmikujiHistory';
import { OmikujiSlip } from './OmikujiSlip';

interface OmikujiSectionProps {
  triggerCount: number;
}

export function OmikujiSection({ triggerCount }: OmikujiSectionProps) {
  const [history, setHistory] = useLocalStorage<OmikujiSlipData[]>('reiwa9_omikuji_history', []);
  const [currentSlip, setCurrentSlip] = useState<OmikujiSlipData | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleDraw = () => {
    if (isShaking) return;
    setIsShaking(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);

    timerRef.current = window.setTimeout(() => {
      const next = drawOmikuji();
      setCurrentSlip(next);
      setHistory((prev) => [next, ...prev].slice(0, 12));
      setIsShaking(false);
    }, 650);
  };

  useEffect(() => {
    if (triggerCount > 0) {
      handleDraw();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerCount]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleTie = (id: string) => {
    setCurrentSlip((prev) => (prev && prev.id === id ? { ...prev, tied: true } : prev));
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, tied: true } : item))
    );
  };

  const handleSelectHistory = (slip: OmikujiSlipData) => {
    setCurrentSlip(slip);
  };

  const handleClearHistory = () => {
    setHistory([]);
    setCurrentSlip(null);
  };

  return (
    <section
      id="omikuji"
      className="py-16 md:py-20 border-t border-[#E2DBD0] scroll-mt-20"
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-8">
        <SectionHeading
          index="01"
          kicker="運試し"
          title="おみくじ"
          description="筒をひと振りして、令和九年の運気と贈与税まわりの気配を占います。凶・大凶は結び所に結んで仕切り直せます。"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left column: cedar omikuji box and primary draw action */}
          <div className="lg:col-span-5">
            <div className={isShaking ? 'animate-omikuji-shake' : ''}>
              <WashiImage
                src="/src/assets/images/shrine_omikuji_box_1798463360965.jpg"
                alt="木製の六角形おみくじ筒と竹のくじ棒"
                className="aspect-[4/3]"
                caption="図版二 · 御神籤筒（大吉から大凶までの七段階）"
              />
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleDraw}
                disabled={isShaking}
                className="w-full py-3.5 px-6 bg-[#991B1B] text-[#FBF8F3] text-sm font-medium rounded-[3px] hover:bg-[#7F1D1D] disabled:opacity-75 transition-colors cursor-pointer inline-flex items-center justify-center gap-2 min-h-[48px]"
              >
                <RotateCw className={`w-4 h-4 ${isShaking ? 'animate-spin' : ''}`} />
                <span>{isShaking ? '筒を振っています…' : 'おみくじを引く'}</span>
              </button>
              <p className="text-xs text-[#57534E] leading-relaxed">
                引いた履歴はこの端末に自動保存されます。割合の目安：大吉16% · 中吉22% · 小吉20% · 吉18% · 末吉12% · 凶8% · 大凶4%。
              </p>
            </div>
          </div>

          {/* Right column: unfolded slip */}
          <div className="lg:col-span-7">
            {currentSlip ? (
              <OmikujiSlip
                slip={currentSlip}
                onTie={handleTie}
                onRedraw={handleDraw}
              />
            ) : (
              <div className="bg-white border border-[#E2DBD0] p-8 sm:p-12 flex flex-col items-center justify-center text-center min-h-[340px]">
                <p className="font-serif-jp text-2xl font-bold text-[#1C1917] mb-3">
                  まずはひと引き、どうぞ。
                </p>
                <p className="text-sm text-[#57534E] max-w-sm leading-relaxed mb-7">
                  左のボタンを押すと、和歌つきの御神籤が開きます。願望・金運に加えて「贈与税」の項目も備えています。
                </p>
                <button
                  type="button"
                  onClick={handleDraw}
                  disabled={isShaking}
                  className="px-6 py-2.5 bg-[#1C1917] text-[#FBF8F3] text-sm font-medium rounded-[3px] hover:bg-[#33302C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  おみくじを引く
                </button>
              </div>
            )}

            <OmikujiHistory
              history={history}
              activeId={currentSlip?.id}
              onSelect={handleSelectHistory}
              onClear={handleClearHistory}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
