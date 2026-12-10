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
import {
  getLandmarkName,
  type Landmark,
  type Language,
} from "@/data/landmarks";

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

/**
 * Floating glass pill audio player docked at the bottom of the screen
 * with 4 animated soundwave bars whenever recorded narration is playing.
 */
export function AudioControlDock({
  activeLandmark,
  lang,
  narrator,
}: AudioControlDockProps) {
  const t = getUiCopy(lang);
  const title = getLandmarkName(activeLandmark, lang);
  const langBadge = lang === "hmong" ? "Hmoob" : lang.toUpperCase();
  const accent = activeLandmark.theme.accent;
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

  const showWave = narrator.isPlaying && !narrator.isMuted;

  return (
    <aside
      id="audio-control-dock"
      aria-label="Audio narration controls"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-4"
    >
      <div
        style={{
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.2), 0 20px 50px -12px rgba(0,0,0,0.82), 0 0 28px -12px ${accent}55`,
        }}
        className="pointer-events-auto mx-auto max-w-4xl rounded-[26px] border border-white/18 bg-[#0B1511]/78 px-3.5 py-2.5 text-[#F5F3EE] backdrop-blur-2xl sm:rounded-full sm:px-5 sm:py-2.5"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          {/* Top Row on Mobile / Left on Desktop */}
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2.5 sm:justify-start">
            {/* Track badge / 4-bar live soundwave */}
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <div
                style={{
                  backgroundColor: `${accent}22`,
                  borderColor: `${accent}60`,
                  color: accent,
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold transition-colors duration-500"
              >
                {showWave ? (
                  <span
                    className="flex h-4 items-end gap-[2.5px]"
                    aria-hidden="true"
                  >
                    <span
                      style={{ backgroundColor: accent }}
                      className="eq-bar h-3.5 w-[2.5px] rounded-full"
                    />
                    <span
                      style={{ backgroundColor: accent }}
                      className="eq-bar eq-bar-delay-1 h-4 w-[2.5px] rounded-full"
                    />
                    <span
                      style={{ backgroundColor: accent }}
                      className="eq-bar eq-bar-delay-2 h-2.5 w-[2.5px] rounded-full"
                    />
                    <span
                      style={{ backgroundColor: accent }}
                      className="eq-bar eq-bar-delay-3 h-3.5 w-[2.5px] rounded-full"
                    />
                  </span>
                ) : (
                  `0${activeLandmark.order}`
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <p className="truncate text-xs font-bold text-[#F5F3EE] sm:text-sm">
                    {title}
                  </p>
                  <span
                    style={{
                      borderColor: `${accent}45`,
                      color: accent,
                    }}
                    className="shrink-0 rounded-full border bg-white/8 px-2 py-0.5 font-mono text-[10px] font-bold"
                  >
                    {langBadge}
                  </span>
                </div>
                <p className="truncate text-[11px] text-[#F5F3EE]/68">
                  {statusLabel}
                </p>
              </div>
            </div>

            {/* Mobile-inline transport buttons */}
            <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
              {narrator.needsInteraction && narrator.hasAudioFile ? (
                <button
                  type="button"
                  id="audio-enable-btn-mobile"
                  onClick={narrator.enableAndPlay}
                  style={{ backgroundColor: accent }}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full px-3.5 text-[11px] font-bold text-[#111815] shadow-sm active:scale-[0.97]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{t.audioDockPlayTitle}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    id="audio-play-pause-btn-mobile"
                    onClick={narrator.togglePlay}
                    disabled={!narrator.hasAudioFile || narrator.isLoading}
                    aria-label={
                      narrator.isPlaying
                        ? t.audioDockPauseTitle
                        : t.audioDockPlayTitle
                    }
                    style={
                      narrator.hasAudioFile && !narrator.isLoading
                        ? { backgroundColor: accent }
                        : undefined
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#111815] transition-all disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-[#F5F3EE]/40"
                  >
                    {narrator.isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : narrator.isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    id="audio-replay-btn-mobile"
                    onClick={narrator.replay}
                    disabled={!narrator.hasAudioFile}
                    aria-label={t.audioDockReplayTitle}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-[#F5F3EE] disabled:opacity-40"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    id="audio-mute-btn-mobile"
                    onClick={narrator.toggleMute}
                    aria-label={
                      narrator.isMuted
                        ? t.audioDockUnmuteTitle
                        : t.audioDockMuteTitle
                    }
                    className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                      narrator.isMuted
                        ? "border-red-400/50 bg-red-500/20 text-red-200"
                        : "border-white/15 bg-white/[0.08] text-[#F5F3EE]"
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

          {/* Center: Progress bar */}
          <div className="flex items-center gap-2 sm:w-52 md:w-64">
            <span className="w-8 shrink-0 text-right font-mono text-[10px] text-[#F5F3EE]/65 sm:text-[11px]">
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
                  background: `linear-gradient(to right, ${accent} ${progressPercent}%, rgba(255,255,255,0.2) ${progressPercent}%)`,
                }}
                className="audio-scrubber h-1.5 w-full rounded-full disabled:cursor-not-allowed disabled:opacity-45"
              />
            </div>
            <span className="w-8 shrink-0 font-mono text-[10px] text-[#F5F3EE]/65 sm:text-[11px]">
              {formatTime(narrator.duration)}
            </span>
          </div>

          {/* Desktop Transport controls */}
          <div className="hidden shrink-0 items-center justify-end gap-2 sm:flex">
            {narrator.needsInteraction && narrator.hasAudioFile ? (
              <button
                type="button"
                id="audio-enable-btn"
                onClick={narrator.enableAndPlay}
                style={{ backgroundColor: accent }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[#111815] shadow-sm transition-transform hover:brightness-105 active:scale-[0.98]"
              >
                <Volume2 className="h-4 w-4" />
                <span>{t.audioDockEnableBtn}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  id="audio-play-pause-btn"
                  onClick={narrator.togglePlay}
                  disabled={!narrator.hasAudioFile || narrator.isLoading}
                  title={
                    narrator.isPlaying
                      ? t.audioDockPauseTitle
                      : t.audioDockPlayTitle
                  }
                  aria-label={
                    narrator.isPlaying
                      ? t.audioDockPauseTitle
                      : t.audioDockPlayTitle
                  }
                  style={
                    narrator.hasAudioFile && !narrator.isLoading
                      ? { backgroundColor: accent }
                      : undefined
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#111815] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-[#F5F3EE]/40"
                >
                  {narrator.isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : narrator.isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  id="audio-replay-btn"
                  onClick={narrator.replay}
                  disabled={!narrator.hasAudioFile}
                  title={t.audioDockReplayTitle}
                  aria-label={t.audioDockReplayTitle}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-[#F5F3EE] transition-colors hover:bg-white/[0.16] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  id="audio-mute-btn"
                  onClick={narrator.toggleMute}
                  title={
                    narrator.isMuted
                      ? t.audioDockUnmuteTitle
                      : t.audioDockMuteTitle
                  }
                  aria-label={
                    narrator.isMuted
                      ? t.audioDockUnmuteTitle
                      : t.audioDockMuteTitle
                  }
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                    narrator.isMuted
                      ? "border-red-400/50 bg-red-500/20 text-red-200"
                      : "border-white/15 bg-white/[0.08] text-[#F5F3EE] hover:bg-white/[0.16]"
                  }`}
                >
                  {narrator.isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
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
