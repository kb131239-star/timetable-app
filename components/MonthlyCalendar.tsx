"use client";

import React, { useState } from "react";
import { DayEvent, EventType } from "@/lib/types";

interface MonthlyCalendarProps {
  month: string; // "YYYY-MM"
  events: DayEvent[];
  onChange: (events: DayEvent[]) => void;
  onNext: () => void;
}

export default function MonthlyCalendar({ month, events, onChange, onNext }: MonthlyCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<EventType>("other");

  const [year, monthNum] = month.split("-").map(Number);
  const firstDay = new Date(year, monthNum - 1, 1).getDay();
  const daysInMonth = new Date(year, monthNum, 0).getDate();

  const days = Array.from({ length: 42 }, (_, i) => {
    const day = i - firstDay + 1;
    if (day > 0 && day <= daysInMonth) {
      return {
        day,
        date: `${year}-${String(monthNum).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
        isCurrentMonth: true,
      };
    }
    return { day: 0, date: "", isCurrentMonth: false };
  });

  const handleAddEvent = () => {
    if (!selectedDate || !newTitle.trim()) return;
    const newEvent: DayEvent = {
      id: Math.random().toString(36).substr(2, 9),
      date: selectedDate,
      title: newTitle,
      type: newType,
    };
    onChange([...events, newEvent]);
    setNewTitle("");
    setSelectedDate(null);
  };

  const handleDeleteEvent = (id: string) => {
    onChange(events.filter((e) => e.id !== id));
  };

  const getEventsForDate = (date: string) => events.filter((e) => e.date === date);

  const getTypeStyle = (type: EventType) => {
    switch (type) {
      case "exam": return "bg-[#FFECE8] text-[#FF8A7A]";
      case "appointment": return "bg-[#EEF2FF] text-[#6366F1]";
      case "holiday": return "bg-[#E8F7F2] text-[#4ED0A6]";
      default: return "bg-slate-50 text-slate-400";
    }
  };

  return (
    <div className="space-y-10">
      <div className="text-center space-y-2">
        <span className="text-4xl">🗓️</span>
        <h2 className="text-xl font-black text-slate-800 tracking-tight">{year}년 {monthNum}월의 조각들</h2>
        <p className="text-xs text-slate-400 font-bold">중요한 날들을 미리 표시해 두어요</p>
      </div>

      <div className="grid grid-cols-7 gap-px bg-slate-100 border border-slate-100 rounded-[32px] overflow-hidden shadow-sm">
        {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
          <div key={d} className="bg-slate-50/50 p-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {d}
          </div>
        ))}
        {days.map((d, i) => {
          if (d.day === 0 && i >= daysInMonth + firstDay) return null;
          const dateEvents = getEventsForDate(d.date);
          const isToday = d.date === new Date().toISOString().split("T")[0];

          return (
            <div
              key={i}
              onClick={() => d.isCurrentMonth && setSelectedDate(d.date)}
              className={`min-h-[90px] p-2 transition-all cursor-pointer relative ${
                d.isCurrentMonth ? "bg-white hover:bg-slate-50/50" : "bg-slate-50/20 opacity-20 pointer-events-none"
              } ${isToday ? "ring-2 ring-inset ring-slate-800/10 bg-slate-50/30" : ""}`}
            >
              <span className={`text-[10px] font-black ${isToday ? "text-slate-900" : "text-slate-300"}`}>
                {d.day || ""}
              </span>
              <div className="mt-1.5 space-y-1">
                {dateEvents.slice(0, 2).map((e) => (
                  <div key={e.id} className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold truncate leading-tight ${getTypeStyle(e.type)}`}>
                    {e.title}
                  </div>
                ))}
                {dateEvents.length > 2 && (
                  <div className="text-[9px] font-black text-slate-300 px-1.5">+{dateEvents.length - 2}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedDate && (
        <div className="bg-slate-50 rounded-[32px] p-8 space-y-6 animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-800">{selectedDate} 일정 추가</h3>
            <button onClick={() => setSelectedDate(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
              <span className="text-[10px] font-black uppercase tracking-widest">Close</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 gap-2">
            {getEventsForDate(selectedDate).map((e) => (
              <div key={e.id} className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-slate-100 group">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${getTypeStyle(e.type).split(' ')[0]}`} />
                  <span className="text-xs font-bold text-slate-600">{e.title}</span>
                </div>
                <button onClick={(e_stop) => { e_stop.stopPropagation(); handleDeleteEvent(e.id); }} className="text-[10px] font-black text-slate-300 hover:text-[#FF8A7A] uppercase tracking-widest transition-colors">
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="무슨 날인가요?"
              className="flex-1 cute-input !text-sm"
              onKeyDown={(e) => e.key === "Enter" && handleAddEvent()}
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as EventType)}
              className="bg-white border border-slate-100 rounded-2xl px-4 py-3 text-sm text-slate-600 font-bold outline-none"
            >
              <option value="exam">시험</option>
              <option value="appointment">약속</option>
              <option value="holiday">휴일</option>
              <option value="other">기타</option>
            </select>
            <button
              onClick={handleAddEvent}
              className="btn-cute-primary !py-3 px-8 text-sm"
            >
              추가
            </button>
          </div>
        </div>
      )}

      <button
        onClick={onNext}
        className="btn-cute-primary w-full py-4 bg-slate-900 text-white"
      >
        모든 준비 끝! 대시보드로 🚀
      </button>
    </div>
  );
}
