import { RefreshCw, Shuffle } from 'lucide-react';
import { INK_OPTIONS, PAPER_OPTIONS, SEAL_PRESETS } from '../../data/kakizomeData';
import { KakizomeCategory, KakizomeConfig } from '../../types';

interface KakizomeControlsProps {
  category: KakizomeCategory;
  onCategoryChange: (cat: KakizomeCategory) => void;
  config: KakizomeConfig;
  onConfigChange: (patch: Partial<KakizomeConfig>) => void;
  onAutoGenerate: () => void;
  onRegenerateBrush: () => void;
}

const CATEGORIES: Array<{ id: KakizomeCategory; label: string }> = [
  { id: 'meme', label: 'ネタ・迷言' },
  { id: 'reiwa9', label: '令和九年・未年' },
  { id: 'classic', label: '王道・古典' },
  { id: 'fortune', label: '開運・金運' },
  { id: 'relaxed', label: '脱力・日常' },
  { id: 'custom', label: '自由入力' },
];

export function KakizomeControls({
  category,
  onCategoryChange,
  config,
  onConfigChange,
  onAutoGenerate,
  onRegenerateBrush,
}: KakizomeControlsProps) {
  return (
    <div className="bg-white border border-[#D8D1C6] p-5 sm:p-6 flex flex-col gap-6">
      {/* Primary auto-generate actions */}
      <div className="flex flex-wrap gap-2.5 pb-5 border-b border-[#E2DBD0]">
        <button
          type="button"
          onClick={onAutoGenerate}
          className="flex-1 min-w-[160px] py-2.5 px-4 bg-[#991B1B] text-[#FBF8F3] text-sm font-medium rounded-[3px] hover:bg-[#7F1D1D] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Shuffle className="w-4 h-4" />
          <span>自動生成して書く</span>
        </button>

        <button
          type="button"
          onClick={onRegenerateBrush}
          className="py-2.5 px-4 bg-[#FBF8F3] border border-[#D8D1C6] text-[#1C1917] text-sm font-medium rounded-[3px] hover:border-[#1C1917] transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>筆致を変える</span>
        </button>
      </div>

      {/* Category tabs */}
      <div>
        <span className="block text-xs text-[#57534E] mb-2">お題の傾向</span>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="書き初めお題の傾向">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-[3px] border transition-colors cursor-pointer whitespace-nowrap ${
                category === cat.id
                  ? 'border-[#1C1917] bg-[#1C1917] text-[#FBF8F3]'
                  : 'border-[#E2DBD0] bg-[#FBF8F3] text-[#57534E] hover:text-[#1C1917] hover:border-[#D8D1C6]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Text inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-12">
          <label
            htmlFor="kakizome-phrase"
            className="block text-xs text-[#57534E] mb-1.5"
          >
            書く言葉（最大12文字・7文字以上は2列）
          </label>
          <input
            id="kakizome-phrase"
            type="text"
            maxLength={12}
            value={config.phrase}
            onChange={(e) => {
              onConfigChange({ phrase: e.target.value });
              if (category !== 'custom') onCategoryChange('custom');
            }}
            placeholder="例：贈与税回避"
            className="w-full h-11 px-3.5 text-base font-serif-jp bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] text-[#1C1917] focus:border-[#991B1B]"
          />
        </div>

        <div className="sm:col-span-8">
          <label
            htmlFor="kakizome-subtext"
            className="block text-xs text-[#57534E] mb-1.5"
          >
            署名・日付（落款）
          </label>
          <input
            id="kakizome-subtext"
            type="text"
            maxLength={14}
            value={config.subText}
            onChange={(e) => onConfigChange({ subText: e.target.value })}
            placeholder="例：令和九年元旦"
            className="w-full h-10 px-3 text-sm bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] text-[#1C1917] focus:border-[#991B1B]"
          />
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="kakizome-seal"
            className="block text-xs text-[#57534E] mb-1.5"
          >
            印影（1〜2文字）
          </label>
          <input
            id="kakizome-seal"
            type="text"
            maxLength={2}
            value={config.sealText}
            onChange={(e) => onConfigChange({ sealText: e.target.value })}
            placeholder="未"
            className="w-full h-10 px-3 text-sm font-serif-jp text-center bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] text-[#1C1917] focus:border-[#991B1B]"
          />
        </div>

        <div className="sm:col-span-12 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[#57534E] mr-1">印影候補：</span>
          {SEAL_PRESETS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onConfigChange({ sealText: s })}
              className="px-2 py-1 text-xs font-serif-jp bg-[#FBF8F3] border border-[#E2DBD0] text-[#1C1917] rounded-[2px] hover:border-[#991B1B] hover:text-[#991B1B] transition-colors cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Paper & Ink selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#E2DBD0]">
        <div>
          <span className="block text-xs text-[#57534E] mb-2">用紙</span>
          <div className="grid grid-cols-2 gap-1.5">
            {PAPER_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onConfigChange({ paper: p.id })}
                className={`px-2.5 py-2 text-xs border rounded-[3px] text-left transition-colors cursor-pointer flex items-center gap-2 ${
                  config.paper === p.id
                    ? 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B] font-medium'
                    : 'border-[#E2DBD0] bg-[#FBF8F3] text-[#1C1917] hover:border-[#57534E]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-3.5 h-3.5 rounded-[2px] border border-[#D8D1C6] shrink-0"
                  style={{ backgroundColor: p.bg }}
                />
                <span className="truncate">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs text-[#57534E] mb-2">墨色</span>
          <div className="grid grid-cols-2 gap-1.5">
            {INK_OPTIONS.map((ink) => (
              <button
                key={ink.id}
                type="button"
                onClick={() => onConfigChange({ ink: ink.id })}
                className={`px-2.5 py-2 text-xs border rounded-[3px] text-left transition-colors cursor-pointer flex items-center gap-2 ${
                  config.ink === ink.id
                    ? 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B] font-medium'
                    : 'border-[#E2DBD0] bg-[#FBF8F3] text-[#1C1917] hover:border-[#57534E]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-3.5 h-3.5 rounded-[2px] shrink-0"
                  style={{ backgroundColor: ink.color }}
                />
                <span className="truncate">{ink.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Density & toggles */}
      <div className="pt-4 border-t border-[#E2DBD0] flex flex-col gap-4">
        <div>
          <div className="flex items-center justify-between text-xs text-[#57534E] mb-1.5">
            <label htmlFor="ink-density">墨の濃さ</label>
            <span className="font-mono-num text-[#1C1917]">
              {Math.round(config.inkDensity * 100)}%
            </span>
          </div>
          <input
            id="ink-density"
            type="range"
            min={0.68}
            max={1}
            step={0.02}
            value={config.inkDensity}
            onChange={(e) => onConfigChange({ inkDensity: Number(e.target.value) })}
            className="w-full accent-[#991B1B] cursor-pointer"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#1C1917]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showSeal}
              onChange={(e) => onConfigChange({ showSeal: e.target.checked })}
              className="accent-[#991B1B] w-4 h-4 cursor-pointer"
            />
            <span>落款印を押す</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showGrid}
              onChange={(e) => onConfigChange({ showGrid: e.target.checked })}
              className="accent-[#991B1B] w-4 h-4 cursor-pointer"
            />
            <span>下敷き罫線</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={config.showFrame}
              onChange={(e) => onConfigChange({ showFrame: e.target.checked })}
              className="accent-[#991B1B] w-4 h-4 cursor-pointer"
            />
            <span>飾り枠</span>
          </label>
        </div>
      </div>
    </div>
  );
}
