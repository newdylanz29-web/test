"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Globe2, UserRound, Volume2 } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";

export function WelcomeModal() {
  const { hydrated, hasCompletedWelcome, lang, completeWelcome, setLang } =
    useAppContext();
  const [draftName, setDraftName] = useState("");
  const [touched, setTouched] = useState(false);

  // Prevent background scrolling while Welcome Modal is active
  useEffect(() => {
    if (!hydrated || hasCompletedWelcome) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [hydrated, hasCompletedWelcome]);

  if (!hydrated || hasCompletedWelcome) {
    return null;
  }

  const t = getUiCopy(lang);
  const trimmedName = draftName.trim();
  const canSubmit = trimmedName.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit) return;
    completeWelcome(trimmedName, lang);
  };

  return (
    <div
      id="welcome-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-lg"
    >
      <div className="animate-modal-reveal relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#122119]/95 text-[#F5F3EE] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.8)]">
        {/* Top topographic ridge header band */}
        <div className="relative overflow-hidden border-b border-white/10 bg-white/[0.04] px-6 py-6 sm:px-8">
          <svg
            aria-hidden="true"
            viewBox="0 0 500 140"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            preserveAspectRatio="none"
          >
            <path
              d="M-20 110 C 80 65, 160 120, 260 72 C 350 28, 430 85, 520 42"
              fill="none"
              stroke="#EAB308"
              strokeWidth="1.5"
            />
            <path
              d="M-20 132 C 110 85, 200 138, 305 88 C 390 48, 445 102, 520 66"
              fill="none"
              stroke="#F5F3EE"
              strokeWidth="1.1"
            />
          </svg>

          <div className="relative">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#EAB308]">
              {t.welcomeEyebrow}
            </p>
            <h2
              id="welcome-modal-title"
              className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-tight text-[#F5F3EE] sm:text-[26px]"
            >
              {t.welcomeTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F5F3EE]/75">
              {t.welcomeSubtitle}
            </p>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-6 px-6 py-6 sm:px-8 sm:py-7">
          {/* Step 1: Choose Language */}
          <div>
            <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F3EE]/75">
              <Globe2 className="h-4 w-4 text-[#EAB308]" />
              <span>{t.chooseLanguage}</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                id="welcome-lang-vi"
                onClick={() => setLang("vi")}
                aria-pressed={lang === "vi"}
                className={`flex min-h-[58px] flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                  lang === "vi"
                    ? "border-[#EAB308] bg-[#EAB308]/16 text-[#F5F3EE] shadow-xs"
                    : "border-white/14 bg-white/[0.04] text-[#F5F3EE]/75 hover:border-white/28"
                }`}
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#EAB308]">
                  VI
                </span>
                <span className="mt-0.5 text-sm font-semibold">Tiếng Việt</span>
              </button>

              <button
                type="button"
                id="welcome-lang-en"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={`flex min-h-[58px] flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                  lang === "en"
                    ? "border-[#EAB308] bg-[#EAB308]/16 text-[#F5F3EE] shadow-xs"
                    : "border-white/14 bg-white/[0.04] text-[#F5F3EE]/75 hover:border-white/28"
                }`}
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#EAB308]">
                  EN
                </span>
                <span className="mt-0.5 text-sm font-semibold">English</span>
              </button>

              <button
                type="button"
                id="welcome-lang-hmong"
                onClick={() => setLang("hmong")}
                aria-pressed={lang === "hmong"}
                className={`col-span-2 flex min-h-[58px] flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition-all sm:col-span-1 ${
                  lang === "hmong"
                    ? "border-[#EAB308] bg-[#EAB308]/16 text-[#F5F3EE] shadow-xs"
                    : "border-white/14 bg-white/[0.04] text-[#F5F3EE]/75 hover:border-white/28"
                }`}
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#EAB308]">
                  Hmoob
                </span>
                <span className="mt-0.5 text-[13px] font-semibold leading-tight">
                  Lug Hmoob (Tiếng Mông)
                </span>
              </button>
            </div>
          </div>

          {/* Step 2: Enter Name (explicit text-base / 16px to prevent iOS Safari auto-zoom) */}
          <div>
            <label
              htmlFor="welcome-name-input"
              className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F3EE]/75"
            >
              <UserRound className="h-4 w-4 text-[#EAB308]" />
              <span>{t.enterNameLabel}</span>
            </label>
            <input
              id="welcome-name-input"
              type="text"
              autoFocus
              maxLength={48}
              value={draftName}
              onChange={(e) => {
                setDraftName(e.target.value);
                if (!touched) setTouched(true);
              }}
              placeholder={t.enterNamePlaceholder}
              className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-white/[0.08] px-4 py-3 text-base text-[#F5F3EE] placeholder:text-[#F5F3EE]/45 transition-colors focus:border-[#EAB308] focus:bg-white/[0.11] focus:outline-none focus:ring-2 focus:ring-[#EAB308]/25"
            />
            {touched && !canSubmit && (
              <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {t.enterNameRequired}
              </p>
            )}
          </div>

          {/* Submit CTA */}
          <div className="space-y-3 pt-1">
            <button
              type="submit"
              id="welcome-start-btn"
              disabled={!canSubmit}
              className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-semibold transition-all ${
                canSubmit
                  ? "cursor-pointer bg-[#EAB308] text-[#111815] shadow-lg hover:bg-[#facc15] active:scale-[0.99]"
                  : "cursor-not-allowed bg-white/10 text-[#F5F3EE]/40"
              }`}
            >
              <span>{t.startJourneyBtn}</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>

            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[#F5F3EE]/62">
              <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#EAB308]" />
              <span>{t.audioUnlockHint}</span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
