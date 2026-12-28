export interface YearMilestone {
  label: string;
  dateIso: string; // JST
  displayDate: string;
  note: string;
}

export const REIWA_9_MILESTONES: YearMilestone[] = [
  {
    label: '令和九年 元旦',
    dateIso: '2027-01-01T00:00:00+09:00',
    displayDate: '2027年1月1日',
    note: '丁未（ひのとひつじ）の幕開け',
  },
  {
    label: '贈与税 申告期限（前年分）',
    dateIso: '2027-03-15T23:59:59+09:00',
    displayDate: '2027年3月15日',
    note: '2026年中に110万円超の贈与を受けた場合',
  },
  {
    label: '春分の日',
    dateIso: '2027-03-21T00:00:00+09:00',
    displayDate: '2027年3月21日',
    note: '昼と夜の長さがほぼ等しくなる節目',
  },
  {
    label: '折り返し地点',
    dateIso: '2027-07-02T12:00:00+09:00',
    displayDate: '2027年7月2日',
    note: '2027年のちょうど中間点',
  },
  {
    label: '秋分の日',
    dateIso: '2027-09-23T00:00:00+09:00',
    displayDate: '2027年9月23日',
    note: '年の残りおよそ3か月強',
  },
  {
    label: '大晦日',
    dateIso: '2027-12-31T23:59:59+09:00',
    displayDate: '2027年12月31日',
    note: '除夜の鐘とともに2028年へ',
  },
];

export const GREETING_SUBTITLES = [
  '令和九年 丁未（ひのとひつじ）',
  '本年もどうぞよろしくお願いいたします',
];
