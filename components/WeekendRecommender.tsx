"use client";

import React, { useState, useEffect } from "react";
import { DayEvent, ActivityPlace } from "@/lib/types";
import { NAJU_ACTIVITIES } from "@/lib/places";

interface WeekendRecommenderProps {
  events: DayEvent[];
}

export default function WeekendRecommender({ events }: WeekendRecommenderProps) {
  const [loading, setLoading] = useState(true);
  const [recommendation, setRecommendation] = useState<{
    message: string;
    places: ActivityPlace[];
  } | null>(null);

  useEffect(() => {
    async function fetchRecommendation() {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1200));

      try {
        const hasExam = events.some(e => e.type === "exam");
        const hasAppointments = events.some(e => e.type === "appointment");

        let message = "이번 주말은 나주에서 여유로운 시간을 보내보세요!";
        let selectedPlaces: ActivityPlace[] = [];

        if (hasExam) {
          message = "시험 준비로 고생하셨네요! 이번 주말은 조용히 쉴 수 있는 곳을 추천해요 🌿";
          selectedPlaces = NAJU_ACTIVITIES.filter(p => p.tags.includes("relaxing")).slice(0, 3);
        } else if (hasAppointments) {
          message = "바쁜 주중을 보내셨군요! 주말에는 탁 트인 야외에서 기분 전환을 해보세요 ☀️";
          selectedPlaces = NAJU_ACTIVITIES.filter(p => p.tags.includes("outdoor")).slice(0, 3);
        } else {
          message = "특별한 일정이 없는 평화로운 주말이네요. 나주의 랜드마크를 방문해 볼까요? 📸";
          selectedPlaces = [
            NAJU_ACTIVITIES.find(p => p.type === "landmark")!,
            NAJU_ACTIVITIES.find(p => p.type === "cafe")!,
            NAJU_ACTIVITIES.find(p => p.type === "outdoor")!,
          ].filter(Boolean);
        }

        setRecommendation({ message, places: selectedPlaces });
      } catch (error) {
        setRecommendation({
          message: "나주의 멋진 장소들을 확인해보세요! ✨",
          places: NAJU_ACTIVITIES.slice(0, 3)
        });
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendation();
  }, [events]);

  if (loading) {
    return (
      <div className="bg-slate-50/50 border border-slate-100 rounded-[32px] p-8 flex flex-col items-center justify-center space-y-4 animate-pulse">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
        <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.2em]">Curating for you...</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 border border-slate-100 rounded-[32px] p-8 space-y-6">
      <header className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-xl shadow-sm border border-slate-100">
          🤖
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-800 tracking-tight">AI 주말 가이드</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Weekend Curator</p>
        </div>
      </header>

      <p className="text-xs text-slate-500 leading-relaxed font-medium italic">
        "{recommendation?.message}"
      </p>

      <div className="grid grid-cols-1 gap-3">
        {recommendation?.places.map((place, idx) => {
          const badgeClass = idx % 3 === 0 ? "badge-peach" : idx % 3 === 1 ? "badge-honey" : "badge-mint";
          return (
            <div key={place.placeId} className="bg-white border border-slate-100 p-4 rounded-2xl hover:scale-[1.02] transition-transform shadow-sm group">
              <div className="flex justify-between items-start mb-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-slate-800 text-xs">{place.name}</h4>
                    <span className={badgeClass}>{place.type}</span>
                  </div>
                  <p className="text-[9px] font-bold text-slate-300 uppercase tracking-tighter">{place.address}</p>
                </div>
                {place.rating && (
                  <div className="flex items-center gap-0.5">
                    <span className="text-amber-400 text-[10px]">★</span>
                    <span className="text-[10px] font-black text-slate-400">{place.rating}</span>
                  </div>
                )}
              </div>
              
              <div className="flex flex-wrap gap-1 mt-3">
                {place.tags.map(tag => (
                  <span key={tag} className="text-[8px] font-black text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md uppercase">
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-50">
                <span className="text-[9px] font-black text-slate-300">🕒 {place.hours}</span>
                <a
                  href={`https://www.google.com/maps/place/?q=place_id:${place.placeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9px] font-black text-slate-800 hover:underline underline-offset-4 decoration-2"
                >
                  MAP VIEW →
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
