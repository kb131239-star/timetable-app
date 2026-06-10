import type { Category, HobbyTimePreference } from "./types";

// 카테고리별 파스텔 색상 팔레트
export const CATEGORY_COLORS: Record<Category, string> = {
  sleep:    "#6366F1", // 소프트 라벤더 시그니처
  study:    "#EC4899", // 파스텔 핑크
  meal:     "#F97316", // 살구 피치
  exercise: "#10B981", // 파스텔 민트
  commute:  "#6B7280", // 미디엄 그레이
  hobby:    "#8B5CF6", // 소프트 퍼플
  free:     "#0EA5E9", // 파스텔 스카이 블루
};

// 카테고리별 배경색 (투명도 고려된 파스텔톤)
export const CATEGORY_BG_COLORS: Record<Category, string> = {
  sleep:    "#EEF2FF",
  study:    "#FDF2F8",
  meal:     "#FFF7ED",
  exercise: "#ECFDF5",
  commute:  "#F3F4F6",
  hobby:    "#F5F3FF",
  free:     "#F0F9FF",
};

// 카테고리 한국어 레이블
export const CATEGORY_LABELS: Record<Category, string> = {
  sleep:    "수면",
  study:    "공부",
  meal:     "식사",
  exercise: "운동",
  commute:  "이동",
  hobby:    "취미",
  free:     "자유",
};

// 식사 고정 슬롯 (분)
export const MEAL_SLOTS: Record<number, { label: string; startMin: number }> = {
  0: { label: "아침",   startMin:  8 * 60 },       // 08:00
  1: { label: "점심",   startMin: 12 * 60 },       // 12:00
  2: { label: "저녁",   startMin: 18 * 60 },       // 18:00
};

export const MEAL_DURATION = 60; // 분

// 취미 선호 시간대 범위 (분)
export const HOBBY_TIME_RANGES: Record<HobbyTimePreference, [number, number]> = {
  morning:   [ 8 * 60,  11 * 60],
  afternoon: [13 * 60,  17 * 60],
  evening:   [18 * 60,  21 * 60],
  anytime:   [ 8 * 60,  22 * 60],
};

// 집중 시간대 선호 슬롯
export const CHRONO_STUDY_SLOTS = {
  morning: [
    { start:  9 * 60, end: 12 * 60 },
    { start: 14 * 60, end: 17 * 60 },
  ],
  evening: [
    { start: 14 * 60, end: 18 * 60 },
    { start: 19 * 60, end: 22 * 60 },
  ],
};

// 모드별 활성 시간 배분 비율 (수면·식사·이미 배치된 블록 외 시간 기준)
export const MODE_RATIOS: Record<
  string,
  { study: number; exercise: number }
> = {
  normal: { study: 0.25, exercise: 0.15 },
  exam:   { study: 0.45, exercise: 0.10 },
  rest:   { study: 0.10, exercise: 0.15 },
};

// 우선 활동 가산 시간 (분)
export const PRIORITY_BONUS_MIN = 60;

// 최소 블록 단위 (분)
export const BLOCK_CHUNK = 30;
