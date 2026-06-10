"use client";

import React from "react";
import type { Hobby, HobbyTimePreference } from "@/lib/types";

interface Props {
  hobbies: Hobby[];
  onChange: (hobbies: Hobby[]) => void;
}

const TIME_PREF_LABELS: Record<HobbyTimePreference, string> = {
  morning:   "아침",
  afternoon: "오후",
  evening:   "저녁",
  anytime:   "상관없음",
};

let _hobbyIdCounter = Date.now();
function newHobbyId() {
  _hobbyIdCounter += 1;
  return `hobby-${_hobbyIdCounter}`;
}

export default function HobbyList({ hobbies, onChange }: Props) {
  function addHobby() {
    const newHobby: Hobby = {
      id: newHobbyId(),
      name: "",
      durationMin: 60,
      timePreference: "anytime",
    };
    onChange([...hobbies, newHobby]);
  }

  function updateHobby(id: string, patch: Partial<Hobby>) {
    onChange(hobbies.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }

  function removeHobby(id: string) {
    onChange(hobbies.filter((h) => h.id !== id));
  }

  return (
    <div className="space-y-3">
      {hobbies.length === 0 && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 text-center">
          <p className="text-sm text-slate-400 font-medium italic">취미 항목이 없습니다.</p>
        </div>
      )}

      <div className="space-y-2">
        {hobbies.map((hobby) => (
          <div
            key={hobby.id}
            className="flex flex-col gap-3 rounded-[20px] bg-white border border-slate-100 p-4 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="어떤 취미인가요?"
                value={hobby.name}
                onChange={(e) => updateHobby(hobby.id, { name: e.target.value })}
                className="flex-1 bg-transparent text-slate-900 text-sm font-bold placeholder:text-slate-300 focus:outline-none"
              />
              <button
                onClick={() => removeHobby(hobby.id)}
                className="w-6 h-6 flex items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>

            <div className="flex gap-2">
              {/* 소요시간 */}
              <div className="flex-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter ml-1 mb-1 block">시간</span>
                <select
                  value={hobby.durationMin}
                  onChange={(e) =>
                    updateHobby(hobby.id, {
                      durationMin: Number(e.target.value) as 30 | 60 | 90,
                    })
                  }
                  className="w-full bg-slate-50 text-slate-700 text-xs font-bold rounded-xl px-3 py-2 border border-transparent focus:bg-white focus:border-indigo-100 transition-all appearance-none"
                >
                  <option value={30}>30분</option>
                  <option value={60}>1시간</option>
                  <option value={90}>1시간 30분</option>
                </select>
              </div>

              {/* 시간대 선호 */}
              <div className="flex-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter ml-1 mb-1 block">선호 시간대</span>
                <select
                  value={hobby.timePreference}
                  onChange={(e) =>
                    updateHobby(hobby.id, {
                      timePreference: e.target.value as HobbyTimePreference,
                    })
                  }
                  className="w-full bg-slate-50 text-slate-700 text-xs font-bold rounded-xl px-3 py-2 border border-transparent focus:bg-white focus:border-indigo-100 transition-all appearance-none"
                >
                  {(Object.keys(TIME_PREF_LABELS) as HobbyTimePreference[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {TIME_PREF_LABELS[k]}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={addHobby}
        className="w-full rounded-2xl border-2 border-dashed border-slate-100 text-slate-400 hover:text-indigo-500 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all py-4 text-sm font-bold flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
        취미 추가하기
      </button>
    </div>
  );
}
