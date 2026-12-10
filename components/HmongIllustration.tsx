"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { HmongPhraseId } from "@/data/hmongPhrases";

const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp"] as const;

interface HmongIllustrationProps {
  id: HmongPhraseId;
  alt: string;
  compact?: boolean;
}

/**
 * Curated cultural fallback SVG artwork inspired by Hmong brocade (thổ cẩm)
 * and highland daily life, displayed cleanly with a clear file-placement hint
 * when /images/hmong-basic/[id].{png,jpg,jpeg,webp} is not yet present.
 */
function FallbackArtwork({
  id,
  compact = false,
}: {
  id: HmongPhraseId;
  compact?: boolean;
}) {
  const paletteById: Record<
    HmongPhraseId,
    { bgFrom: string; bgTo: string; accent: string; secondary: string }
  > = {
    "01": { bgFrom: "#15362C", bgTo: "#0E221D", accent: "#34D399", secondary: "#FACC15" },
    "02": { bgFrom: "#2C1E15", bgTo: "#1B120C", accent: "#F59E0B", secondary: "#FDE68A" },
    "03": { bgFrom: "#122F36", bgTo: "#0B1E23", accent: "#38BDF8", secondary: "#BAE6FD" },
    "04": { bgFrom: "#312314", bgTo: "#1E150C", accent: "#FBBF24", secondary: "#FDBA74" },
    "05": { bgFrom: "#2E151B", bgTo: "#1B0D11", accent: "#FB7185", secondary: "#FACC15" },
    "06": { bgFrom: "#1B2838", bgTo: "#111924", accent: "#60A5FA", secondary: "#FCD34D" },
    "07": { bgFrom: "#153429", bgTo: "#0D211A", accent: "#4ADE80", secondary: "#FDE047" },
    "08": { bgFrom: "#113038", bgTo: "#0A1D24", accent: "#38BDF8", secondary: "#FDE047" },
    "09": { bgFrom: "#242830", bgTo: "#16191F", accent: "#F59E0B", secondary: "#34D399" },
    "10": { bgFrom: "#133228", bgTo: "#0B1E18", accent: "#34D399", secondary: "#EAB308" },
  };

  const p = paletteById[id];

  const renderGlyph = () => {
    switch (id) {
      case "01": // Xin chào — greeting hands / sunrise over mountain
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="160" cy="84" r="20" stroke={p.secondary} />
            <path d="M160 50v8M160 110v6M126 84h8M186 84h8M136 60l6 6M178 102l6 6M184 60l-6 6" stroke={p.secondary} />
            <path d="M78 156c24-28 52-42 82-42s58 14 82 42" />
            <path d="M114 156c16-14 31-20 46-20s30 6 46 20" stroke={p.secondary} opacity="0.8" />
          </g>
        );
      case "02": // Cảm ơn — lotus / grateful hands
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M160 58c-16 20-20 42-12 62h24c8-20 4-42-12-62Z" stroke={p.secondary} />
            <path d="M142 120c-22-8-34-24-36-46 20 4 36 16 42 36" />
            <path d="M178 120c22-8 34-24 36-46-20 4-36 16-42 36" />
            <path d="M118 146h84" stroke={p.secondary} />
          </g>
        );
      case "03": // Mời vào nhà uống nước — warm tea cup & stilt roof
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M100 76l60-32 60 32" stroke={p.secondary} />
            <path d="M132 106h56v24c0 14-12 24-28 24s-28-10-28-24v-24Z" />
            <path d="M188 112h12c7 0 12 5 12 11s-5 11-12 11h-12" />
            <path d="M148 94c0-7 6-7 6-14M166 94c0-7 6-7 6-14" stroke={p.secondary} />
          </g>
        );
      case "04": // Mời cùng ăn cơm — rice bowl & chopsticks
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M106 112h108c-2 26-24 44-54 44s-52-18-54-44Z" />
            <path d="M124 112c6-16 18-24 36-24s30 8 36 24" stroke={p.secondary} />
            <path d="M170 60l44 38M156 64l52 38" stroke={p.secondary} />
          </g>
        );
      case "05": // Anh em một nhà — shared highland roof & hearts/stars
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M90 102l70-44 70 44" stroke={p.secondary} />
            <path d="M108 102v52h104v-52" />
            <circle cx="142" cy="116" r="9" />
            <circle cx="178" cy="116" r="9" />
            <path d="M128 148c0-10 8-16 14-16s14 6 14 16M164 148c0-10 8-16 14-16s14 6 14 16" />
          </g>
        );
      case "06": // Tạm biệt & Hẹn gặp lại — winding highland road & horizon
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="160" cy="76" r="18" stroke={p.secondary} />
            <path d="M84 134l42-34 34 24 38-30 38 40" />
            <path d="M144 160c8-18 24-22 16-38" stroke={p.secondary} />
            <path d="M176 160c-4-14-10-20-16-28" stroke={p.secondary} />
          </g>
        );
      case "07": // Chúc sức khỏe & Bình an — highland leaf & protective diamond
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <polygon points="160,48 214,104 160,160 106,104" stroke={p.secondary} opacity="0.85" />
            <path d="M160 132c-22-14-26-38-12-52 10-10 26-8 32 4 6-12 22-14 32-4" opacity="0" />
            <path d="M160 134V74M160 112c-16-4-24-16-24-30 14 0 24 10 24 24M160 104c16-4 24-16 24-30-14 0-24 10-24 24" />
          </g>
        );
      case "08": // Hôm nay trời đẹp quá — radiant sun & gentle clouds
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="182" cy="74" r="18" stroke={p.secondary} />
            <path d="M182 44v7M182 97v7M152 74h7M205 74h7M161 53l5 5M198 90l5 5M203 53l-5 5" stroke={p.secondary} />
            <path d="M98 134h104c11 0 18-7 18-16s-7-16-16-16c-3-13-15-22-28-22-12 0-23 7-27 18-3-2-7-3-11-3-12 0-22 9-22 21 0 10 7 18 18 18" />
          </g>
        );
      case "09": // Bạn đi đâu đấy? — mountain trail & compass
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="160" cy="102" r="44" />
            <polygon points="160,68 172,102 160,136 148,102" stroke={p.secondary} />
            <circle cx="160" cy="102" r="4" fill={p.secondary} />
          </g>
        );
      case "10": // Vùng cao Yên Minh rất đẹp — pine trees & karst hills
        return (
          <g stroke={p.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M74 152l42-48 34 32 42-56 54 72" opacity="0.65" />
            <path d="M126 152v-16m0-48l-18 28h36l-18-28Zm0 18l-22 30h44l-22-30Z" />
            <path d="M192 152v-18m0-56l-20 32h40l-20-32Zm0 20l-24 36h48l-24-36Z" stroke={p.secondary} />
          </g>
        );
    }
  };

  return (
    <div
      style={{
        background: `radial-gradient(circle at 30% 20%, ${p.bgFrom}, ${p.bgTo})`,
      }}
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4"
    >
      {/* Subtle Hmong brocade geometric corner motif */}
      <svg
        viewBox="0 0 320 220"
        className="h-full w-full max-w-[340px]"
        aria-hidden="true"
      >
        {/* Top & bottom traditional diamond brocade border */}
        <g stroke={p.accent} strokeWidth="1.2" opacity="0.28" fill="none">
          {[32, 64, 96, 128, 160, 192, 224, 256, 288].map((x) => (
            <React.Fragment key={x}>
              <polygon points={`${x},12 ${x + 8},20 ${x},28 ${x - 8},20`} />
              <polygon points={`${x},192 ${x + 8},200 ${x},208 ${x - 8},200`} />
            </React.Fragment>
          ))}
        </g>

        {renderGlyph()}
      </svg>

      <span
        className={`absolute bottom-3 left-1/2 max-w-[92%] -translate-x-1/2 truncate rounded-full border border-white/15 bg-black/52 px-3 py-1 font-mono text-[#F5F3EE]/78 backdrop-blur-sm ${
          compact ? "text-[10px]" : "text-[11px]"
        }`}
      >
        {compact
          ? `/images/hmong-basic/${id}.png`
          : `Đặt ảnh tại /images/hmong-basic/${id}.png`}
      </span>
    </div>
  );
}

