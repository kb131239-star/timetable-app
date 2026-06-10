"use client";

import React from "react";
import DualView from "./DualView";
import WeekendRecommender from "./WeekendRecommender";
import { Block, DayEvent } from "@/lib/types";

interface DashboardProps {
  blocks: Block[];
  events: DayEvent[];
  onBlocksChange: (blocks: Block[]) => void;
  onBlockClick: (id: string | null) => void;
}

export default function Dashboard({
  blocks,
  events,
  onBlocksChange,
  onBlockClick,
}: DashboardProps) {
  const upcomingEvents = [...events]
    .filter(e => new Date(e.date) >= new Date(new Date().setHours(0,0,0,0)))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Main Content: Routine View */}
      <div className="lg:col-span-8 space-y-8">
        <div className="bg-white border border-slate-100 rounded-[40px] p-2 overflow-hidden shadow-sm">
          <DualView
            blocks={blocks}
            onBlocksChange={onBlocksChange}
            onBlockClick={onBlockClick}
          />
        </div>
      </div>

      {/* Sidebar: Recommendation & Events */}
      <div className="lg:col-span-4 space-y-6">
        <WeekendRecommender events={events} />

        <div className="bg-slate-50 border border-slate-100 rounded-[32px] p-8 space-y-6">
          <header className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-xl shadow-sm border border-slate-100">
              📅
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 tracking-tight">다가오는 일정</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upcoming Events</p>
            </div>
          </header>

          <div className="space-y-3">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((event, idx) => {
                const colors = [
                  "bg-[#FFECE8] text-[#FF8A7A]",
                  "bg-[#FFFDF0] text-[#D4AF37]",
                  "bg-[#E8F7F2] text-[#4ED0A6]",
                  "bg-[#EEF2FF] text-[#6366F1]",
                ];
                const colorClass = colors[idx % colors.length];

                return (
                  <div key={event.id} className="flex items-center gap-4 bg-white p-3 rounded-2xl border border-slate-100 group hover:border-slate-200 transition-all">
                    <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 shadow-sm ${colorClass.split(' ')[0]}`}>
                      <span className="text-[8px] font-black uppercase leading-none opacity-60">
                        {new Date(event.date).getMonth() + 1}월
                      </span>
                      <span className="text-sm font-black leading-none mt-1">
                        {new Date(event.date).getDate()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-black text-slate-800 truncate">{event.title}</h4>
                      <p className={`text-[8px] font-black uppercase tracking-widest mt-0.5 ${colorClass.split(' ')[1]}`}>
                        {event.type}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white border border-slate-100 rounded-2xl p-6 text-center">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">일정이 없어요 😴</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
