"use client";

import React from "react";
import {
  Award,
  Clock,
  Crown,
  Loader2,
  Medal,
  RefreshCw,
  ServerOff,
  Trophy,
} from "lucide-react";
import { BrocadeDivider } from "@/components/BrocadeDivider";
import type { Language } from "@/data/landmarks";

export interface LeaderboardEntry {
  id: number;
  name: string;
  score: number;
  total: number;
  time_seconds: number;
  created_at: string;
}

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  lang: Language;
  isLoading: boolean;
  errorMessage: string | null;
  highlightedId: number | null;
  currentPlayerName?: string;
  onRefresh: () => void;
}

function formatDuration(seconds: number, lang: Language): string {
  const isVi = lang !== "en";
  if (seconds < 60) {
    return isVi ? `${seconds} giây` : `${seconds}s`;
  }
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  if (isVi) {
    return `${mins}p ${rem}s (${seconds}s)`;
  }
  return `${mins}m ${rem}s (${seconds}s)`;
}

function formatTimestamp(raw: string, lang: Language): string {
  if (!raw) return "—";
  const normalized = raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return raw;

  return new Intl.DateTimeFormat(lang !== "en" ? "vi-VN" : "en-US", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function LeaderboardTable({
  entries,
  lang,
  isLoading,
  errorMessage,
  highlightedId,
  currentPlayerName = "",
  onRefresh,
}: LeaderboardTableProps) {
  const isVi = lang !== "en";
  const normalizedCurrentName = currentPlayerName.trim().toLowerCase();

  return (
    <section
      id="leaderboard-section"
      aria-labelledby="leaderboard-heading"
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md"
    >
      <BrocadeDivider variant="dark" height={12} />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 bg-white/[0.04] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAB308]/22 text-[#FACC15] shadow-inner">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="leaderboard-heading"
              className="text-lg font-bold text-[#F5F3EE]"
            >
              {isVi ? "Bảng xếp hạng Top 50" : "Top 50 Leaderboard"}
            </h2>
            <p className="text-xs text-[#F5F3EE]/65">
              {isVi
                ? "Ưu tiên điểm cao nhất · Bằng điểm xếp theo thời gian nhanh hơn"
                : "Ranked by highest score · Tie-breaker: fastest completion time"}
            </p>
          </div>
        </div>

        <button
          type="button"
          id="leaderboard-refresh-btn"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.08] px-4 text-xs font-semibold text-[#F5F3EE] transition-colors hover:border-white/35 hover:bg-white/[0.16] disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
          <span>{isVi ? "Làm mới" : "Refresh"}</span>
        </button>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5">
        {errorMessage && (
          <div
            id="leaderboard-error-notice"
            className="mb-4 flex items-start gap-3 rounded-2xl border border-[#F59E0B]/35 bg-[#F59E0B]/12 px-4 py-3 text-xs leading-relaxed text-[#FDE68A] sm:text-sm"
          >
            <ServerOff className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <div>
              <p className="font-semibold">
                {isVi
                  ? "Chưa kết nối được API Bảng xếp hạng (/api/leaderboard)"
                  : "Leaderboard API (/api/leaderboard) is currently unreachable"}
              </p>
              <p className="mt-0.5 text-xs text-[#FDE68A]/85">{errorMessage}</p>
            </div>
          </div>
        )}

        {isLoading && entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-sm text-[#F5F3EE]/65">
            <Loader2 className="h-6 w-6 animate-spin text-[#EAB308]" />
            <p className="mt-2.5">
              {isVi ? "Đang tải bảng xếp hạng…" : "Loading leaderboard…"}
            </p>
          </div>
        ) : entries.length === 0 ? (
          <div
            id="leaderboard-empty-state"
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/16 bg-white/[0.03] px-4 py-10 text-center"
          >
            <Award className="h-8 w-8 text-[#EAB308]" />
            <p className="mt-2.5 text-base font-bold text-[#F5F3EE]">
              {isVi
                ? "Chưa có thành tích nào được ghi nhận"
                : "No leaderboard scores yet"}
            </p>
            <p className="mt-1 max-w-sm text-xs text-[#F5F3EE]/62">
              {isVi
                ? "Hoàn thành 15 câu hỏi để trở thành người đầu tiên ghi tên lên bảng vàng!"
                : "Complete all 15 questions to claim the #1 spot on the leaderboard!"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table
              id="leaderboard-table"
              className="w-full min-w-[460px] border-collapse text-left text-sm"
            >
              <thead>
                <tr className="border-b border-white/12 text-[11px] font-bold uppercase tracking-[0.1em] text-[#F5F3EE]/60">
                  <th className="w-24 py-2.5 pl-3 pr-2">
                    {isVi ? "Hạng" : "Rank"}
                  </th>
                  <th className="px-2 py-2.5">{isVi ? "Thí sinh" : "Player"}</th>
                  <th className="px-2 py-2.5 text-right">
                    {isVi ? "Điểm" : "Score"}
                  </th>
                  <th className="px-2 py-2.5 text-right">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {isVi ? "Thời gian" : "Time"}
                    </span>
                  </th>
                  <th className="hidden py-2.5 pl-2 pr-3 text-right sm:table-cell">
                    {isVi ? "Lúc" : "Date"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08]">
                {entries.slice(0, 50).map((entry, idx) => {
                  const rank = idx + 1;
                  const isJustSubmitted =
                    highlightedId !== null && entry.id === highlightedId;
                  const isCurrentPlayer =
                    normalizedCurrentName.length > 0 &&
                    entry.name.trim().toLowerCase() === normalizedCurrentName;
                  const isMine = isJustSubmitted || isCurrentPlayer;

                  return (
                    <tr
                      key={`${entry.id}-${idx}`}
                      className={`transition-colors ${
                        isMine
                          ? "bg-[#34D399]/20 font-semibold ring-1 ring-inset ring-[#34D399]/45"
                          : rank === 1
                          ? "bg-[#EAB308]/[0.10]"
                          : rank === 2
                          ? "bg-slate-200/[0.07]"
                          : rank === 3
                          ? "bg-amber-600/[0.09]"
                          : "hover:bg-white/[0.05]"
                      }`}
                    >
                      <td className="py-3 pl-3 pr-2">
                        {rank === 1 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FACC15]/60 bg-gradient-to-r from-[#FACC15]/30 to-[#CA8A04]/25 px-2.5 py-1 text-[11px] font-extrabold text-[#FEF08A] shadow-[0_0_14px_-4px_rgba(250,204,21,0.65)]">
                            <Crown className="h-3.5 w-3.5 text-[#FACC15]" />
                            <span>#1</span>
                          </span>
                        ) : rank === 2 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300/55 bg-gradient-to-r from-slate-200/25 to-slate-400/20 px-2.5 py-1 text-[11px] font-extrabold text-slate-100 shadow-[0_0_12px_-4px_rgba(226,232,240,0.45)]">
                            <Medal className="h-3.5 w-3.5 text-slate-200" />
                            <span>#2</span>
                          </span>
                        ) : rank === 3 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/55 bg-gradient-to-r from-[#D97706]/30 to-[#92400E]/25 px-2.5 py-1 text-[11px] font-extrabold text-[#FDE68A] shadow-[0_0_12px_-4px_rgba(245,158,11,0.5)]">
                            <Medal className="h-3.5 w-3.5 text-[#F59E0B]" />
                            <span>#3</span>
                          </span>
                        ) : (
                          <span className="pl-2 font-mono text-xs font-semibold text-[#F5F3EE]/65">
                            #{rank}
                          </span>
                        )}
                      </td>

                      <td className="px-2 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-semibold ${
                              isMine ? "text-white" : "text-[#F5F3EE]"
                            }`}
                          >
                            {entry.name}
                          </span>
                          {isJustSubmitted ? (
                            <span className="rounded-full bg-[#34D399] px-2 py-0.5 text-[10px] font-extrabold text-[#0F1F1A]">
                              {isVi ? "Vừa ghi điểm" : "Your run"}
                            </span>
                          ) : isCurrentPlayer ? (
                            <span className="rounded-full border border-[#34D399]/60 bg-[#34D399]/22 px-2 py-0.5 text-[10px] font-bold text-[#A7F3D0]">
                              {isVi ? "Bạn" : "You"}
                            </span>
                          ) : null}
                        </div>
                      </td>

                      <td className="px-2 py-3 text-right font-mono font-bold text-[#34D399]">
                        {entry.score}/{entry.total}
                      </td>

                      <td className="px-2 py-3 text-right font-mono text-xs text-[#F5F3EE]/85">
                        {formatDuration(entry.time_seconds, lang)}
                      </td>

                      <td className="hidden py-3 pl-2 pr-3 text-right font-mono text-[11px] text-[#F5F3EE]/55 sm:table-cell">
                        {formatTimestamp(entry.created_at, lang)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
