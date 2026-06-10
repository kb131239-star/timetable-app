"use client";

import React from "react";
import type { Block } from "@/lib/types";
import { CATEGORY_COLORS } from "@/lib/constants";

interface Props {
  blocks: Block[];
  onBlockClick: (id: string) => void;
}

function minToTimeStr(min: number): string {
  const h = Math.floor(min / 60) % 24;
  return `${h.toString().padStart(2, "0")}:00`;
}

export default function TimelineTimetable({ blocks, onBlockClick }: Props) {
  if (blocks.length === 0) return null;

  // 수면 블록 또는 전체 블록 중 가장 빠른 시작 시간 찾기
  const startMin = Math.min(...blocks.map((b) => b.startMin));
  const endMin = Math.max(...blocks.map((b) => (b.startMin + b.durationMin)));
  
  const startHour = Math.floor(startMin / 60);
  const endHour = Math.ceil(endMin / 60);
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);

  const HOUR_HEIGHT = 48;

  return (
    <div className="relative bg-slate-900/50 rounded-3xl border border-slate-800 p-6 overflow-hidden">
      <div className="relative" style={{ height: hours.length * HOUR_HEIGHT }}>
        {/* Hour Grid Lines */}
        {hours.map((h, i) => (
          <div
            key={h}
            className="absolute w-full flex items-center border-t border-slate-800/50"
            style={{ top: i * HOUR_HEIGHT, height: HOUR_HEIGHT }}
          >
            <span className="absolute -left-2 text-[10px] font-bold text-slate-600 w-10 text-right pr-2">
              {h % 24 === 0 ? "00:00" : `${(h % 24).toString().padStart(2, "0")}:00`}
            </span>
          </div>
        ))}

        {/* Blocks */}
        {blocks.map((block) => {
          const top = ((block.startMin - startHour * 60) / 60) * HOUR_HEIGHT;
          const height = (block.durationMin / 60) * HOUR_HEIGHT;
          const color = CATEGORY_COLORS[block.category];
          
          // 단순한 겹침 감지 (시작 시간이 같으면 오프셋)
          const isOverlappingStart = blocks.some(b => b.id !== block.id && b.startMin === block.startMin && b.id < block.id);

          return (
            <button
              key={block.id}
              onClick={() => onBlockClick(block.id)}
              className={`absolute left-10 right-0 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700/80 transition-all text-left flex group overflow-hidden ${
                isOverlappingStart ? "ml-12" : ""
              } ${block.completed ? "opacity-60" : ""}`}
              style={{ top, height, zIndex: 10 }}
            >
              <div className="w-1 h-full shrink-0" style={{ backgroundColor: color }} />
              <div className="p-2 flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-slate-900 text-slate-400 uppercase tracking-tighter">
                      {block.category}
                    </span>
                    {block.completed && (
                      <span className="text-emerald-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                      </span>
                    )}
                  </div>
                  <h4 className={`text-xs font-bold text-slate-200 truncate ${block.completed ? "line-through text-slate-500" : ""}`}>
                    {block.label}
                  </h4>
                </div>
                
                {block.todos && block.todos.length > 0 && (
                  <div className="text-[9px] font-bold text-slate-500 flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/></svg>
                    {block.todos.filter(t => t.done).length}/{block.todos.length}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
