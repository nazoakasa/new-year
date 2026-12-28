import { Plus, Trash2 } from 'lucide-react';
import { GiftEntry, TaxRateCategory } from '../../types';

interface GiverListProps {
  entries: GiftEntry[];
  onUpdate: (id: string, patch: Partial<Omit<GiftEntry, 'id'>>) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  recipientAgeUnder18: boolean;
}

export function GiverList({
  entries,
  onUpdate,
  onAdd,
  onRemove,
  recipientAgeUnder18,
}: GiverListProps) {
  return (
    <div className="bg-white border border-[#D8D1C6] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-[#E2DBD0]">
        <div>
          <h3 className="text-sm font-bold text-[#1C1917]">
            受取先ごとのお年玉内訳
          </h3>
          <p className="text-xs text-[#57534E] mt-0.5">
            同じ年（1月1日〜12月31日）に受け取った合計額で判定されます
          </p>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#1C1917] text-[#FBF8F3] rounded-[3px] hover:bg-[#33302C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>行を追加</span>
        </button>
      </div>

      <div className="divide-y divide-[#E2DBD0]">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label
                htmlFor={`giver-label-${entry.id}`}
                className="block text-xs text-[#57534E] mb-1"
              >
                送り主
              </label>
              <input
                id={`giver-label-${entry.id}`}
                type="text"
                value={entry.label}
                onChange={(e) => onUpdate(entry.id, { label: e.target.value })}
                placeholder="例：祖父"
                className="w-full h-10 px-3 text-sm bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] text-[#1C1917] focus:border-[#991B1B]"
              />
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor={`giver-amount-${entry.id}`}
                className="block text-xs text-[#57534E] mb-1"
              >
                金額（円）
              </label>
              <input
                id={`giver-amount-${entry.id}`}
                type="number"
                min={0}
                step={10000}
                value={entry.amount === 0 ? '' : entry.amount}
                placeholder="0"
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                  onUpdate(entry.id, { amount: Number.isFinite(val) ? val : 0 });
                }}
                className="w-full h-10 px-3 text-sm font-mono-num bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] text-[#1C1917] text-right focus:border-[#991B1B]"
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor={`giver-cat-${entry.id}`}
                className="block text-xs text-[#57534E] mb-1"
              >
                関係区分
              </label>
              <select
                id={`giver-cat-${entry.id}`}
                value={entry.category}
                onChange={(e) =>
                  onUpdate(entry.id, { category: e.target.value as TaxRateCategory })
                }
                className="w-full h-10 px-2.5 text-xs bg-[#FBF8F3] border border-[#D8D1C6] rounded-[3px] text-[#1C1917] focus:border-[#991B1B]"
              >
                <option value="special">
                  {recipientAgeUnder18 ? '直系尊属（一般）' : '直系尊属（特例）'}
                </option>
                <option value="general">その他（一般）</option>
              </select>
            </div>

            <div className="sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => onRemove(entry.id)}
                disabled={entries.length <= 1}
                aria-label={`${entry.label || '項目'}を削除`}
                className="inline-flex items-center justify-center w-10 h-10 text-[#57534E] hover:text-[#991B1B] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {recipientAgeUnder18 && (
        <p className="mt-4 pt-3 border-t border-[#E2DBD0] text-xs text-[#57534E] leading-relaxed">
          受贈者が18歳未満の場合、父母・祖父母などの直系尊属からの贈与であっても「一般税率」が適用されます。
        </p>
      )}
    </div>
  );
}
