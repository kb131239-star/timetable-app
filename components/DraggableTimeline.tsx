"use client";

import React, { useState, useEffect } from "react";
import { motion, Reorder } from "framer-motion";
import type { Block } from "@/lib/types";

interface Props {
  blocks: Block[];
  onBlocksChange: (blocks: Block[]) => void;
  onBlockClick: (id: string) => void;
}

function minToTimeStr(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export default function DraggableTimeline({ blocks, onBlocksChange, onBlockClick }: Props) {
  const [items, setItems] = useState<Block[]>([]);

  useEffect(() => {
    // 시간 순으로 정렬하여 초기값 설정
    setItems([...blocks].sort((a, b) => a.startMin - b.startMin));
  }, [blocks]);

  const handleReorder = (newOrder: Block[]) => {
    // 드래그 후 정렬된 순서대로 시간을 재배치할지, 아니면 순서만 바꿀지 결정 필요
    // 여기서는 순서만 바꾸고, 실제 데이터의 startMin은 유지하되 뷰만 정렬된 상태로 보여줍니다.
    // (만약 시간까지 자동으로 재계산하고 싶다면 여기서 startMin을 업데이트해야 함)
    setItems(newOrder);
    onBlocksChange(newOrder);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "sleep": return "bg-indigo-pastel text-indigo-pastel-text border-indigo-200";
      case "study": return "bg-peach text-peach-text border-peach-text/20";
      case "exercise": return "bg-mint text-mint-text border-mint-text/20";
      case "meal": return "bg-honey text-honey-text border-honey-text/20";
      default: return "bg-slate-50 text-slate-500 border-slate-100";
    }
  };

  return (
    <div className="w-full bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm">
      <div className="flex justify-between items-center mb-6 px-2">
        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Timeline Reorder</h3>
        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Drag to Reorder</span>
      </div>

      <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="space-y-3">
        {items.map((item) => (
          <Reorder.Item
            key={item.id}
            value={item}
            className={`flex items-center gap-4 p-4 rounded-2xl border cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md ${getCategoryColor(item.category)}`}
            whileDrag={{ scale: 1.02, boxShadow: "0 20px 40px rgba(0,0,0,0.06)" }}
            onClick={() => onBlockClick(item.id)}
          >
            <div className="text-[11px] font-black w-14 opacity-60 tracking-tighter">
              {minToTimeStr(item.startMin)}
            </div>
            <div className="flex-1 flex items-center justify-between min-w-0">
              <div className="truncate pr-4">
                <span className="text-[9px] font-black uppercase tracking-widest block opacity-50 mb-0.5">
                  {item.category}
                </span>
                <span className="text-sm font-black truncate block">
                  {item.label}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                 {item.completed && (
                    <span className="w-5 h-5 bg-white/50 rounded-full flex items-center justify-center text-[10px]">
                      ✅
                    </span>
                 )}
                 <span className="text-slate-300 font-black opacity-30">☰</span>
              </div>
            </div>
          </Reorder.Item>
        ))}
      </Reorder.Group>

      {items.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">No blocks available</p>
        </div>
      )}
    </div>
  );
}
