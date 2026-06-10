import type { Block, Settings, Category } from "./types";
import {
  MEAL_SLOTS,
  MEAL_DURATION,
  HOBBY_TIME_RANGES,
  CHRONO_STUDY_SLOTS,
  MODE_RATIOS,
  PRIORITY_BONUS_MIN,
  BLOCK_CHUNK,
} from "./constants";

// ─── 헬퍼 ────────────────────────────────────────────────────────────────────

let _idCounter = 0;
function makeId(prefix: string): string {
  _idCounter += 1;
  return `${prefix}-${_idCounter}`;
}

/** 자유 시간 목록: 1440분 전체에서 이미 배치된 구간을 뺀 슬롯 배열 반환 */
function getFreeSlots(
  blocks: Block[]
): Array<{ start: number; end: number }> {
  // 1440분 배열을 occupied 로 마킹
  const occupied = new Uint8Array(1440);
  for (const b of blocks) {
    const end = b.startMin + b.durationMin;
    for (let m = b.startMin; m < end && m < 1440; m++) {
      occupied[m] = 1;
    }
    // 자정 넘김
    if (end > 1440) {
      for (let m = 0; m < end - 1440; m++) {
        occupied[m] = 1;
      }
    }
  }

  const slots: Array<{ start: number; end: number }> = [];
  let inFree = false;
  let slotStart = 0;
  for (let m = 0; m < 1440; m++) {
    if (!occupied[m] && !inFree) {
      inFree = true;
      slotStart = m;
    } else if (occupied[m] && inFree) {
      inFree = false;
      slots.push({ start: slotStart, end: m });
    }
  }
  if (inFree) slots.push({ start: slotStart, end: 1440 });
  return slots;
}

/** 특정 범위 [rangeStart, rangeEnd) 안에서 가장 앞선 빈 구간 찾기 */
function findFirstFreeInRange(
  freeSlots: Array<{ start: number; end: number }>,
  rangeStart: number,
  rangeEnd: number,
  needed: number
): number | null {
  for (const slot of freeSlots) {
    const s = Math.max(slot.start, rangeStart);
    const e = Math.min(slot.end, rangeEnd);
    if (e - s >= needed) return s;
  }
  return null;
}

/** 자유 슬롯에서 필요한 분량만큼 블록을 BLOCK_CHUNK 단위로 채워 배열에 추가 */
function fillChunks(
  freeSlots: Array<{ start: number; end: number }>,
  category: Category,
  label: string,
  targetMin: number,
  preferredRanges: Array<{ start: number; end: number }> | null,
  blocks: Block[]
): number {
  let remaining = targetMin;
  const ranges =
    preferredRanges ??
    freeSlots.map((s) => ({ start: s.start, end: s.end }));

  // 우선 선호 범위 먼저
  for (const range of ranges) {
    if (remaining <= 0) break;
    for (const slot of freeSlots) {
      if (remaining <= 0) break;
      const s = Math.max(slot.start, range.start);
      const e = Math.min(slot.end, range.end);
      if (e - s < BLOCK_CHUNK) continue;

      let cursor = s;
      while (cursor + BLOCK_CHUNK <= e && remaining > 0) {
        const dur = Math.min(BLOCK_CHUNK * 2, e - cursor, remaining);
        // 최소 BLOCK_CHUNK 이상일 때만
        if (dur < BLOCK_CHUNK) break;
        blocks.push({
          id: makeId(category),
          label,
          category,
          startMin: cursor,
          durationMin: dur,
        });
        remaining -= dur;
        cursor += dur;
      }
    }
  }

  // 선호 범위로 채우지 못하면 나머지 전체 슬롯에서 채움
  if (remaining > 0 && preferredRanges) {
    for (const slot of freeSlots) {
      if (remaining <= 0) break;
      let cursor = slot.start;
      while (cursor + BLOCK_CHUNK <= slot.end && remaining > 0) {
        const dur = Math.min(BLOCK_CHUNK * 2, slot.end - cursor, remaining);
        if (dur < BLOCK_CHUNK) break;
        blocks.push({
          id: makeId(category),
          label,
          category,
          startMin: cursor,
          durationMin: dur,
        });
        remaining -= dur;
        cursor += dur;
      }
    }
  }

  return targetMin - remaining; // 실제로 채운 분량
}

// ─── 메인 ─────────────────────────────────────────────────────────────────────

