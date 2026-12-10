"use client";

import React from "react";
import { motion } from "framer-motion";
import type { Language } from "@/data/landmarks";

interface LanguageOption {
  code: Language;
  badge: string;
  label: string;
  shortLabel: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "vi", badge: "VI", label: "Tiếng Việt", shortLabel: "Tiếng Việt" },
  { code: "en", badge: "EN", label: "English", shortLabel: "English" },
  { code: "hmong", badge: "HMN", label: "Lug Hmoob", shortLabel: "Hmoob" },
];

interface LiquidLanguageSwitcherProps {
  value: Language;
  onChange: (lang: Language) => void;
  accentColor?: string;
  layoutId: string;
  variant?: "hero" | "menu" | "modal";
  idPrefix?: string;
  className?: string;
}

const LIQUID_SPRING = {
  type: "spring" as const,
  stiffness: 350,
  damping: 27,
  mass: 0.85,
};

/**
 * Liquid Glass sliding language switcher (VI | EN | Hmoob).
 * Uses Framer Motion shared-layout spring physics plus layered specular
 * highlights so the active droplet glides smoothly across options.
 */
export function LiquidLanguageSwitcher({
  value,
  onChange,
  accentColor = "#EAB308",
  layoutId,
  variant = "hero",
  idPrefix = "liquid-lang",
  className = "",
}: LiquidLanguageSwitcherProps) {
  if (variant === "modal") {
    return (
      <div
        role="group"
        aria-label="Language switcher"
        className={`liquid-track relative grid grid-cols-3 gap-1.5 rounded-[22px] p-1.5 ${className}`}
      >
        {LANGUAGE_OPTIONS.map((opt) => {
          const isActive = value === opt.code;
          return (
            <motion.button
              key={opt.code}
              type="button"
              id={`${idPrefix}-${opt.code}`}
              onClick={() => onChange(opt.code)}
              aria-pressed={isActive}
              whileTap={{ scale: 0.96 }}
              className={`relative z-10 flex min-h-[58px] flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center transition-colors duration-200 focus:outline-none ${
                isActive
                  ? "text-[#0F1A15]"
                  : "text-[#F5F3EE]/78 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  transition={LIQUID_SPRING}
                  aria-hidden="true"
                  style={{
                    boxShadow: `inset 0 1.5px 1px rgba(255,255,255,0.95), inset 0 -3px 10px ${accentColor}45, 0 8px 22px -4px ${accentColor}65, 0 2px 6px rgba(0,0,0,0.35)`,
                  }}
                  className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl bg-gradient-to-b from-white/95 via-[#F6F4EE]/92 to-[#EDE9DD]/85"
                >
                  <span className="absolute inset-x-2 top-[2px] h-[44%] rounded-full bg-gradient-to-b from-white/90 to-white/0" />
                </motion.span>
              )}

              <span
                style={{
                  color: isActive ? "#0F1A15" : accentColor,
                }}
                className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] opacity-85"
              >
                {opt.badge}
              </span>
              <span className="mt-0.5 text-xs font-bold leading-tight sm:text-[13px]">
                {opt.shortLabel}
              </span>
            </motion.button>
          );
        })}
      </div>
    );
  }

  const isMenu = variant === "menu";

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`liquid-track relative grid grid-cols-3 items-center rounded-full p-1 ${
        isMenu ? "w-full" : "w-full sm:w-auto sm:inline-grid"
      } ${className}`}
    >
      {LANGUAGE_OPTIONS.map((opt) => {
        const isActive = value === opt.code;
        return (
          <motion.button
            key={opt.code}
            type="button"
            id={`${idPrefix}-${opt.code}`}
            onClick={() => onChange(opt.code)}
            aria-pressed={isActive}
            whileTap={{ scale: 0.94 }}
            className={`relative z-10 flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors duration-200 focus:outline-none sm:px-4 sm:text-[13px] ${
              isActive
                ? "text-[#0E1813]"
                : "text-[#F5F3EE]/78 hover:text-white"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={LIQUID_SPRING}
                aria-hidden="true"
                style={{
                  boxShadow: `inset 0 1.5px 1px rgba(255,255,255,0.96), inset 0 -3px 9px ${accentColor}48, 0 6px 20px -4px ${accentColor}75, 0 2px 6px rgba(0,0,0,0.35)`,
                }}
                className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-full bg-gradient-to-b from-white/95 via-[#F6F4EE]/92 to-[#EBE6D8]/85"
              >
                {/* Specular liquid glass highlight */}
                <span className="absolute inset-x-2 top-[2px] h-[46%] rounded-full bg-gradient-to-b from-white/95 to-white/0" />
                {/* Subtle accent refraction glow at bottom edge */}
                <span
                  style={{ backgroundColor: accentColor }}
                  className="absolute inset-x-4 bottom-0 h-[3px] rounded-full opacity-55 blur-[2px]"
                />
              </motion.span>
            )}

            <span className="truncate font-bold tracking-tight">
              {opt.shortLabel}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
