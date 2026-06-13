"use client";

import React, { useState } from "react";
import HobbyList from "./HobbyList";
import type {
  Settings,
  Mode,
  MealCount,
  ChronoType,
  PriorityActivity,
} from "@/lib/types";

interface Props {
  settings: Settings;
  onChange: (settings: Settings) => void;
  onGenerate: () => void;
}

function minToTimeStr(min: number): string {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

function timeStrToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

export default function SettingsForm({ settings, onChange, onGenerate }: Props) {
  const [step, setStep] = useState(1);
  const totalSteps = 6;

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    onChange({ ...settings, [key]: value });
  }

  function togglePriority(act: PriorityActivity) {
    const has = settings.priorities.includes(act);
    set(
      "priorities",
      has
        ? settings.priorities.filter((p) => p !== act)
        : [...settings.priorities, act]
    );
  }

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };
  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Progress Tracker */}
      <div className="flex items-center justify-center gap-1.5 mb-12">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-all duration-500 ${
              i + 1 === step ? "w-8 bg-slate-800" : "w-2 bg-slate-100"
            }`}
          />
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-2">
              <span className="text-4xl">🌙</span>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">잠든 시간과 깨어난 시간</h3>
              <p className="text-xs text-slate-400 font-bold">건강한 하루를 위한 기초 체력!</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">기상 시각</label>
                <input
                  type="time"
                  value={minToTimeStr(settings.wakeMin)}
                  onChange={(e) => set("wakeMin", timeStrToMin(e.target.value))}
                  className="cute-input w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">취침 시각</label>
                <input
                  type="time"
                  value={minToTimeStr(settings.sleepMin)}
                  onChange={(e) => set("sleepMin", timeStrToMin(e.target.value))}
                  className="cute-input w-full"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-2">
              <span className="text-4xl">⚡</span>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">어떤 시기를 보내고 있나요?</h3>
              <p className="text-xs text-slate-400 font-bold">상황에 딱 맞는 루틴을 골라드려요</p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {(
                [
                  ["normal", "평상시", "badge-indigo"],
                  ["exam", "시험기간", "badge-peach"],
                  ["rest", "휴식", "badge-mint"],
                ] as [Mode, string, string][]
              ).map(([val, label, badgeClass]) => (
                <button
                  key={val}
                  onClick={() => {
                    set("mode", val);
                    nextStep();
                  }}
                  className={`flex items-center justify-between p-5 rounded-[24px] border transition-all ${
                    settings.mode === val
                      ? "bg-slate-50 border-slate-200 shadow-inner"
                      : "bg-white border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <span className="font-black text-slate-700">{label}</span>
                  <span className={badgeClass}>{val}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-2">
              <span className="text-4xl">🔥</span>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">가장 중요한 건 무엇인가요?</h3>
              <p className="text-xs text-slate-400 font-bold">집중하고 싶은 활동을 선택해 주세요</p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {(
                [
                  ["exercise", "🏃 운동", "badge-mint"],
                  ["study", "📚 공부", "badge-peach"],
                  ["hobby", "🎨 취미", "badge-indigo"],
                ] as [PriorityActivity, string, string][]
              ).map(([val, label, badgeClass]) => (
                <button
                  key={val}
                  onClick={() => togglePriority(val)}
                  className={`flex items-center justify-between p-5 rounded-[24px] border transition-all ${
                    settings.priorities.includes(val)
                      ? "bg-slate-900 text-white border-slate-900 shadow-lg"
                      : "bg-white border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <span className="font-black">{label}</span>
                  <span className={settings.priorities.includes(val) ? "text-[10px] font-black text-white/50" : badgeClass}>
                    {settings.priorities.includes(val) ? "SELECTED" : val}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-2">
              <span className="text-4xl">🍽️</span>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">맛있는 냠냠 시간</h3>
              <p className="text-xs text-slate-400 font-bold">하루에 몇 끼 식사를 하시나요?</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {([2, 3] as MealCount[]).map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    set("mealCount", n);
                    setTimeout(nextStep, 300);
                  }}
                  className={`p-10 rounded-[32px] border transition-all flex flex-col items-center gap-4 group ${
                    settings.mealCount === n
                      ? "bg-[#FFFDF0] border-[#FFF9DB] shadow-inner"
                      : "bg-white border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <span className="text-4xl group-hover:scale-110 transition-transform">{n === 2 ? "🥣" : "🍱"}</span>
                  <div className="text-center">
                    <div className="font-black text-slate-800 text-lg">{n}끼</div>
                    <span className="badge-honey">MEALS</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-2">
              <span className="text-4xl">☀️</span>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">집중이 잘 되는 시간</h3>
              <p className="text-xs text-slate-400 font-bold">당신은 어떤 타입인가요?</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {(
                [
                  ["morning", "아침형", "🌅", "badge-honey"],
                  ["evening", "저녁형", "🌃", "badge-peach"],
                ] as [ChronoType, string, string, string][]
              ).map(([val, label, emoji, badgeClass]) => (
                <button
                  key={val}
                  onClick={() => {
                    set("chronoType", val);
                    setTimeout(nextStep, 300);
                  }}
                  className={`p-10 rounded-[32px] border transition-all flex flex-col items-center gap-4 group ${
                    settings.chronoType === val
                      ? "bg-slate-50 border-slate-200 shadow-inner"
                      : "bg-white border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <span className="text-4xl group-hover:rotate-12 transition-transform">{emoji}</span>
                  <div className="text-center">
                    <div className="font-black text-slate-800 text-lg">{label}</div>
                    <span className={badgeClass}>{val}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 flex flex-col h-full">
            <div className="text-center space-y-2">
              <span className="text-4xl">🎨</span>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">취미 생활 더하기</h3>
              <p className="text-xs text-slate-400 font-bold">좋아하는 일로 하루를 꽉 채워요</p>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar min-h-[250px]">
              <HobbyList
                hobbies={settings.hobbies}
                onChange={(hobbies) => set("hobbies", hobbies)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex gap-3 mt-12">
        {step > 1 && (
          <button
            onClick={prevStep}
            className="btn-cute-secondary px-8"
          >
            이전
          </button>
        )}
        {step < totalSteps ? (
          <button
            onClick={nextStep}
            className="btn-cute-primary flex-1"
          >
            다음 단계
          </button>
        ) : (
          <button
            onClick={onGenerate}
            className="btn-cute-primary flex-1 bg-slate-900 text-white shadow-xl shadow-slate-200"
          >
            반짝이는 하루 생성하기 ✨
          </button>
        )}
      </div>
    </div>
  );
}
