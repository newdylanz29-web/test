"use client";

import {
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { AudioNarratorState } from "@/hooks/useAudioNarrator";
import { getUiCopy } from "@/data/i18n";
import type { Landmark, Language } from "@/data/landmarks";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

interface AudioControlDockProps {
  activeLandmark: Landmark;
  lang: Language;
  narrator: AudioNarratorState;
}

export function AudioControlDock({
  activeLandmark,
  lang,
  narrator,
}: AudioControlDockProps) {
  const t = getUiCopy(lang);
  const title = lang === "vi" ? activeLandmark.name_vi : activeLandmark.name_en;
  const progressPercent =
    narrator.duration > 0
      ? Math.min(100, (narrator.currentTime / narrator.duration) * 100)
      : 0;

  let statusLabel: string = t.audioDockPaused;
  if (narrator.isLoading) {
    statusLabel = t.audioDockLoading;
  } else if (!narrator.hasAudioFile) {
    statusLabel = `${t.audioDockNoFile} (${narrator.expectedPath})`;
  } else if (narrator.isMuted) {
    statusLabel = t.audioDockMuted;
  } else if (narrator.isPlaying) {
    statusLabel = t.audioDockNowPlaying;
  }

  return (
    <aside
      id="audio-control-dock"
      aria-label="Audio narration controls"
      className="fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:px-5 sm:pb-4 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-4xl rounded-2xl border border-[rgba(26,34,29,0.16)] bg-[#fbf9f4]/95 px-3.5 py-2.5 shadow-[0_12px_36px_-10px_rgba(26,34,29,0.22)] backdrop-blur-md sm:px-5 sm:py-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          {/* Left: Track info & equalizer */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e3eee9] font-mono text-xs font-semibold text-[#1d4d3d]">
              {narrator.isPlaying && !narrator.isMuted ? (
                <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
                  <span className="eq-bar h-3.5 w-[3px] rounded-full bg-[#1d4d3d]" />
                  <span className="eq-bar eq-bar-delay-1 h-4 w-[3px] rounded-full bg-[#1d4d3d]" />
                  <span className="eq-bar eq-bar-delay-2 h-2.5 w-[3px] rounded-full bg-[#1d4d3d]" />
                </span>
              ) : (
                `0${activeLandmark.order}`
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-xs font-semibold text-[#1a221d] sm:text-sm">
                  {title}
                </p>
                <span className="shrink-0 rounded bg-[#ebe4d7] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#445049]">
                  {lang}
                </span>
              </div>
              <p className="truncate text-[11px] text-[#6c7770]">{statusLabel}</p>
            </div>
          </div>

          {/* Center: Progress bar */}
          <div className="flex items-center gap-2.5 sm:w-56 md:w-64">
            <span className="w-8 shrink-0 text-right font-mono text-[11px] text-[#6c7770]">
              {formatTime(narrator.currentTime)}
            </span>
            <div className="relative flex flex-1 items-center">
              <input
                type="range"
                id="audio-progress-slider"
                aria-label="Audio progress"
                min={0}
                max={narrator.duration > 0 ? narrator.duration : 100}
                step={0.1}
                disabled={!narrator.hasAudioFile || narrator.duration <= 0}
                value={narrator.duration > 0 ? narrator.currentTime : 0}
                onChange={(e) => narrator.seek(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #1d4d3d ${progressPercent}%, #ddd6c8 ${progressPercent}%)`,
                }}
                className="audio-scrubber h-1 w-full rounded-full disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <span className="w-8 shrink-0 font-mono text-[11px] text-[#6c7770]">
              {formatTime(narrator.duration)}
            </span>
          </div>

          {/* Right: Transport controls */}
          <div className="flex shrink-0 items-center justify-end gap-1.5">
            {narrator.needsInteraction && narrator.hasAudioFile ? (
              <button
                type="button"
                id="audio-enable-btn"
                onClick={narrator.enableAndPlay}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1d4d3d] px-3.5 py-1.5 text-xs font-semibold text-[#fbf9f4] transition-colors hover:bg-[#14392c]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{t.audioDockEnableBtn}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  id="audio-play-pause-btn"
                  onClick={narrator.togglePlay}
                  disabled={!narrator.hasAudioFile || narrator.isLoading}
                  title={narrator.isPlaying ? t.audioDockPauseTitle : t.audioDockPlayTitle}
                  aria-label={narrator.isPlaying ? t.audioDockPauseTitle : t.audioDockPlayTitle}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1d4d3d] text-[#fbf9f4] transition-colors hover:bg-[#14392c] disabled:cursor-not-allowed disabled:bg-[#cfc7b9] disabled:text-[#7c857f]"
                >
                  {narrator.isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : narrator.isPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  id="audio-replay-btn"
                  onClick={narrator.replay}
                  disabled={!narrator.hasAudioFile}
                  title={t.audioDockReplayTitle}
                  aria-label={t.audioDockReplayTitle}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(26,34,29,0.14)] bg-[#f6f2ea] text-[#1a221d] transition-colors hover:bg-[#ebe4d7] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  id="audio-mute-btn"
                  onClick={narrator.toggleMute}
                  title={narrator.isMuted ? t.audioDockUnmuteTitle : t.audioDockMuteTitle}
                  aria-label={narrator.isMuted ? t.audioDockUnmuteTitle : t.audioDockMuteTitle}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                    narrator.isMuted
                      ? "border-[#a83529]/30 bg-[#f7e6e3] text-[#a83529]"
                      : "border-[rgba(26,34,29,0.14)] bg-[#f6f2ea] text-[#1a221d] hover:bg-[#ebe4d7]"
                  }`}
                >
                  {narrator.isMuted ? (
                    <VolumeX className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
