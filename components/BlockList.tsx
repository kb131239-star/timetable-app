"use client";

import React from "react";
import type { Block } from "@/lib/types";
import { CATEGORY_COLORS, CATEGORY_BG_COLORS } from "@/lib/constants";

interface Props {
  blocks: Block[];
}

function minToTimeStr(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export default function BlockList({ blocks }: Props) {
  // 시작 시간 순 정렬 (단, 수면이 가장 먼저 오도록 할 수도 있지만 일단 순수 시간순)
  const sorted = [...blocks].sort((a, b) => a.startMin - b.startMin);

  return (
    <div className="space-y-2">
      {sorted.map((block) => {
        const color = CATEGORY_COLORS[block.category];
        const bgColor = CATEGORY_BG_COLORS[block.category];
        const endMin = (block.startMin + block.durationMin) % 1440;

        return (
          <div
            key={block.id}
            className={`flex items-center gap-4 p-3 rounded-2xl border transition-all ${
              block.overlapping ? "border-rose-200 bg-rose-50/30" : "border-slate-50 bg-white"
            }`}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: bgColor }}
            >
              <span className="text-lg" style={{ color: color }}>
                {getEmoji(block.category)}
              </span>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 truncate">{block.label}</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase tracking-tight">
                  {block.durationMin}min
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <span>{minToTimeStr(block.startMin)}</span>
                <span>→</span>
                <span>{minToTimeStr(block.startMin + block.durationMin)}</span>
              </div>
            </div>

            {block.overlapping && (
              <div className="text-rose-500 animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function getEmoji(category: string): string {
  switch (category) {
    case "sleep": return "🌙";
    case "study": return "📚";
    case "meal": return "🍽️";
    case "exercise": return "🏃";
    case "commute": return "🚗";
    case "hobby": return "🎨";
    case "free": return "✨";
    default: return "📅";
  }
}
