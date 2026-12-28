import {
  GENERAL_TAX_BRACKETS,
  GIFT_TAX_BASIC_DEDUCTION,
  SPECIAL_TAX_BRACKETS,
} from '../../data/taxBrackets';
import { formatManYen } from '../../lib/formatters';
import { GiftTaxResult } from '../../types';

interface TaxBracketBarProps {
  result: GiftTaxResult;
}

export function TaxBracketBar({ result }: TaxBracketBarProps) {
  const showSpecialTable = result.effectiveMode === 'special';
  const brackets = showSpecialTable ? SPECIAL_TAX_BRACKETS : GENERAL_TAX_BRACKETS;
  const activeMax = result.appliedBracket?.max;

  const deductionRatio = Math.min(
    100,
    (GIFT_TAX_BASIC_DEDUCTION / Math.max(GIFT_TAX_BASIC_DEDUCTION * 2, result.totalReceived)) * 100
  );
  const receivedRatio = Math.min(
    100,
    (result.totalReceived / Math.max(GIFT_TAX_BASIC_DEDUCTION * 2, result.totalReceived)) * 100
  );

  return (
    <div className="mt-8 pt-6 border-t border-[#E2DBD0]">
      {/* Visual threshold meter */}
      <div className="mb-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2 text-xs text-[#57534E]">
          <span>基礎控除ライン（110万円）に対する受取額</span>
          <span className="font-mono-num text-[#1C1917] font-medium">
            {formatManYen(result.totalReceived)} / 非課税枠 110万円
          </span>
        </div>
        <div className="relative w-full h-3 bg-[#EAE4D9] overflow-hidden">
          <div
            className={`h-full transition-[width] duration-300 ease-out ${
              result.requiresFiling ? 'bg-[#991B1B]' : 'bg-[#1C1917]'
            }`}
            style={{ width: `${receivedRatio}%` }}
          />
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white"
            style={{ left: `${deductionRatio}%` }}
            title="基礎控除 110万円"
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#78716C] font-mono-num">
          <span>0円</span>
          <span>110万円（基礎控除）</span>
          <span>{formatManYen(Math.max(2_200_000, result.totalReceived))}</span>
        </div>
      </div>

      {/* Official quick reference table */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h3 className="text-xs font-medium text-[#57534E] tracking-[0.06em]">
            速算表（{showSpecialTable ? '特例贈与財産用' : '一般贈与財産用'}・基礎控除後の課税価格）
          </h3>
          {result.effectiveMode === 'mixed' && (
            <span className="text-xs text-[#991B1B]">
              併用モード中：一般・特例それぞれの割合で按分計算しています
            </span>
          )}
        </div>

        <div className="overflow-x-auto border-t border-b border-[#E2DBD0]">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2DBD0] text-[#57534E]">
                <th className="py-2.5 pr-4 font-medium">基礎控除後の課税価格</th>
                <th className="py-2.5 px-4 font-medium text-right">税率</th>
                <th className="py-2.5 pl-4 font-medium text-right">控除額</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DBD0]">
              {brackets.map((b) => {
                const isActive =
                  result.requiresFiling &&
                  result.effectiveMode !== 'mixed' &&
                  activeMax === b.max;
                return (
                  <tr
                    key={b.label}
                    className={
                      isActive
                        ? 'bg-[#FEF2F2] text-[#991B1B] font-medium'
                        : 'text-[#1C1917]'
                    }
                  >
                    <td className="py-2 pr-4 whitespace-nowrap">
                      {b.label}
                      {isActive && <span className="ml-2">← 該当区分</span>}
                    </td>
                    <td className="py-2 px-4 text-right font-mono-num whitespace-nowrap">
                      {Math.round(b.rate * 100)}%
                    </td>
                    <td className="py-2 pl-4 text-right font-mono-num whitespace-nowrap">
                      {b.deduction === 0 ? '0円' : formatManYen(b.deduction)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
