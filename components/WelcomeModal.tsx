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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221e]/72 p-4 backdrop-blur-md"
    >
      <div className="animate-modal-reveal relative w-full max-w-lg overflow-hidden rounded-3xl border border-[rgba(26,34,29,0.16)] bg-[#fbf9f4] shadow-2xl">
        {/* Top topographic contour header strip */}
        <div className="relative overflow-hidden bg-[#1d4d3d] px-6 py-6 text-[#fbf9f4] sm:px-8">
          <svg
            aria-hidden="true"
            viewBox="0 0 500 140"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            preserveAspectRatio="none"
          >
            <path
              d="M-20 110 C 80 65, 160 120, 260 72 C 350 28, 430 85, 520 42"
              fill="none"
              stroke="#e6b865"
              strokeWidth="1.5"
            />
            <path
              d="M-20 132 C 110 85, 200 138, 305 88 C 390 48, 445 102, 520 66"
              fill="none"
              stroke="#fbf9f4"
              strokeWidth="1.2"
            />
            <path
              d="M-20 82 C 65 40, 155 88, 250 44 C 345 4, 420 55, 520 18"
              fill="none"
              stroke="#fbf9f4"
              strokeWidth="1"
            />
          </svg>

          <div className="relative">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#e6c785]">
              {t.welcomeEyebrow}
            </p>
            <h2
              id="welcome-modal-title"
              className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-tight text-[#fbf9f4] sm:text-[26px]"
            >
              {t.welcomeTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#d7e5df]">
              {t.welcomeSubtitle}
            </p>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-6 px-6 py-6 sm:px-8 sm:py-7">
          {/* Step 1: Choose Language */}
          <div>
            <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#445049]">
              <Globe2 className="h-4 w-4 text-[#1d4d3d]" />
              <span>{t.chooseLanguage}</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                id="welcome-lang-vi"
                onClick={() => setLang("vi")}
                aria-pressed={lang === "vi"}
                className={`flex flex-col items-start rounded-2xl border px-4 py-3.5 text-left transition-all ${
                  lang === "vi"
                    ? "border-[#1d4d3d] bg-[#e3eee9]/70 text-[#1a221d] shadow-xs"
                    : "border-[rgba(26,34,29,0.14)] bg-[#f6f2ea]/60 text-[#445049] hover:border-[rgba(26,34,29,0.28)]"
                }`}
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1d4d3d]">
                  VI
                </span>
                <span className="mt-0.5 text-sm font-semibold">Tiếng Việt</span>
              </button>

              <button
                type="button"
                id="welcome-lang-en"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={`flex flex-col items-start rounded-2xl border px-4 py-3.5 text-left transition-all ${
                  lang === "en"
                    ? "border-[#1d4d3d] bg-[#e3eee9]/70 text-[#1a221d] shadow-xs"
                    : "border-[rgba(26,34,29,0.14)] bg-[#f6f2ea]/60 text-[#445049] hover:border-[rgba(26,34,29,0.28)]"
                }`}
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1d4d3d]">
                  EN
                </span>
                <span className="mt-0.5 text-sm font-semibold">English</span>
              </button>
            </div>
          </div>

          {/* Step 2: Enter Name */}
          <div>
            <label
              htmlFor="welcome-name-input"
              className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#445049]"
            >
              <UserRound className="h-4 w-4 text-[#1d4d3d]" />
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
              className="w-full rounded-2xl border border-[rgba(26,34,29,0.2)] bg-white px-4 py-3 text-base text-[#1a221d] placeholder:text-[#8a948e] transition-colors focus:border-[#1d4d3d] focus:outline-none focus:ring-2 focus:ring-[#1d4d3d]/20"
            />
            {touched && !canSubmit && (
              <p className="mt-1.5 text-xs font-medium text-[#a83529]">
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
              className={`flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition-all sm:text-base ${
                canSubmit
                  ? "cursor-pointer bg-[#1d4d3d] text-[#fbf9f4] shadow-md hover:bg-[#14392c] active:scale-[0.99]"
                  : "cursor-not-allowed bg-[#dcd5c7] text-[#7a837d]"
              }`}
            >
              <span>{t.startJourneyBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[#6c7770]">
              <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#b07a2c]" />
              <span>{t.audioUnlockHint}</span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
