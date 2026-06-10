"use client";

import React from "react";
import { WeekOverride, Mode } from "@/lib/types";

interface WeeklyPlannerProps {
  overrides: WeekOverride[];
  onChange: (overrides: WeekOverride[]) => void;
  onNext: () => void;
}

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

export default function WeeklyPlanner({ overrides, onChange, onNext }: WeeklyPlannerProps) {
  const handleNoteChange = (dayOfWeek: number, note: string) => {
    const existing = overrides.find((o) => o.dayOfWeek === dayOfWeek);
    if (existing) {
      onChange(overrides.map((o) => (o.dayOfWeek === dayOfWeek ? { ...o, note } : o)));
    } else {
      onChange([...overrides, { dayOfWeek, note, modeOverride: "normal" }]);
    }
  };

  const handleModeChange = (dayOfWeek: number, modeOverride: Mode) => {
    const existing = overrides.find((o) => o.dayOfWeek === dayOfWeek);
    if (existing) {
      onChange(overrides.map((o) => (o.dayOfWeek === dayOfWeek ? { ...o, modeOverride } : o)));
    } else {
      onChange([...overrides, { dayOfWeek, note: "", modeOverride }]);
    }
  };

  const getDayData = (dayOfWeek: number) => {
    return overrides.find((o) => o.dayOfWeek === dayOfWeek) || { note: "", modeOverride: "normal" as Mode };
  };

  return (
    <div className="space-y-10">
      <div className="text-center space-y-2">
        <span className="text-4xl">📅</span>
        <h2 className="text-xl font-black text-slate-800 tracking-tight">주간 계획 챙기기</h2>
        <p className="text-xs text-slate-400 font-bold">이번 주 특별한 약속이 있나요?</p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {DAYS.map((day, idx) => {
          const data = getDayData(idx);
          const isWeekend = idx === 0 || idx === 6;

          return (
            <div
              key={idx}
              className={`p-4 rounded-[24px] border transition-all flex flex-col sm:flex-row items-center gap-4 ${
                isWeekend ? "bg-[#FFECE8]/40 border-[#FFECE8]" : "bg-white border-slate-100"
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 ${
                idx === 0 ? "bg-[#FFECE8] text-[#FF8A7A]" : idx === 6 ? "bg-[#EEF2FF] text-[#6366F1]" : "bg-slate-50 text-slate-400"
              }`}>
                {day}
              </div>

              <input
                type="text"
                value={data.note}
                onChange={(e) => handleNoteChange(idx, e.target.value)}
                placeholder="어떤 일이 있나요?"
                className="flex-1 cute-input !py-2.5 !text-sm placeholder:text-slate-300"
              />

              <select
                value={data.modeOverride}
                onChange={(e) => handleModeChange(idx, e.target.value as Mode)}
                className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs text-slate-600 font-bold outline-none cursor-pointer"
              >
                <option value="normal">기본</option>
                <option value="exam">시험</option>
                <option value="rest">휴식</option>
              </select>
            </div>
          );
        })}
      </div>

      <button
        onClick={onNext}
        className="btn-cute-primary w-full py-4"
      >
        계획 확정하고 다음으로 ✨
      </button>
    </div>
  );
}
