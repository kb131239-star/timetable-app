"use client";

import React, { useState } from "react";
import type { Block } from "@/lib/types";
import CircularTimetable from "./CircularTimetable";
import TimelineTimetable from "./TimelineTimetable";
import DraggableTimeline from "./DraggableTimeline";

interface Props {
  blocks: Block[];
  onBlocksChange: (blocks: Block[]) => void;
  onBlockClick: (id: string) => void;
}

export default function DualView({ blocks, onBlocksChange, onBlockClick }: Props) {
  const [activeTab, setActiveTab] = useState<"circular" | "timeline" | "list">("circular");

  return (
    <div className="space-y-6">
      {/* Mobile & Desktop Tabs */}
      <div className="flex bg-slate-100/50 p-1.5 rounded-[24px] border border-slate-100 max-w-sm mx-auto sm:mx-0">
        <button
          onClick={() => setActiveTab("circular")}
          className={`flex-1 py-2 rounded-[20px] text-[11px] font-black transition-all ${
            activeTab === "circular" ? "bg-white text-slate-900 shadow-sm border border-slate-100" : "text-slate-400"
          }`}
        >
          원형 뷰
        </button>
        <button
          onClick={() => setActiveTab("timeline")}
          className={`flex-1 py-2 rounded-[20px] text-[11px] font-black transition-all ${
            activeTab === "timeline" ? "bg-white text-slate-900 shadow-sm border border-slate-100" : "text-slate-400"
          }`}
        >
          타임라인 뷰
        </button>
        <button
          onClick={() => setActiveTab("list")}
          className={`flex-1 py-2 rounded-[20px] text-[11px] font-black transition-all ${
            activeTab === "list" ? "bg-white text-slate-900 shadow-sm border border-slate-100" : "text-slate-400"
          }`}
        >
          목록 뷰
        </button>
      </div>

      {/* Content Area */}
      <div className="animate-in fade-in duration-500">
        {/* Circular View */}
        {activeTab === "circular" && (
          <div className="bg-white rounded-[40px] border border-slate-100 p-8 shadow-sm">
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Circular Chart</h3>
               <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-xs">📊</div>
            </div>
            <CircularTimetable blocks={blocks} onBlocksChange={onBlocksChange} onBlockClick={onBlockClick} />
          </div>
        )}

        {/* Timeline View */}
        {activeTab === "timeline" && (
          <div className="bg-white rounded-[40px] border border-slate-100 p-2 overflow-hidden shadow-sm">
            <TimelineTimetable blocks={blocks} onBlockClick={onBlockClick} />
          </div>
        )}

        {/* List View (Draggable) */}
        {activeTab === "list" && (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <DraggableTimeline
              blocks={blocks}
              onBlocksChange={onBlocksChange}
              onBlockClick={onBlockClick}
            />
          </div>
        )}
      </div>
    </div>
  );
}
