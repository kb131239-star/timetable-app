"use client";

import React, { useState, useEffect } from "react";
import SettingsForm from "@/components/SettingsForm";
import DualView from "@/components/DualView";
import PlannerPanel from "@/components/PlannerPanel";
import ProgressBar from "@/components/ProgressBar";
import WeeklyPlanner from "@/components/WeeklyPlanner";
import MonthlyCalendar from "@/components/MonthlyCalendar";
import Dashboard from "@/components/Dashboard";
import { generateSchedule, markOverlaps } from "@/lib/generateSchedule";
import type { Block, Settings, WizardStep, WeekOverride, DayEvent } from "@/lib/types";

const DEFAULT_SETTINGS: Settings = {
  wakeMin: 7 * 60,
  sleepMin: 23 * 60,
  mode: "normal",
  priorities: [],
  mealCount: 3,
  chronoType: "morning",
  hobbies: [],
};

export default function Home() {
  const [wizardStep, setWizardStep] = useState<WizardStep>("daily");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [weekOverrides, setWeekOverrides] = useState<WeekOverride[]>([]);
  const [monthEvents, setMonthEvents] = useState<DayEvent[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [today, setToday] = useState("");
  const [currentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

  useEffect(() => {
    const now = new Date();
    setToday(now.toLocaleDateString("ko-KR", { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [wizardStep]);

  function handleGenerate() {
    const raw = generateSchedule(settings);
    const withFlags = markOverlaps(raw);
    setBlocks(withFlags);
    setHasGenerated(true);
    setWizardStep("weekly");
  }

  function handleBlocksChange(updated: Block[]) {
    setBlocks(markOverlaps(updated));
  }

  function handleBlockUpdate(updatedBlock: Block) {
    const updatedBlocks = blocks.map((b) => (b.id === updatedBlock.id ? updatedBlock : b));
    setBlocks(markOverlaps(updatedBlocks));
  }

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || null;

  const steps: { id: WizardStep; label: string; icon: string }[] = [
    { id: "daily", label: "하루 루틴", icon: "👶🏻" },
    { id: "weekly", label: "주간 계획", icon: "📅" },
    { id: "monthly", label: "월간 일정", icon: "🗓️" },
    { id: "dashboard", label: "대시보드", icon: "🚀" },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-4 sm:p-6 md:p-12 overflow-x-hidden">
      <div className="w-full max-w-5xl cute-card dynamic-spacing animate-in fade-in zoom-in-95 duration-700">
        
        {/* Header 영역: 아기자기한 캐릭터와 타이틀 */}
        <header className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-10 pb-10 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-[#FFECE8] flex items-center justify-center text-3xl shadow-sm">
              👶🏻
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">야, 너두 J가 될 수 있어!</h1>
              <p className="text-sm font-medium text-slate-400">깔끔하고 완벽하게 정돈된 당신의 하루</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-3xl border border-slate-100">
            {steps.map((step, idx) => {
              const isActive = wizardStep === step.id;
              const isPast = steps.findIndex(s => s.id === wizardStep) > idx;
              const isFuture = steps.findIndex(s => s.id === wizardStep) < idx && !hasGenerated;

              return (
                <button
                  key={step.id}
                  disabled={isFuture}
                  onClick={() => setWizardStep(step.id)}
                  className={`px-4 py-2.5 rounded-2xl text-[11px] font-black transition-all flex items-center gap-2 ${
                    isActive
                      ? "bg-white text-slate-900 shadow-sm border border-slate-100"
                      : isPast
                      ? "text-slate-500 hover:text-slate-700"
                      : "text-slate-300 cursor-not-allowed"
                  }`}
                >
                  <span className={isActive ? "scale-110" : "grayscale opacity-50"}>{step.icon}</span>
                  <span className="hidden sm:inline">{step.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Progress Bar for Dashboard */}
        {wizardStep === "dashboard" && blocks.length > 0 && (
          <div className="px-2">
             <ProgressBar blocks={blocks} />
          </div>
        )}

        {/* 메인 콘텐츠 영역 */}
        <div className="min-h-[500px]">
          {wizardStep === "daily" && (
            <div className="max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <SettingsForm settings={settings} onChange={setSettings} onGenerate={handleGenerate} />
            </div>
          )}

          {wizardStep === "weekly" && (
            <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <WeeklyPlanner 
                overrides={weekOverrides} 
                onChange={setWeekOverrides} 
                onNext={() => setWizardStep("monthly")} 
              />
            </div>
          )}

          {wizardStep === "monthly" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <MonthlyCalendar 
                month={currentMonth} 
                events={monthEvents} 
                onChange={setMonthEvents} 
                onNext={() => setWizardStep("dashboard")} 
              />
            </div>
          )}

          {wizardStep === "dashboard" && (
            <div className="animate-in fade-in zoom-in-95 duration-1000">
              {!hasGenerated ? (
                <div className="flex flex-col items-center justify-center text-center py-20 space-y-8">
                  <div className="w-24 h-24 bg-slate-50 rounded-[40px] flex items-center justify-center text-5xl shadow-inner">
                    😴
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">아직 잠들어 있는 중...</h3>
                    <p className="text-sm text-slate-400 max-w-xs mx-auto">하루 루틴 설정을 완료하여 귀여운 타임테이블을 깨워주세요!</p>
                  </div>
                  <button
                    onClick={() => setWizardStep("daily")}
                    className="btn-cute-primary px-10"
                  >
                    루틴 설정 시작하기
                  </button>
                </div>
              ) : (
                <Dashboard
                  blocks={blocks}
                  events={monthEvents}
                  onBlocksChange={handleBlocksChange}
                  onBlockClick={setSelectedBlockId}
                />
              )}
            </div>
          )}
        </div>

        {/* Footer 영역 */}
        <footer className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">
              © 2026 야, 너두 J가 될 수 있어!
            </span>
          </div>
          <div className="flex gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <a href="#" className="hover:text-slate-600 transition-colors">Today is {today}</a>
          </div>
        </footer>
      </div>

      {/* Planner Side Panel */}
      <PlannerPanel
        block={selectedBlock}
        onClose={() => setSelectedBlockId(null)}
        onBlockUpdate={handleBlockUpdate}
      />
    </div>
  );
}
