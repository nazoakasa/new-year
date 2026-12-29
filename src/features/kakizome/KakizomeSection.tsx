import { useState } from 'react';
import { SectionHeading } from '../../components/common/SectionHeading';
import { WashiImage } from '../../components/common/WashiImage';
import { KAKIZOME_PHRASES } from '../../data/kakizomeData';
import { KakizomeCategory, KakizomeConfig, KakizomeSpeed } from '../../types';
import { KakizomeCanvas } from './KakizomeCanvas';
import { KakizomeControls } from './KakizomeControls';

export function KakizomeSection() {
  const [category, setCategory] = useState<KakizomeCategory>('meme');
  const [speed, setSpeed] = useState<KakizomeSpeed>('normal');
  const [playTrigger, setPlayTrigger] = useState(0);
  const [config, setConfig] = useState<KakizomeConfig>({
    phrase: '贈与税回避',
    subText: '令和九年元旦',
    sealText: '済',
    paper: 'hanshi',
    ink: 'deep',
    showGrid: false,
    showSeal: true,
    showFrame: true,
    inkDensity: 0.94,
    seed: 20270101,
  });

  const matchedPhrase = KAKIZOME_PHRASES.find((p) => p.text === config.phrase);

  const pickFromCategory = (targetCategory: KakizomeCategory, currentPhrase: string) => {
    const pool =
      targetCategory === 'custom'
        ? KAKIZOME_PHRASES
        : KAKIZOME_PHRASES.filter((p) => p.category === targetCategory);
    const candidates = pool.filter((p) => p.text !== currentPhrase);
    const source = candidates.length > 0 ? candidates : pool;
    const chosen = source[Math.floor(Math.random() * source.length)] ?? KAKIZOME_PHRASES[0];

    setConfig((prev) => ({
      ...prev,
      phrase: chosen.text,
      seed: Math.floor(Math.random() * 1_000_000) + 1,
    }));
    setPlayTrigger((n) => n + 1);
  };

  const handleCategoryChange = (next: KakizomeCategory) => {
    setCategory(next);
    if (next !== 'custom') {
      pickFromCategory(next, config.phrase);
    }
  };

  const handleConfigChange = (patch: Partial<KakizomeConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleAutoGenerate = () => {
    pickFromCategory(category, config.phrase);
  };

  const handleRegenerateBrush = () => {
    setConfig((prev) => ({
      ...prev,
      seed: Math.floor(Math.random() * 1_000_000) + 1,
    }));
    setPlayTrigger((n) => n + 1);
  };

  return (
    <section
      id="kakizome"
      className="py-16 md:py-20 border-t border-[#E2DBD0] scroll-mt-20"
    >
      <div className="max-w-[1160px] mx-auto px-5 md:px-8">
        <SectionHeading
          index="05"
          kicker="自動清書・動画対応"
          title="書き初め自動化ツール"
          description="お題を自動選定し、筆が半紙を滑って一文字ずつ書き上げ、最後に落款印を押すまでの工程を動画として再生・保存できます。"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: live animated canvas output */}
          <div className="lg:col-span-6">
            <KakizomeCanvas
              config={config}
              reading={matchedPhrase?.reading}
              meaning={matchedPhrase?.meaning}
              playTrigger={playTrigger}
              speed={speed}
              onSpeedChange={setSpeed}
            />
          </div>

          {/* Right: controls & desk photo */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <KakizomeControls
              category={category}
              onCategoryChange={handleCategoryChange}
              config={config}
              onConfigChange={handleConfigChange}
              onAutoGenerate={handleAutoGenerate}
              onRegenerateBrush={handleRegenerateBrush}
            />

            <WashiImage
              src="/src/assets/images/kakizome_desk_1798463363652.jpg"
              alt="硯・筆・半紙・落款印が並んだ書道机の俯瞰写真"
              className="aspect-[16/9]"
              caption="図版三 · 書道具一式（心持ちだけ本格派です）"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
