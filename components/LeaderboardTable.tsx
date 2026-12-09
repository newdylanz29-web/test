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
  onRefresh: () => void;
}

function formatDuration(seconds: number, lang: Language): string {
  if (seconds < 60) {
    return lang === "vi" ? `${seconds} giây` : `${seconds}s`;
  }
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  if (lang === "vi") {
    return `${mins}p ${rem}s (${seconds}s)`;
  }
  return `${mins}m ${rem}s (${seconds}s)`;
}

function formatTimestamp(raw: string, lang: Language): string {
  if (!raw) return "—";
  // SQLite CURRENT_TIMESTAMP produces "YYYY-MM-DD HH:MM:SS" in UTC
  const normalized = raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return raw;

  return new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-US", {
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
  onRefresh,
}: LeaderboardTableProps) {
  const isVi = lang === "vi";

  return (
    <section
      id="leaderboard-section"
      aria-labelledby="leaderboard-heading"
      className="museum-card overflow-hidden rounded-[26px]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(26,34,29,0.1)] bg-[#f3ede2]/70 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#b07a2c]/15 text-[#9a6720]">
            <Trophy className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2
              id="leaderboard-heading"
              className="font-serif text-lg font-semibold text-[#1a221d]"
            >
              {isVi ? "Bảng xếp hạng Top 50" : "Top 50 Leaderboard"}
            </h2>
            <p className="text-xs text-[#6c7770]">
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
          className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(26,34,29,0.16)] bg-[#fbf9f4] px-3.5 py-1.5 text-xs font-semibold text-[#1a221d] transition-colors hover:border-[#1d4d3d]/45 hover:bg-[#e3eee9]/60 disabled:opacity-55"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>{isVi ? "Làm mới" : "Refresh"}</span>
        </button>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5">
        {errorMessage && (
          <div
            id="leaderboard-error-notice"
            className="mb-4 flex items-start gap-3 rounded-2xl border border-[#b07a2c]/30 bg-[#f5ecd9]/75 px-4 py-3 text-xs leading-relaxed text-[#5c421a] sm:text-sm"
          >
            <ServerOff className="mt-0.5 h-4 w-4 shrink-0 text-[#9a6720]" />
            <div>
              <p className="font-semibold">
                {isVi
                  ? "Chưa kết nối được API Bảng xếp hạng (/api/leaderboard)"
                  : "Leaderboard API (/api/leaderboard) is currently unreachable"}
              </p>
              <p className="mt-0.5 text-xs opacity-90">{errorMessage}</p>
            </div>
          </div>
        )}

        {isLoading && entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-sm text-[#6c7770]">
            <Loader2 className="h-6 w-6 animate-spin text-[#1d4d3d]" />
            <p className="mt-2.5">
              {isVi ? "Đang tải bảng xếp hạng…" : "Loading leaderboard…"}
            </p>
          </div>
        ) : entries.length === 0 ? (
          <div
            id="leaderboard-empty-state"
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[rgba(26,34,29,0.16)] bg-[#f6f2ea]/60 px-4 py-10 text-center"
          >
            <Award className="h-8 w-8 text-[#b07a2c]" />
            <p className="mt-2.5 font-serif text-base font-semibold text-[#1a221d]">
              {isVi
                ? "Chưa có thành tích nào được ghi nhận"
                : "No leaderboard scores yet"}
            </p>
            <p className="mt-1 max-w-sm text-xs text-[#6c7770]">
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
                <tr className="border-b border-[rgba(26,34,29,0.1)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6c7770]">
                  <th className="py-2.5 pl-3 pr-2 w-16">{isVi ? "Hạng" : "Rank"}</th>
                  <th className="py-2.5 px-2">{isVi ? "Thí sinh" : "Player"}</th>
                  <th className="py-2.5 px-2 text-right">{isVi ? "Điểm" : "Score"}</th>
                  <th className="py-2.5 px-2 text-right">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {isVi ? "Thời gian" : "Time"}
                    </span>
                  </th>
                  <th className="py-2.5 pl-2 pr-3 text-right hidden sm:table-cell">
                    {isVi ? "Lúc" : "Date"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(26,34,29,0.07)]">
                {entries.slice(0, 50).map((entry, idx) => {
                  const rank = idx + 1;
                  const isMine =
                    highlightedId !== null && entry.id === highlightedId;

                  return (
                    <tr
                      key={`${entry.id}-${idx}`}
                      className={`transition-colors ${
                        isMine
                          ? "bg-[#e3eee9]/85 font-semibold"
                          : rank <= 3
                          ? "bg-[#faf6ee]"
                          : "hover:bg-[#f6f2ea]/75"
                      }`}
                    >
                      <td className="py-3 pl-3 pr-2">
                        {rank === 1 ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f5e3b3] text-[#9b6512]">
                            <Crown className="h-4 w-4" />
                          </span>
                        ) : rank === 2 ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#e4e7e9] text-[#4b565e]">
                            <Medal className="h-4 w-4" />
                          </span>
                        ) : rank === 3 ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#edd8c8] text-[#8c4b27]">
                            <Medal className="h-4 w-4" />
                          </span>
                        ) : (
                          <span className="pl-1.5 font-mono text-xs font-semibold text-[#6c7770]">
                            #{rank}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-[#1a221d]">
                            {entry.name}
                          </span>
                          {isMine && (
                            <span className="rounded-full bg-[#1d4d3d] px-2 py-0.5 text-[10px] font-semibold text-[#fbf9f4]">
                              {isVi ? "Vừa ghi điểm" : "Your run"}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-2 text-right font-mono font-semibold text-[#1d4d3d]">
                        {entry.score}/{entry.total}
                      </td>

                      <td className="py-3 px-2 text-right font-mono text-xs text-[#445049]">
                        {formatDuration(entry.time_seconds, lang)}
                      </td>

                      <td className="py-3 pl-2 pr-3 text-right font-mono text-[11px] text-[#7c857f] hidden sm:table-cell">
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
