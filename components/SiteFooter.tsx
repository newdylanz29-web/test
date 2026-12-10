"use client";

import React from "react";
import { BrocadeDivider } from "@/components/BrocadeDivider";
import { getUiCopy } from "@/data/i18n";
import type { Language } from "@/data/landmarks";

interface SiteFooterProps {
  lang?: Language;
  variant?: "dark" | "paper";
  accentColor?: string;
  className?: string;
}

export function SiteFooter({
  lang = "vi",
  variant = "dark",
  accentColor = "#EAB308",
  className = "",
}: SiteFooterProps) {
  const t = getUiCopy(lang);
  const isPaper = variant === "paper";

  return (
    <footer className={`mt-14 pt-2 text-center ${className}`}>
      <BrocadeDivider variant={variant} height={14} className="mb-6 opacity-90" />

      <div className="space-y-1.5 px-2 pb-2">
        <p
          className={`text-sm font-bold tracking-tight ${
            isPaper ? "text-[#5C1D16]" : "text-[#F5F3EE]"
          }`}
        >
          {isPaper
            ? "Dự án Gian hàng STEM Khối 12 — Trường THCS & THPT Yên Minh"
            : t.footerCredit}
        </p>

        {!isPaper && (
          <p className="text-xs text-[#F5F3EE]/62">{t.footerSub}</p>
        )}

        <div
          className={`mx-auto mt-3 max-w-2xl space-y-1 border-t pt-3 text-xs leading-relaxed ${
            isPaper
              ? "border-[#5C1D16]/14 text-[#7A352A]"
              : "border-white/10 text-[#F5F3EE]/76"
          }`}
        >
          <p className="font-semibold">
            <span>Design &amp; Code: </span>
            <span
              style={{ color: isPaper ? "#5C1D16" : accentColor }}
              className="font-bold"
            >
              Lưu Duy Lâm
            </span>
          </p>

          <p className={isPaper ? "text-[#5C3A31]" : "text-[#F5F3EE]/72"}>
            <span className="font-semibold">Voiceover: </span>
            <span>
              Đào Yến Như (VI) • Trần Trung Kiên (EN) • Mai &amp; Dua (Hmong)
            </span>
          </p>

          <p
            className={`pt-0.5 font-mono text-[11px] font-medium ${
              isPaper ? "text-[#7A352A]/80" : "text-[#F5F3EE]/56"
            }`}
          >
            © 2026 Lưu Duy Lâm
          </p>
        </div>
      </div>
    </footer>
  );
}
