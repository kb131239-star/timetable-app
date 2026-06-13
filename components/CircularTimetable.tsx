"use client";

import React, { useRef, useCallback, useState } from "react";
import type { Block } from "@/lib/types";
import { CATEGORY_COLORS, CATEGORY_BG_COLORS, CATEGORY_LABELS } from "@/lib/constants";

interface Props {
  blocks: Block[];
  onBlocksChange: (blocks: Block[]) => void;
}

const CX = 250;
const CY = 250;
const OUTER_R = 210;
const INNER_R = 100;
const TICK_LABEL_R = 232;

function minToRad(min: number): number {
  return (min / 1440) * 2 * Math.PI - Math.PI / 2;
}

function polarToXY(rad: number, r: number): [number, number] {
  return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)];
}

function xyToMin(x: number, y: number): number {
  const dx = x - CX;
  const dy = y - CY;
  let angle = Math.atan2(dy, dx) + Math.PI / 2;
  if (angle < 0) angle += 2 * Math.PI;
  const min = Math.round((angle / (2 * Math.PI)) * 1440);
  return min % 1440;
}

function blockArcs(
  startMin: number,
  durationMin: number,
  outerR: number,
  innerR: number
): string[] {
  const endMin = startMin + durationMin;
  if (endMin <= 1440) {
    return [arcPath(startMin, endMin, outerR, innerR)];
  }
  return [
    arcPath(startMin, 1440, outerR, innerR),
    arcPath(0, endMin - 1440, outerR, innerR),
  ];
}

function arcPath(
  startMin: number,
  endMin: number,
  outerR: number,
  innerR: number
): string {
  const clampedEnd = endMin - startMin < 1 ? startMin + 1 : endMin;
  const startRad = minToRad(startMin);
  const endRad = minToRad(clampedEnd);
  const largeArc = clampedEnd - startMin > 720 ? 1 : 0;

  const [ox1, oy1] = polarToXY(startRad, outerR);
  const [ox2, oy2] = polarToXY(endRad, outerR);
  const [ix1, iy1] = polarToXY(endRad, innerR);
  const [ix2, iy2] = polarToXY(startRad, innerR);

  return [
    `M ${ox1} ${oy1}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${ox2} ${oy2}`,
    `L ${ix1} ${iy1}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2}`,
    "Z",
  ].join(" ");
}

function blockMidMin(b: Block): number {
  return (b.startMin + b.durationMin / 2) % 1440;
}

function labelPos(b: Block): [number, number] {
  const mid = blockMidMin(b);
  const r = (OUTER_R + INNER_R) / 2;
  return polarToXY(minToRad(mid), r);
}

const HOUR_TICKS = Array.from({ length: 24 }, (_, h) => h);