export function generateSchedule(settings: Settings): Block[] {
  _idCounter = 0; // 결정론적 ID를 위해 리셋
  const blocks: Block[] = [];

  // ── 1. 수면 블록 ──────────────────────────────────────────────────────────
  const { wakeMin, sleepMin } = settings;

  // 취침이 기상보다 나중이면 자정을 넘긴 케이스
  // ex) 취침=23:00(1380), 기상=07:00(420) → duration=1440-1380+420=480
  const sleepDuration =
    sleepMin >= wakeMin
      ? 1440 - sleepMin + wakeMin  // 자정 넘김
      : wakeMin - sleepMin;        // 당일 낮잠 등 (극히 드문 케이스)

  blocks.push({
    id: makeId("sleep"),
    label: "수면",
    category: "sleep",
    startMin: sleepMin,
    durationMin: sleepDuration,
  });

  // ── 2. 식사 블록 ──────────────────────────────────────────────────────────
  // 2끼: 점심(1) + 저녁(2) / 3끼: 아침(0) + 점심(1) + 저녁(2)
  const mealIndices = settings.mealCount === 3 ? [0, 1, 2] : [1, 2];

  for (const idx of mealIndices) {
    const slot = MEAL_SLOTS[idx];
    // 수면 구간과 겹치면 skip (자정 넘김 수면 고려)
    const sleepEnd = sleepMin + sleepDuration;
    const mealEnd = slot.startMin + MEAL_DURATION;

    const overlapsSleep =
      sleepEnd <= 1440
        ? !(mealEnd <= sleepMin || slot.startMin >= sleepEnd)
        : !(
            (mealEnd <= sleepMin && slot.startMin >= sleepEnd - 1440) === false
              ? mealEnd <= sleepMin || slot.startMin >= sleepEnd - 1440
              : false
          );

    if (!overlapsSleep) {
      blocks.push({
        id: makeId("meal"),
        label: slot.label,
        category: "meal",
        startMin: slot.startMin,
        durationMin: MEAL_DURATION,
      });
    }
  }

  // ── 3. 가용 시간 계산 ────────────────────────────────────────────────────
  // 기상~취침 사이 활동 가능 시간 (분)
  const awakeMin =
    sleepMin >= wakeMin
      ? sleepMin - wakeMin
      : 1440 - wakeMin + sleepMin;

  // 식사 시간 제외
  const mealTotal = mealIndices.length * MEAL_DURATION;
  const availableMin = awakeMin - mealTotal;

  const ratios = MODE_RATIOS[settings.mode];

  // 우선 활동 보너스
  const studyBonus =
    settings.priorities.includes("study") ? PRIORITY_BONUS_MIN : 0;
  const exerciseBonus =
    settings.priorities.includes("exercise") ? PRIORITY_BONUS_MIN : 0;

  let studyTarget = Math.round(availableMin * ratios.study) + studyBonus;
  let exerciseTarget = Math.round(availableMin * ratios.exercise) + exerciseBonus;

  // 총합이 가용시간 초과 방지
  const hobbyTotal = settings.hobbies.reduce((s, h) => s + h.durationMin, 0);
  const sumUsed = studyTarget + exerciseTarget + hobbyTotal;
  if (sumUsed > availableMin) {
    const scale = availableMin / sumUsed;
    studyTarget = Math.floor(studyTarget * scale);
    exerciseTarget = Math.floor(exerciseTarget * scale);
  }

  // ── 4. 공부·운동 블록 ────────────────────────────────────────────────────
  const studyPreferredRanges = CHRONO_STUDY_SLOTS[settings.chronoType];
  const exercisePreferredRanges =
    settings.chronoType === "morning"
      ? [{ start: 6 * 60, end: 8 * 60 }, { start: 17 * 60, end: 19 * 60 }]
      : [{ start: 7 * 60, end: 9 * 60 }, { start: 20 * 60, end: 22 * 60 }];

  // 매번 최신 free slots 재계산
  fillChunks(
    getFreeSlots(blocks),
    "study",
    "공부",
    studyTarget,
    studyPreferredRanges,
    blocks
  );

  fillChunks(
    getFreeSlots(blocks),
    "exercise",
    "운동",
    exerciseTarget,
    exercisePreferredRanges,
    blocks
  );

  // ── 5. 취미 블록 ─────────────────────────────────────────────────────────
  for (const hobby of settings.hobbies) {
    const [rangeStart, rangeEnd] = HOBBY_TIME_RANGES[hobby.timePreference];
    const freeSlots = getFreeSlots(blocks);
    const pos = findFirstFreeInRange(
      freeSlots,
      rangeStart,
      rangeEnd,
      hobby.durationMin
    );

    if (pos !== null) {
      blocks.push({
        id: makeId("hobby"),
        label: hobby.name,
        category: "hobby",
        startMin: pos,
        durationMin: hobby.durationMin,
      });
    } else {
      // 선호 시간대 없으면 빈 슬롯 아무 데나
      const anyPos = findFirstFreeInRange(
        getFreeSlots(blocks),
        0,
        1440,
        hobby.durationMin
      );
      if (anyPos !== null) {
        blocks.push({
          id: makeId("hobby"),
          label: hobby.name,
          category: "hobby",
          startMin: anyPos,
          durationMin: hobby.durationMin,
        });
      }
    }
  }

  // ── 6. 자유 시간으로 나머지 채우기 ───────────────────────────────────────
  const finalFree = getFreeSlots(blocks);
  for (const slot of finalFree) {
    const dur = slot.end - slot.start;
    if (dur < BLOCK_CHUNK) continue;
    blocks.push({
      id: makeId("free"),
      label: "자유시간",
      category: "free",
      startMin: slot.start,
      durationMin: dur,
    });
  }

  return blocks;
}

// ─── 겹침 감지 ───────────────────────────────────────────────────────────────

/** 블록 배열에서 서로 겹치는 블록에 overlapping: true 플래그를 붙여 반환 */
export function markOverlaps(blocks: Block[]): Block[] {
  const overlappingIds = new Set<string>();

  for (let i = 0; i < blocks.length; i++) {
    for (let j = i + 1; j < blocks.length; j++) {
      const a = blocks[i];
      const b = blocks[j];

      // 각 블록을 [start, end) 구간 집합으로 표현 (자정 넘김 처리)
      const aSegs = toSegments(a);
      const bSegs = toSegments(b);

      outer: for (const as of aSegs) {
        for (const bs of bSegs) {
          if (as.start < bs.end && bs.start < as.end) {
            overlappingIds.add(a.id);
            overlappingIds.add(b.id);
            break outer;
          }
        }
      }
    }
  }

  return blocks.map((b) => ({
    ...b,
    overlapping: overlappingIds.has(b.id),
  }));
}

function toSegments(b: Block): Array<{ start: number; end: number }> {
  const end = b.startMin + b.durationMin;
  if (end <= 1440) {
    return [{ start: b.startMin, end }];
  }
  return [
    { start: b.startMin, end: 1440 },
    { start: 0,          end: end - 1440 },
  ];
}
