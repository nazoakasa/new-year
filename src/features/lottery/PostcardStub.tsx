import { LotteryCardResult } from '../../lib/nengaLottery';

interface PostcardStubProps {
  card: LotteryCardResult;
}

export function PostcardStub({ card }: PostcardStubProps) {
  const isWinner = card.rank !== 'はずれ';
  const isHighTier = card.rank === '1等' || card.rank === '2等';
  const splitIdx = card.serial.length - card.matchedTailLength;
  const prefix = card.serial.slice(0, splitIdx);
  const matched = card.serial.slice(splitIdx);

  return (
    <div
      className={`border px-3.5 py-3 flex flex-col justify-between gap-2 transition-colors ${
        isHighTier
          ? 'bg-[#FEF2F2] border-[#991B1B]'
          : isWinner
            ? 'bg-white border-[#991B1B]/60'
            : 'bg-[#FBF8F3] border-[#E2DBD0]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[#78716C] tracking-[0.04em]">年賀くじ</span>
        <span
          className={`font-medium ${
            isHighTier
              ? 'text-[#991B1B] font-bold'
              : isWinner
                ? 'text-[#991B1B]'
                : 'text-[#78716C]'
          }`}
        >
          {card.rank}
        </span>
      </div>

      <div className="font-mono-num text-lg sm:text-xl font-semibold tracking-[0.14em] leading-none text-center py-1">
        <span className={isWinner ? 'text-[#57534E]' : 'text-[#1C1917]'}>
          {prefix}
        </span>
        {matched && (
          <span className="text-[#991B1B] underline decoration-[#991B1B]/60 underline-offset-4">
            {matched}
          </span>
        )}
      </div>
    </div>
  );
}
