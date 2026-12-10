"use client";

import React, { useId } from "react";

interface BrocadeDividerProps {
  variant?: "dark" | "paper";
  height?: number;
  className?: string;
}

/**
 * Traditional Hmong geometric brocade (thổ cẩm) divider rendered as a razor-thin
 * repeating SVG pattern: nested diamonds (hình thoi), sawtooth zigzags (răng cưa),
 * and woven dots in deep crimson red, indigo, and turmeric gold.
 */
export function BrocadeDivider({
  variant = "dark",
  height = 14,
  className = "",
}: BrocadeDividerProps) {
  const rawId = useId();
  const patternId = `brocade-${rawId.replace(/:/g, "")}`;

  const colors =
    variant === "paper"
      ? {
          crimson: "#8F2420",
          indigo: "#1E3A5F",
          turmeric: "#C88A19",
          line: "rgba(92, 29, 22, 0.22)",
        }
      : {
          crimson: "#C84B47",
          indigo: "#4F7CAC",
          turmeric: "#EAB308",
          line: "rgba(255, 255, 255, 0.16)",
        };

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden select-none ${className}`}
      style={{ height }}
    >
      <svg
        width="100%"
        height={height}
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <defs>
          <pattern
            id={patternId}
            width="44"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            {/* Top & bottom subtle woven threads */}
            <line
              x1="0"
              y1="1.2"
              x2="44"
              y2="1.2"
              stroke={colors.line}
              strokeWidth="0.8"
            />
            <line
              x1="0"
              y1="14.8"
              x2="44"
              y2="14.8"
              stroke={colors.line}
              strokeWidth="0.8"
            />

            {/* Indigo sawtooth zigzag running across */}
            <polyline
              points="0,8 5.5,3.2 11,8 16.5,12.8 22,8 27.5,3.2 33,8 38.5,12.8 44,8"
              fill="none"
              stroke={colors.indigo}
              strokeWidth="1.05"
              strokeLinejoin="miter"
              opacity={variant === "paper" ? 0.85 : 0.72}
            />

            {/* Crimson outer brocade diamond centered at x=11 */}
            <polygon
              points="11,2.6 16.2,8 11,13.4 5.8,8"
              fill="none"
              stroke={colors.crimson}
              strokeWidth="1.2"
            />
            {/* Turmeric inner diamond */}
            <polygon
              points="11,5.3 13.5,8 11,10.7 8.5,8"
              fill={colors.turmeric}
              opacity={variant === "paper" ? 0.92 : 0.9}
            />

            {/* Alternating turmeric outer diamond centered at x=33 */}
            <polygon
              points="33,2.8 38,8 33,13.2 28,8"
              fill="none"
              stroke={colors.turmeric}
              strokeWidth="1.15"
              opacity={variant === "paper" ? 0.95 : 0.88}
            />
            {/* Crimson center knot */}
            <polygon
              points="33,5.6 35.3,8 33,10.4 30.7,8"
              fill={colors.crimson}
            />

            {/* Woven junction beads */}
            <circle cx="0" cy="8" r="1.25" fill={colors.turmeric} />
            <circle cx="22" cy="8" r="1.35" fill={colors.crimson} />
            <circle cx="44" cy="8" r="1.25" fill={colors.turmeric} />
          </pattern>
        </defs>
        <rect width="100%" height={height} fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
