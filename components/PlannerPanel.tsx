"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { Block, TodoItem } from "@/lib/types";
import { CATEGORY_COLORS } from "@/lib/constants";

interface Props {
  block: Block | null;
  onClose: () => void;
  onBlockUpdate: (block: Block) => void;
}

type TimerStatus = "idle" | "running" | "paused" | "finished";

export default function PlannerPanel({ block, onClose, onBlockUpdate }: Props) {
  const [todoText, setTodoText] = useState("");
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerStatus, setTimerStatus] = useState<TimerStatus>("idle");
  const [blink, setBlink] = useState(false);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerStatus === "running" && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((s) => s - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerStatus === "running") {
      setTimerStatus("finished");
      setBlink(true);
      setTimeout(() => setBlink(false), 2000);
      
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("뽀모도로 완료!", { body: `${block?.label} 세션이 끝났습니다.` });
      } else if ("Notification" in window && Notification.permission !== "denied") {
        Notification.requestPermission();
      }
    }
    return () => clearInterval(interval);
  }, [timerStatus, timerSeconds, block]);

  const toggleComplete = () => {
    if (!block) return;
    onBlockUpdate({ ...block, completed: !block.completed });
  };

  const addTodo = () => {
    if (!block || !todoText.trim()) return;
    const newTodo: TodoItem = {
      id: Math.random().toString(36).substr(2, 9),
      text: todoText.trim(),
      done: false,
    };
    onBlockUpdate({
      ...block,
      todos: [...(block.todos || []), newTodo],
    });
    setTodoText("");
  };

  const toggleTodo = (todoId: string) => {
    if (!block) return;
    onBlockUpdate({
      ...block,
      todos: block.todos?.map((t) => (t.id === todoId ? { ...t, done: !t.done } : t)),
    });
  };

  const removeTodo = (todoId: string) => {
    if (!block) return;
    onBlockUpdate({
      ...block,
      todos: block.todos?.filter((t) => t.id !== todoId),
    });
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!block) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />
      <div
        className={`fixed right-0 top-0 h-full w-80 bg-slate-900 border-l border-slate-800 z-50 shadow-2xl flex flex-col transition-all duration-300 transform ${
          blink ? "bg-emerald-900/20" : ""
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                style={{ backgroundColor: CATEGORY_COLORS[block.category] }}
              />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                {block.category}
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
          <h2 className="text-xl font-black text-white leading-tight mb-1">{block.label}</h2>
          <div className="text-xs font-bold text-slate-400">
            {Math.floor(block.startMin / 60).toString().padStart(2, "0")}:{(block.startMin % 60).toString().padStart(2, "0")}
            {" → "}
            {Math.floor((block.startMin + block.durationMin) / 60).toString().padStart(2, "0")}:{(block.startMin + block.durationMin) % 60 === 0 ? "00" : (block.startMin + block.durationMin) % 60}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
          {/* Completion Toggle */}
          <section>
            <button
              onClick={toggleComplete}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                block.completed
                  ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
              }`}
            >
              <span className="text-sm font-bold">블록 완료 표시</span>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                block.completed ? "bg-emerald-500 border-emerald-500" : "border-slate-600"
              }`}>
                {block.completed && <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>}
              </div>
            </button>
          </section>

          {/* Todo List */}
          <section className="space-y-4">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 7v5l3 3"/><circle cx="12" cy="12" r="9"/></svg>
              TO-DO LIST
            </h3>
            <div className="space-y-2">
              {block.todos?.map((todo) => (
                <div
                  key={todo.id}
                  className="flex items-center gap-3 p-3 bg-slate-800/50 border border-slate-800 rounded-xl group"
                >
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`shrink-0 w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                      todo.done ? "bg-indigo-500 border-indigo-500" : "border-slate-600 hover:border-indigo-400"
                    }`}
                  >
                    {todo.done && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>}
                  </button>
                  <span className={`flex-1 text-sm font-medium truncate ${todo.done ? "text-slate-500 line-through" : "text-slate-300"}`}>
                    {todo.text}
                  </span>
                  <button
                    onClick={() => removeTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-rose-500 transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                </div>
              ))}
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="새로운 할 일 추가..."
                value={todoText}
                onChange={(e) => setTodoText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTodo()}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all pr-10"
              />
              <button
                onClick={addTodo}
                className="absolute right-2 top-1.5 w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/20"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              </button>
            </div>
          </section>

          {/* Pomodoro Timer */}
          <section className="space-y-4">
             <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              POMODORO TIMER
            </h3>
            <div className="bg-slate-800/50 border border-slate-700 rounded-3xl p-6 text-center space-y-4">
              <div className="text-4xl font-black text-white tabular-nums tracking-tight">
                {formatTime(timerSeconds)}
              </div>
              
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => { setTimerSeconds(25 * 60); setTimerStatus("idle"); }}
                  className="px-2 py-1 text-[10px] font-bold rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600"
                >
                  25분
                </button>
                <button
                  onClick={() => { setTimerSeconds(50 * 60); setTimerStatus("idle"); }}
                  className="px-2 py-1 text-[10px] font-bold rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600"
                >
                  50분
                </button>
                <button
                  onClick={() => { setTimerSeconds(10 * 60); setTimerStatus("idle"); }}
                  className="px-2 py-1 text-[10px] font-bold rounded-md bg-emerald-900/40 text-emerald-400 hover:bg-emerald-900/60"
                >
                  휴식
                </button>
              </div>

              <div className="flex gap-2">
                {timerStatus !== "running" ? (
                  <button
                    onClick={() => setTimerStatus("running")}
                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-600/20"
                  >
                    시작
                  </button>
                ) : (
                  <button
                    onClick={() => setTimerStatus("paused")}
                    className="flex-1 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-bold shadow-lg shadow-amber-600/20"
                  >
                    일시정지
                  </button>
                )}
                <button
                  onClick={() => { setTimerSeconds(25 * 60); setTimerStatus("idle"); }}
                  className="px-4 py-2.5 rounded-xl bg-slate-700 text-slate-300 text-sm font-bold"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
