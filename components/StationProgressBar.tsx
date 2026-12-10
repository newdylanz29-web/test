"use client";

import React from "react";
import Link from "next/link";
import {
  getLandmarkName,
  LANDMARKS,
  type LandmarkSlug,
  type Language,
} from "@/data/landmarks";

interface StationProgressBarProps {
  activeSlug: LandmarkSlug;
  lang: Language;
  accentColor: string;
  mode: "scroll" | "link";
  onSelect?: (slug: LandmarkSlug) => void;
  className?: string;
}

/**
 * 6-station connected circular progress bar (6 điểm tròn nối nhau)
 * indicating which heritage landmark (01–06) the visitor is currently exploring.
 */
export function StationProgressBar({
  activeSlug,
  lang,
  accentColor,
  mode,
  onSelect,
  className = "",
}: StationProgressBarProps) {
  const activeIdx = Math.max(
    0,
    LANDMARKS.findIndex((item) => item.slug === activeSlug)
  );
  const activeLandmark = LANDMARKS[activeIdx] ?? LANDMARKS[0];
  const activeShortName = getLandmarkName(activeLandmark, lang).replace(
    /^\d+\.\s*/,
    ""
  );
  const fillPercent = (activeIdx / (LANDMARKS.length - 1)) * 100;

  const labelStation =
    lang === "en"
      ? `Stop 0${activeLandmark.order} / 06`
      : lang === "hmong"
      ? `Chaw 0${activeLandmark.order} / 06`
      : `Trạm 0${activeLandmark.order} / 06`;

  return (
    <div
      aria-label="Heritage journey 6-station progress"
      className={`rounded-2xl border border-white/15 bg-white/[0.08] px-3.5 py-3 shadow-lg backdrop-blur-md sm:px-5 sm:py-3.5 ${className}`}
    >
      {/* Top summary row */}
      <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
        <span
          style={{ color: accentColor }}
          className="font-mono font-bold uppercase tracking-[0.12em]"
        >
          {labelStation}
        </span>
        <span className="truncate font-semibold text-[#F5F3EE]">
          {activeShortName}
        </span>
      </div>

      {/* 6 Connected Circular Nodes */}
      <div className="relative flex items-center justify-between">
        {/* Background connecting rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 right-4 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-white/16"
        />

        {/* Animated active connecting rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 right-4 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full"
        >
          <div
            style={{
              width: `${fillPercent}%`,
              backgroundColor: accentColor,
              boxShadow: `0 0 10px ${accentColor}`,
            }}
            className="h-full rounded-full transition-all duration-500 ease-out"
          />
        </div>

        {LANDMARKS.map((item, idx) => {
          const isCurrent = item.slug === activeSlug;
          const isPassed = idx < activeIdx;
          const shortTitle = getLandmarkName(item, lang).replace(/^\d+\.\s*/, "");

          const nodeVisual = (
            <div className="flex flex-col items-center gap-1">
              <span
                style={
                  isCurrent
                    ? {
                        backgroundColor: accentColor,
                        borderColor: "#FFFFFF",
                        color: "#111815",
                        boxShadow: `0 0 0 4px ${accentColor}38, 0 0 16px ${accentColor}90`,
                      }
                    : isPassed
                    ? {
                        backgroundColor: `${accentColor}45`,
                        borderColor: accentColor,
                        color: "#F5F3EE",
                      }
                    : undefined
                }
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-[11px] font-bold transition-all duration-300 sm:h-9 sm:w-9 sm:text-xs ${
                  isCurrent
                    ? "scale-110"
                    : isPassed
                    ? ""
                    : "border-white/28 bg-[#121D18] text-[#F5F3EE]/70 group-hover:border-white/60 group-hover:text-white"
                }`}
              >
                0{item.order}
              </span>
              <span
                className={`hidden max-w-[92px] truncate text-[10px] font-medium transition-colors lg:block ${
                  isCurrent
                    ? "font-semibold text-white"
                    : "text-[#F5F3EE]/58 group-hover:text-[#F5F3EE]/90"
                }`}
              >
                {shortTitle}
              </span>
            </div>
          );

          if (mode === "link") {
            return (
              <Link
                key={item.slug}
                href={`/di-tich/${item.slug}`}
                id={`station-node-${item.slug}`}
                title={shortTitle}
                aria-current={isCurrent ? "step" : undefined}
                className="group flex min-h-[44px] items-center justify-center px-0.5 focus:outline-none"
              >
                {nodeVisual}
              </Link>
            );
          }

          return (
            <button
              key={item.slug}
              type="button"
              id={`station-node-${item.slug}`}
              onClick={() => onSelect?.(item.slug)}
              title={shortTitle}
              aria-current={isCurrent ? "step" : undefined}
              className="group flex min-h-[44px] cursor-pointer items-center justify-center px-0.5 focus:outline-none"
            >
              {nodeVisual}
            </button>
          );
        })}
      </div>
    </div>
  );
}
