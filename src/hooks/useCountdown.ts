import { useEffect, useState } from 'react';
import { CountdownSnapshot } from '../types';

function computeSnapshot(nowMs: number, useJst: boolean): CountdownSnapshot {
  const target2028 = useJst
    ? Date.parse('2028-01-01T00:00:00+09:00')
    : new Date(2028, 0, 1, 0, 0, 0, 0).getTime();
  const start2027 = useJst
    ? Date.parse('2027-01-01T00:00:00+09:00')
    : new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
  const start2026 = useJst
    ? Date.parse('2026-01-01T00:00:00+09:00')
    : new Date(2026, 0, 1, 0, 0, 0, 0).getTime();

  const totalMsRemaining = Math.max(0, target2028 - nowMs);
  const isReached = totalMsRemaining === 0;

  const days = Math.floor(totalMsRemaining / 86_400_000);
  const hours = Math.floor((totalMsRemaining % 86_400_000) / 3_600_000);
  const minutes = Math.floor((totalMsRemaining % 3_600_000) / 60_000);
  const seconds = Math.floor((totalMsRemaining % 60_000) / 1_000);
  const milliseconds = totalMsRemaining % 1_000;

  let phase: CountdownSnapshot['phase'] = 'during-2027';
  let yearStart = start2027;
  let yearEnd = target2028;
  let yearLabel = '2027年（令和九年）';

  if (nowMs < start2027) {
    phase = 'before-2027';
    yearStart = start2026;
    yearEnd = start2027;
    yearLabel = '2026年（令和八年）';
  } else if (nowMs >= target2028) {
    phase = 'after-2028';
  }

  const totalYearMs = Math.max(1, yearEnd - yearStart);
  const elapsedMs = Math.min(totalYearMs, Math.max(0, nowMs - yearStart));
  const yearProgressPercent = phase === 'after-2028' ? 100 : (elapsedMs / totalYearMs) * 100;
  const elapsedDaysInYear = Math.floor(elapsedMs / 86_400_000);
  const totalDaysInYear = Math.round(totalYearMs / 86_400_000);

  return {
    targetTimestamp: target2028,
    nowTimestamp: nowMs,
    totalMsRemaining,
    days,
    hours,
    minutes,
    seconds,
    milliseconds,
    isReached,
    yearLabel,
    phase,
    yearProgressPercent,
    elapsedDaysInYear,
    totalDaysInYear,
  };
}

export function useCountdown(useJst: boolean): CountdownSnapshot {
  const [snapshot, setSnapshot] = useState<CountdownSnapshot>(() =>
    computeSnapshot(Date.now(), useJst)
  );

  useEffect(() => {
    setSnapshot(computeSnapshot(Date.now(), useJst));
    const timer = window.setInterval(() => {
      setSnapshot(computeSnapshot(Date.now(), useJst));
    }, 100);
    return () => window.clearInterval(timer);
  }, [useJst]);

  return snapshot;
}
