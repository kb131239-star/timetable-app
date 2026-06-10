export type Category =
  | "sleep"
  | "study"
  | "meal"
  | "exercise"
  | "commute"
  | "hobby"
  | "free";

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Block {
  id: string;
  label: string;
  category: Category;
  startMin: number;    // 0–1439, 자정 기준 분
  durationMin: number; // 분 단위 길이
  overlapping?: boolean;
  todos?: TodoItem[];
  completed?: boolean;
}

export type Mode = "normal" | "exam" | "rest";
export type PriorityActivity = "exercise" | "study" | "hobby";
export type MealCount = 2 | 3;
export type ChronoType = "morning" | "evening";
export type HobbyTimePreference = "morning" | "afternoon" | "evening" | "anytime";

export interface Hobby {
  id: string;
  name: string;
  durationMin: 30 | 60 | 90;
  timePreference: HobbyTimePreference;
}

export interface Settings {
  wakeMin: number;    // 기상 시각 (분)
  sleepMin: number;   // 취침 시각 (분)
  mode: Mode;
  priorities: PriorityActivity[];
  mealCount: MealCount;
  chronoType: ChronoType;
  hobbies: Hobby[];
}

export type WizardStep = "daily" | "weekly" | "monthly" | "dashboard"

export type EventType = "exam" | "appointment" | "holiday" | "other"

export interface DayEvent {
  id: string
  date: string        // "YYYY-MM-DD"
  title: string
  type: EventType
}

export interface WeekOverride {
  dayOfWeek: number   // 0=일 ~ 6=토
  note: string
  modeOverride?: Mode
}

export interface ActivityPlace {
  name: string
  type: "outdoor" | "culture" | "cafe" | "landmark"
  rating: number | null
  address: string
  placeId: string
  hours: string
  tags: string[]      // "relaxing" | "active" | "indoor" | "outdoor"
}