export default function CircularTimetable({ blocks, onBlocksChange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const dragRef = useRef<{
    blockId: string;
    offsetMin: number;
  } | null>(null);

  const getSVGPoint = useCallback(
    (clientX: number, clientY: number): [number, number] => {
      const svg = svgRef.current;
      if (!svg) return [clientX, clientY];
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const svgP = pt.matrixTransform(svg.getScreenCTM()!.inverse());
      return [svgP.x, svgP.y];
    },
    []
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, blockId: string) => {
      e.preventDefault();
      const [sx, sy] = getSVGPoint(e.clientX, e.clientY);
      const cursorMin = xyToMin(sx, sy);
      const block = blocks.find((b) => b.id === blockId)!;
      let offset = cursorMin - block.startMin;
      if (offset > 720) offset -= 1440;
      if (offset < -720) offset += 1440;
      dragRef.current = { blockId, offsetMin: offset };
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    [blocks, getSVGPoint]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current) return;
      dragRef.current.hasMoved = true;
      const [sx, sy] = getSVGPoint(e.clientX, e.clientY);
      const cursorMin = xyToMin(sx, sy);
      let newStart = cursorMin - dragRef.current.offsetMin;
      newStart = Math.round(newStart / 30) * 30;
      newStart = ((newStart % 1440) + 1440) % 1440;

      onBlocksChange(
        blocks.map((b) =>
          b.id === dragRef.current!.blockId
            ? { ...b, startMin: newStart }
            : b
        )
      );
    },
    [blocks, getSVGPoint, onBlocksChange]
  );

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (dragRef.current && !dragRef.current.hasMoved) {
      onBlockClick(dragRef.current.blockId);
    }
    dragRef.current = null;
  }, [onBlockClick]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[480px]">
        <svg
          ref={svgRef}
          viewBox="0 0 500 500"
          className="w-full h-auto touch-none select-none drop-shadow-2xl"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            handlePointerUp();
            setHoverId(null);
          }}
        >
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background circles */}
          <circle cx={CX} cy={CY} r={OUTER_R + 8} fill="#F8FAFC" />
          <circle cx={CX} cy={CY} r={OUTER_R} fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
          <circle cx={CX} cy={CY} r={INNER_R} fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />

          {/* Hour ticks */}
          {HOUR_TICKS.map((h) => {
            const rad = minToRad(h * 60);
            const [x1, y1] = polarToXY(rad, INNER_R);
            const [x2, y2] = polarToXY(rad, OUTER_R);
            const isMajor = h % 6 === 0;
            return (
              <line
                key={h}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={isMajor ? "#CBD5E1" : "#F1F5F9"}
                strokeWidth={isMajor ? 1.5 : 1}
              />
            );
          })}

          {/* Hour labels */}
          {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => {
            const rad = minToRad(h * 60);
            const [lx, ly] = polarToXY(rad, TICK_LABEL_R);
            return (
              <text
                key={h}
                x={lx} y={ly}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="12"
                fontWeight="500"
                fill="#94A3B8"
              >
                {h}h
              </text>
            );
          })}

          {/* Blocks */}
          {blocks.map((block) => {
            const paths = blockArcs(
              block.startMin,
              block.durationMin,
              OUTER_R - 1,
              INNER_R + 1
            );
            const isHovered = hoverId === block.id || dragRef.current?.blockId === block.id;
            const color = CATEGORY_COLORS[block.category];
            const bgColor = CATEGORY_BG_COLORS[block.category];
            const [lx, ly] = labelPos(block);
            const showLabel = block.durationMin >= 40;

            return (
              <g
                key={block.id}
                style={{ cursor: "grab" }}
                onPointerDown={(e) => handlePointerDown(e, block.id)}
                onMouseEnter={() => setHoverId(block.id)}
                onMouseLeave={() => setHoverId(null)}
                className="transition-all duration-300"
              >
                {paths.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill={bgColor}
                    fillOpacity={0.85}
                    stroke={block.overlapping ? "#FDA4AF" : color}
                    strokeWidth="2.5"
                    filter={isHovered ? "url(#glow)" : ""}
                    className={block.overlapping ? "animate-pulse" : ""}
                    style={{ 
                      transition: "all 0.3s ease",
                      boxShadow: isHovered ? `0 0 15px ${color}44` : "none" 
                    }}
                  />
                ))}
                {showLabel && (
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="10"
                    fill={color}
                    fontWeight="700"
                    style={{ pointerEvents: "none" }}
                  >
                    {block.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Center Info */}
          <circle cx={CX} cy={CY} r={INNER_R - 5} fill="white" />
          <text x={CX} y={CY - 10} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1E293B">24 HOURS</text>
          <text x={CX} y={CY + 12} textAnchor="middle" fontSize="11" fontWeight="500" fill="#94A3B8">ROUTINE CHART</text>
        </svg>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {Object.entries(CATEGORY_LABELS).map(([cat, label]) => {
          const color = CATEGORY_COLORS[cat as keyof typeof CATEGORY_LABELS];
          const bgColor = CATEGORY_BG_COLORS[cat as keyof typeof CATEGORY_LABELS];
          return (
            <div
              key={cat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-100 shadow-sm"
              style={{ backgroundColor: bgColor }}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs font-semibold" style={{ color: color }}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
