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

        <p
          className={`pt-1.5 text-xs font-semibold tracking-wide ${
            isPaper ? "text-[#7A352A]" : "text-[#F5F3EE]/78"
          }`}
        >
          <span>Credit </span>
          <span
            style={{ color: isPaper ? "#5C1D16" : accentColor }}
            className="font-bold"
          >
            by Duy Lâm 12A1
          </span>
        </p>
      </div>
    </footer>
  );
}
