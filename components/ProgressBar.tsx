"use client";

import React from "react";
import type { Block } from "@/lib/types";

interface Props {
  blocks: Block[];
}

export default function ProgressBar({ blocks }: Props) {
  if (blocks.length === 0) return null;

  const completedCount = blocks.filter((b) => b.completed).length;
  const progress = Math.round((completedCount / blocks.length) * 100);

  return (
    <div className="w-full bg-slate-900 border-b border-slate-800">
      <div className="h-[6px] w-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-1000 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="max-w-7xl mx-auto px-6 py-1.5 flex justify-between items-center">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Daily Achievement
        </span>
        <span className="text-xs font-black text-indigo-400">
          {progress === 0 ? "아직 시작 전" : `${progress}% COMPLETED`}
        </span>
      </div>
    </div>
  );
}