/**
 * Loads /images/hmong-basic/[id].png with automatic fallback to .jpg -> .jpeg -> .webp,
 * and falls back cleanly to a curated Hmong brocade SVG illustration + placement hint
 * when no custom file is present yet.
 */
export function HmongIllustration({
  id,
  alt,
  compact = false,
}: HmongIllustrationProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const probeFirstAvailable = useCallback(async (signal: AbortSignal) => {
    for (const ext of IMAGE_EXTENSIONS) {
      const candidate = `/images/hmong-basic/${id}.${ext}`;
      try {
        const res = await fetch(candidate, {
          method: "HEAD",
          cache: "no-store",
          signal,
        });
        if (!res.ok) continue;
        const ct = (res.headers.get("content-type") ?? "").toLowerCase();
        if (ct.includes("text/html") || ct.includes("application/xhtml")) {
          continue;
        }
        return candidate;
      } catch {
        if (signal.aborted) return null;
      }
    }
    return null;
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void probeFirstAvailable(controller.signal).then((found) => {
      if (!active) return;
      setResolvedSrc(found);
      setChecked(true);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [probeFirstAvailable]);

  if (checked && resolvedSrc) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={resolvedSrc}
        alt={alt}
        onError={() => setResolvedSrc(null)}
        className="h-full w-full bg-[#F4ECDC] object-contain"
      />
    );
  }

  return <FallbackArtwork id={id} compact={compact} />;
}
