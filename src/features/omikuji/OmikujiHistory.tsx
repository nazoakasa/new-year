import { Trash2 } from 'lucide-react';
import { formatDateTimeJa } from '../../lib/formatters';
import { isBadRank } from '../../lib/omikujiEngine';
import { OmikujiSlipData } from '../../types';

interface OmikujiHistoryProps {
  history: OmikujiSlipData[];
  activeId?: string;
  onSelect: (slip: OmikujiSlipData) => void;
  onClear: () => void;
}

export function OmikujiHistory({
  history,
  activeId,
  onSelect,
  onClear,
}: OmikujiHistoryProps) {
  if (history.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-[#E2DBD0]">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h3 className="text-xs font-medium text-[#57534E] tracking-[0.06em]">
          これまでの引き記録（最新{history.length}件）
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 text-xs text-[#57534E] hover:text-[#991B1B] transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>履歴を消去</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {history.map((item) => {
          const isActive = item.id === activeId;
          const bad = isBadRank(item.rank);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              className={`px-3 py-1.5 text-xs border rounded-[3px] transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B] font-medium'
                  : 'border-[#E2DBD0] bg-white text-[#1C1917] hover:border-[#57534E]'
              }`}
            >
              <span className={`font-serif-jp font-bold ${bad ? 'text-[#57534E]' : ''}`}>
                {item.rank}
              </span>
              <span className="text-[#78716C] font-mono-num">
                {formatDateTimeJa(item.drawnAt)}
              </span>
              {item.tied && (
                <span className="text-[#991B1B]">（結）</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
