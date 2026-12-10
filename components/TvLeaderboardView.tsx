"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Crown,
  KeyRound,
  Loader2,
  LogOut,
  Medal,
  QrCode,
  Radio,
  RefreshCw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import {
  clearStoredAdminKey,
  readStoredAdminKey,
  saveStoredAdminKey,
} from "@/components/AdminLoginModal";
import { BrocadeDivider } from "@/components/BrocadeDivider";
import type { LeaderboardEntry } from "@/components/LeaderboardTable";
import { useAppContext } from "@/context/AppContext";
import {
  generateDemoBatch,
  generateSingleDemoPlayer,
} from "@/data/demoPlayers";
import { generateQrMatrix } from "@/lib/qrcode";

const TV_QR_TARGET_URL = "https://stem.yasakiyuka29.workers.dev/giai-do";
const REFRESH_INTERVAL_SECONDS = 10;

interface TvLeaderboardEntry extends LeaderboardEntry {
  is_demo?: number;
}

function formatTvTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${mins}p ${String(rem).padStart(2, "0")}s`;
}

function QrCodeSvg({ value, label }: { value: string; label: string }) {
  const matrix = useMemo(() => generateQrMatrix(value), [value]);
  const size = matrix.length;
  const quietZone = 4;
  const viewSize = size + quietZone * 2;

  return (
    <svg
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="h-full w-full"
    >
      <rect x={0} y={0} width={viewSize} height={viewSize} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c + quietZone}
              y={r + quietZone}
              width={1}
              height={1}
              fill="#111815"
            />
          ) : null
        )
      )}
    </svg>
  );
}

/**
 * Full-screen Live Gold Board TV Display mode (`/giai-do?tv=1`):
 * - Left 65%: Top 10 animated ranking table with Gold/Silver/Bronze medals & pulsing "MỚI" tag
 * - Right 35%: High-contrast QR code to https://stem.yasakiyuka29.workers.dev/giai-do + participant total
 * - Auto-polls GET /api/leaderboard every 10 seconds with countdown progress
 * - Bottom operator bar: Seed 8 demo players, Auto-tick demo (20–35s), Clear demo data, Snow toggle
 */
export function TvLeaderboardView() {
  const { hydrated, snowEnabled, toggleSnow } = useAppContext();

  const [entries, setEntries] = useState<TvLeaderboardEntry[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(REFRESH_INTERVAL_SECONDS);

  const [autoDemoEnabled, setAutoDemoEnabled] = useState<boolean>(false);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);
  const [isClearing, setIsClearing] = useState<boolean>(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [newIds, setNewIds] = useState<Record<number, number>>({});

  // Admin authentication state (TV view requires verified Admin password)
  const [adminKey, setAdminKey] = useState<string>("");
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [passwordDraft, setPasswordDraft] = useState<string>("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isVerifyingAuth, setIsVerifyingAuth] = useState<boolean>(false);

  const isAdminUnlocked = adminKey.length > 0;

  const knownIdsRef = useRef<Set<number>>(new Set());
  const initializedRef = useRef<boolean>(false);
  const entriesRef = useRef<TvLeaderboardEntry[]>([]);
  const toastTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  const showToast = useCallback((message: string) => {
    setStatusToast(message);
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setStatusToast(null);
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current !== null) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  const fetchBoard = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error(
          "Không kết nối được /api/leaderboard (cần Cloudflare Workers + D1)."
        );
      }
      const data = (await res.json()) as {
        entries?: TvLeaderboardEntry[];
        total_count?: number;
        error?: string;
      };
      if (data.error && !Array.isArray(data.entries)) {
        throw new Error(data.error);
      }

      const nextEntries = Array.isArray(data.entries) ? data.entries : [];
      const nextTotal =
        typeof data.total_count === "number"
          ? data.total_count
          : nextEntries.length;

      const now = Date.now();
      if (initializedRef.current) {
        const discovered: number[] = [];
        for (const item of nextEntries) {
          if (!knownIdsRef.current.has(item.id)) {
            discovered.push(item.id);
          }
        }
        if (discovered.length > 0) {
          setNewIds((prev) => {
            const updated: Record<number, number> = {};
            for (const [k, ts] of Object.entries(prev)) {
              if (now - ts < 45000) {
                updated[Number(k)] = ts;
              }
            }
            for (const id of discovered) {
              updated[id] = now;
            }
            return updated;
          });
        }
      } else {
        initializedRef.current = true;
      }

      knownIdsRef.current = new Set(nextEntries.map((item) => item.id));
      setEntries(nextEntries);
      setTotalCount(nextTotal);
      setErrorMessage(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không thể tải bảng xếp hạng lúc này."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch (React 19 ESLint clean via queueMicrotask)
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        void fetchBoard(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fetchBoard]);

  // 10-second live auto-refresh with 1-second visual countdown
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          void fetchBoard(true);
          return REFRESH_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [fetchBoard]);

  // Expire "MỚI" badges cleanly after 45 seconds
  useEffect(() => {
    const cleaner = window.setInterval(() => {
      const now = Date.now();
      setNewIds((prev) => {
        let changed = false;
        const next: Record<number, number> = {};
        for (const [k, ts] of Object.entries(prev)) {
          if (now - ts < 45000) {
            next[Number(k)] = ts;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 5000);
    return () => window.clearInterval(cleaner);
  }, []);

  // Restore tab-scoped Admin session if already verified in this browser tab
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const saved = readStoredAdminKey();
      if (saved) {
        setAdminKey(saved);
      }
      setAuthChecked(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLockAdmin = useCallback(() => {
    setAutoDemoEnabled(false);
    setAdminKey("");
    clearStoredAdminKey();
    showToast("Đã đăng xuất Admin.");
  }, [showToast]);

  const handleUnlockAdminSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const candidate = passwordDraft.trim();
      if (!candidate) {
        setAuthError("Vui lòng nhập mật khẩu Admin.");
        return;
      }

      setIsVerifyingAuth(true);
      setAuthError(null);
      try {
        const res = await fetch("/api/leaderboard?verify_admin=1", {
          method: "GET",
          cache: "no-store",
          headers: { "X-Admin-Key": candidate },
        });
        if (!res.ok) {
          setAuthError("Sai mật khẩu Admin. Vui lòng thử lại.");
          return;
        }
        saveStoredAdminKey(candidate);
        setAdminKey(candidate);
        setPasswordDraft("");
        showToast("Đăng nhập Admin thành công!");
      } catch {
        setAuthError("Không thể kết nối máy chủ xác thực.");
      } finally {
        setIsVerifyingAuth(false);
      }
    },
    [passwordDraft, showToast]
  );

  // Seed 8 unique Gen Z demo players immediately (requires BTC admin key)
  const handleSeedEightDemo = useCallback(async () => {
    if (isSeeding || !adminKey) return;
    setIsSeeding(true);
    try {
      const existingNames = entriesRef.current.map((e) => e.name);
      const batch = generateDemoBatch(8, existingNames);

      if (batch.length === 0) {
        showToast("Đã dùng hết toàn bộ 26 biệt danh mẫu trên bảng!");
        return;
      }

      let successCount = 0;
      for (const payload of batch) {
        const res = await fetch("/api/leaderboard", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Key": adminKey,
          },
          body: JSON.stringify(payload),
        });
        if (res.status === 401) {
          handleLockAdmin();
          showToast("Phiên BTC không hợp lệ — vui lòng mở khóa lại.");
          return;
        }
        if (res.ok) successCount++;
      }

      await fetchBoard(true);
      setCountdown(REFRESH_INTERVAL_SECONDS);
      showToast(`Đã nạp ${successCount} người chơi mẫu lên Bảng vàng!`);
    } catch {
      showToast("Không thể gửi dữ liệu mẫu lên máy chủ D1.");
    } finally {
      setIsSeeding(false);
    }
  }, [adminKey, fetchBoard, handleLockAdmin, isSeeding, showToast]);

  // Clear ONLY demo data (DELETE /api/leaderboard?demo=1, requires BTC admin key)
  const handleClearDemo = useCallback(async () => {
    if (isClearing || !adminKey) return;
    setIsClearing(true);
    setAutoDemoEnabled(false);
    try {
      const res = await fetch("/api/leaderboard?demo=1", {
        method: "DELETE",
        headers: { "X-Admin-Key": adminKey },
      });
      if (res.status === 401) {
        handleLockAdmin();
        showToast("Phiên BTC không hợp lệ — vui lòng mở khóa lại.");
        return;
      }
      const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error("Không thể xóa dữ liệu mẫu.");
      }
      const data = (await res.json()) as { deleted?: number };
      setNewIds({});
      await fetchBoard(true);
      setCountdown(REFRESH_INTERVAL_SECONDS);
      showToast(
        `Đã dọn sạch ${data.deleted ?? 0} lượt mẫu · Giữ nguyên 100% điểm thật!`
      );
    } catch {
      showToast("Xóa dữ liệu mẫu thất bại (kiểm tra kết nối D1).");
    } finally {
      setIsClearing(false);
    }
  }, [adminKey, fetchBoard, handleLockAdmin, isClearing, showToast]);

  // Auto-tick mode: drop 1 new non-duplicate demo player every random 20–35 seconds
  useEffect(() => {
    if (!autoDemoEnabled || !adminKey) return;

    let cancelled = false;
    let timeoutId: number | null = null;

    const scheduleNext = () => {
      const delayMs = 20000 + Math.floor(Math.random() * 15001); // 20s..35s
      timeoutId = window.setTimeout(async () => {
        if (cancelled) return;
        const existingNames = entriesRef.current.map((e) => e.name);
        const nextDemo = generateSingleDemoPlayer(existingNames);

        if (!nextDemo) {
          setAutoDemoEnabled(false);
          showToast("Đã hết biệt danh mẫu chưa trùng — đã tắt Tự động nhảy điểm.");
          return;
        }

        try {
          const res = await fetch("/api/leaderboard", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Admin-Key": adminKey,
            },
            body: JSON.stringify(nextDemo),
          });
          if (res.status === 401 && !cancelled) {
            handleLockAdmin();
            return;
          }
          if (res.ok && !cancelled) {
            await fetchBoard(true);
            setCountdown(REFRESH_INTERVAL_SECONDS);
            showToast(
              `Mới vào bảng: ${nextDemo.name} (${nextDemo.score}/15 · ${nextDemo.time_seconds}s)`
            );
          }
        } catch {
          // Silently wait for next cycle
        }

        if (!cancelled) {
          scheduleNext();
        }
      }, delayMs);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [adminKey, autoDemoEnabled, fetchBoard, handleLockAdmin, showToast]);

  const topTen = entries.slice(0, 10);
  const countdownProgress =
    ((REFRESH_INTERVAL_SECONDS - countdown) / REFRESH_INTERVAL_SECONDS) * 100;

  // Loading session check
  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1914] text-[#F5F3EE]">
        <Loader2 className="h-7 w-7 animate-spin text-[#EAB308]" />
      </div>
    );
  }

  // Admin Login Gate when visiting /giai-do?tv=1 without verified Admin session
  if (!isAdminUnlocked) {
    return (
      <div className="relative isolate flex min-h-screen flex-col items-center justify-center bg-[#0B1914] p-4 text-[#F5F3EE]">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 15% 10%, rgba(234, 179, 8, 0.16) 0%, transparent 62%), radial-gradient(ellipse 65% 50% at 88% 84%, rgba(52, 211, 153, 0.14) 0%, transparent 62%)",
          }}
        />

        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
          <BrocadeDivider variant="dark" height={14} />

          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#EAB308]/18 text-[#FACC15]">
                <KeyRound className="h-6 w-6" />
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#EAB308]">
                  Khu vực Quản trị BTC
                </p>
                <h1 className="text-xl font-extrabold text-[#F5F3EE]">
                  Đăng nhập Admin (TV)
                </h1>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#F5F3EE]/78">
              Nhập mật khẩu Admin để truy cập Màn hình TV trình chiếu Bảng vàng
              trực tiếp và bộ điều khiển dữ liệu mẫu.
            </p>

            <form
              onSubmit={(e) => void handleUnlockAdminSubmit(e)}
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="tv-gate-password-input"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5F3EE]/68"
                >
                  Mật khẩu Admin
                </label>
                <input
                  id="tv-gate-password-input"
                  type="password"
                  autoFocus
                  value={passwordDraft}
                  onChange={(e) => {
                    setPasswordDraft(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Nhập mật khẩu Admin…"
                  className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-white/[0.08] px-4 py-3 text-base text-[#F5F3EE] placeholder:text-[#F5F3EE]/45 focus:border-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#EAB308]/25"
                />
                {authError && (
                  <p className="mt-2 text-xs font-semibold text-[#FCA5A5]">
                    {authError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                id="tv-gate-submit-btn"
                disabled={isVerifyingAuth}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EAB308] px-5 text-sm font-extrabold text-[#111815] shadow-md transition-colors hover:bg-[#facc15] disabled:opacity-55"
              >
                {isVerifyingAuth ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4.5 w-4.5" />
                )}
                <span>Đăng nhập &amp; Mở Màn hình TV</span>
              </button>
            </form>

            <div className="mt-5 border-t border-white/12 pt-4 text-center">
              <Link
                href="/giai-do"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/16 bg-white/[0.06] px-5 text-xs font-semibold text-[#F5F3EE]/85 transition-colors hover:bg-white/[0.14] hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Quay về Đấu trường Giải đố</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="tv-leaderboard-screen"
      className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#0B1914] text-[#F5F3EE]"
    >
      {/* Luxury Dark Highland Heritage Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 15% 8%, rgba(234, 179, 8, 0.18) 0%, transparent 62%), radial-gradient(ellipse 65% 50% at 88% 84%, rgba(52, 211, 153, 0.14) 0%, transparent 62%), linear-gradient(180deg, #0D2018 0%, #091410 100%)",
        }}
      />

      {/* Top Brocade Ribbon */}
      <BrocadeDivider variant="dark" height={14} />

      {/* TV Masthead Header */}
      <header className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-4 px-5 pt-4 pb-3 sm:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-[#EAB308]/18 text-[#FACC15] shadow-[0_0_24px_-4px_rgba(234,179,8,0.55)]">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#EAB308]">
              Trường THCS &amp; THPT Yên Minh · Gian hàng STEM Khối 12
            </p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#F5F3EE] sm:text-3xl lg:text-[34px]">
              BẢNG VÀNG CHINH PHỤC TRI THỨC BẢN ĐỊA
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/40 bg-[#34D399]/14 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#6EE7B7]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#34D399]" />
            <Radio className="h-3.5 w-3.5" />
            <span>TRỰC TIẾP</span>
          </span>

          <Link
            href="/giai-do"
            id="tv-exit-mode-link"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.07] px-4 text-xs font-semibold text-[#F5F3EE]/85 transition-colors hover:border-white/35 hover:bg-white/[0.15] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Về Đấu trường</span>
          </Link>
        </div>
      </header>

      {/* Main TV Split Canvas: Left 65% (Top 10 Animated Board) | Right 35% (QR CTA & Counter) */}
      <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-5 px-5 pb-24 pt-2 sm:px-8 lg:grid-cols-[65fr_35fr] lg:gap-6">
        {/* LEFT COLUMN (65%): TOP 10 LIVE ANIMATED LEADERBOARD */}
        <section
          aria-label="Bảng xếp hạng Top 10 trực tiếp"
          className="flex flex-col overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md"
        >
          <BrocadeDivider variant="dark" height={10} />

          <div className="flex items-center justify-between gap-3 border-b border-white/12 bg-black/20 px-5 py-3.5 sm:px-6">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-[#FACC15]" />
              <h2 className="text-lg font-extrabold tracking-tight text-[#F5F3EE] sm:text-xl">
                TOP 10 XUẤT SẮC NHẤT
              </h2>
            </div>
            <p className="font-mono text-xs text-[#F5F3EE]/65">
              Điểm cao nhất → Thời gian nhanh nhất
            </p>
          </div>

          <div className="flex-1 p-4 sm:p-5">
            {errorMessage && (
              <div className="mb-3 rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-4 py-2.5 text-sm font-medium text-[#FDE68A]">
                {errorMessage}
              </div>
            )}

            {isLoading && topTen.length === 0 ? (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center gap-3 text-[#F5F3EE]/70">
                <Loader2 className="h-8 w-8 animate-spin text-[#EAB308]" />
                <p className="text-base font-medium">
                  Đang tải Bảng vàng trực tuyến…
                </p>
              </div>
            ) : topTen.length === 0 ? (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/18 bg-black/15 p-8 text-center">
                <Trophy className="h-12 w-12 text-[#EAB308]" />
                <p className="mt-3 text-xl font-bold text-[#F5F3EE]">
                  Chưa có thí sinh nào trên Bảng vàng
                </p>
                <p className="mt-1.5 max-w-md text-sm text-[#F5F3EE]/68">
                  Quét mã QR bên phải để trở thành người đầu tiên chinh phục
                  ngôi vị Top 1!
                </p>
              </div>
            ) : (
              <motion.ul layout className="space-y-2.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {topTen.map((entry, idx) => {
                    const rank = idx + 1;
                    const isNew = Boolean(newIds[entry.id]);

                    const rowSurface =
                      rank === 1
                        ? "border-[#FACC15]/60 bg-gradient-to-r from-[#EAB308]/26 via-[#EAB308]/14 to-white/[0.06] shadow-[0_10px_28px_-12px_rgba(250,204,21,0.55)]"
                        : rank === 2
                        ? "border-slate-300/45 bg-gradient-to-r from-slate-200/18 via-slate-300/10 to-white/[0.05]"
                        : rank === 3
                        ? "border-[#F59E0B]/48 bg-gradient-to-r from-[#D97706]/22 via-[#D97706]/10 to-white/[0.05]"
                        : "border-white/12 bg-black/22";

                    return (
                      <motion.li
                        key={entry.id}
                        layout
                        initial={{ opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{
                          layout: {
                            type: "spring",
                            stiffness: 340,
                            damping: 30,
                          },
                          duration: 0.35,
                        }}
                        className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 sm:px-5 sm:py-3.5 ${rowSurface}`}
                      >
                        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                          {/* Rank Badge (Gold / Silver / Bronze / #4..#10) */}
                          <div className="flex w-16 shrink-0 items-center justify-center sm:w-20">
                            {rank === 1 ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FACC15]/75 bg-gradient-to-r from-[#FACC15] to-[#CA8A04] px-3 py-1 text-sm font-extrabold text-[#111815] shadow-md">
                                <Crown className="h-4 w-4" />
                                <span>#1</span>
                              </span>
                            ) : rank === 2 ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/75 bg-gradient-to-r from-slate-100 to-slate-300 px-3 py-1 text-sm font-extrabold text-[#111815] shadow-sm">
                                <Medal className="h-4 w-4" />
                                <span>#2</span>
                              </span>
                            ) : rank === 3 ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FBBF24]/70 bg-gradient-to-r from-[#F59E0B] to-[#B45309] px-3 py-1 text-sm font-extrabold text-[#111815] shadow-sm">
                                <Medal className="h-4 w-4" />
                                <span>#3</span>
                              </span>
                            ) : (
                              <span className="font-mono text-lg font-extrabold text-[#F5F3EE]/70">
                                #{rank}
                              </span>
                            )}
                          </div>

                          {/* Player Name + Pulsing "MỚI" badge */}
                          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                            <span
                              className={`truncate font-bold tracking-tight ${
                                rank === 1
                                  ? "text-xl text-[#FEF08A] sm:text-2xl"
                                  : rank <= 3
                                  ? "text-lg text-white sm:text-xl"
                                  : "text-base text-[#F5F3EE] sm:text-lg"
                              }`}
                            >
                              {entry.name}
                            </span>

                            {isNew && (
                              <span className="inline-flex animate-pulse items-center rounded-full border border-[#34D399]/70 bg-[#34D399]/24 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-[#6EE7B7] shadow-[0_0_12px_rgba(52,211,153,0.45)]">
                                MỚI
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right: Score + Completion Time */}
                        <div className="flex shrink-0 items-center gap-4 sm:gap-6">
                          <span
                            className={`font-mono font-extrabold ${
                              rank === 1
                                ? "text-xl text-[#4ADE80] sm:text-2xl"
                                : "text-lg text-[#34D399] sm:text-xl"
                            }`}
                          >
                            {entry.score}/{entry.total}
                          </span>

                          <span className="inline-flex w-20 items-center justify-end gap-1.5 font-mono text-sm font-semibold text-[#F5F3EE]/82 sm:w-24 sm:text-base">
                            <Clock className="h-4 w-4 text-[#EAB308]" />
                            <span>{formatTvTime(entry.time_seconds)}</span>
                          </span>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN (35%): GIANT QR CODE CTA & LIVE STATS */}
        <aside className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#EAB308]/30 bg-white/10 shadow-2xl backdrop-blur-md">
          <BrocadeDivider variant="dark" height={10} />

          <div className="flex flex-1 flex-col items-center justify-center px-6 py-6 text-center sm:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EAB308]/45 bg-[#EAB308]/16 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FACC15]">
              <QrCode className="h-4 w-4" />
              <span>ĐẤU TRƯỜNG QUIZIZZ LIVE</span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[#FEF08A] sm:text-3xl">
              QUÉT MÃ QR ĐỂ PHÁ ĐẢO TOP 1!
            </h2>

            {/* Giant Crisp QR Code Card */}
            <div className="mt-5 w-full max-w-[290px] rounded-[28px] border-4 border-[#EAB308]/75 bg-white p-3.5 shadow-[0_24px_56px_-12px_rgba(234,179,8,0.4)]">
              <div className="aspect-square w-full overflow-hidden rounded-xl">
                <QrCodeSvg
                  value={TV_QR_TARGET_URL}
                  label={`Mã QR mở Đấu trường Giải đố ${TV_QR_TARGET_URL}`}
                />
              </div>
            </div>

            <p className="mt-4 rounded-full border border-white/14 bg-black/30 px-4 py-1.5 font-mono text-xs font-semibold text-[#F5F3EE]/85">
              stem.yasakiyuka29.workers.dev/giai-do
            </p>

            {/* Total Participant Counter */}
            <div className="mt-5 w-full rounded-2xl border border-white/15 bg-black/28 px-5 py-4">
              <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#F5F3EE]/68">
                <Users className="h-4 w-4 text-[#34D399]" />
                <span>Tổng số lượt đã tham gia</span>
              </p>
              <p
                id="tv-total-participants"
                className="mt-1 font-mono text-4xl font-extrabold text-[#FACC15] sm:text-5xl"
              >
                {totalCount}
              </p>
              <p className="mt-1 text-xs text-[#F5F3EE]/60">
                15 câu hỏi · Không cần đăng nhập · Cập nhật tức thì
              </p>
            </div>
          </div>

          <div className="space-y-0.5 border-t border-white/10 bg-black/22 px-4 py-3 text-center text-[11px] leading-relaxed text-[#F5F3EE]/74">
            <p>
              <span className="font-semibold">Design &amp; Code: </span>
              <strong className="font-bold text-[#EAB308]">Lưu Duy Lâm</strong>
            </p>
            <p className="text-[#F5F3EE]/68">
              <span className="font-semibold">Voiceover: </span>
              Đào Yến Như (VI) • Trần Trung Kiên (EN) • Mai &amp; Dua (Hmong)
            </p>
            <p className="font-mono text-[10px] text-[#F5F3EE]/52">
              © 2026 Lưu Duy Lâm
            </p>
          </div>
        </aside>
      </main>

      {/* Bottom Floating Quick Control Bar + 10s Refresh Countdown */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/14 bg-[#08130F]/92 px-4 py-2.5 backdrop-blur-2xl sm:px-8">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          {/* Quick Operator Controls (Admin-authenticated TV view) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="tv-seed-8-btn"
              onClick={() => void handleSeedEightDemo()}
              disabled={isSeeding || isClearing}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#EAB308] px-4 text-xs font-extrabold text-[#111815] shadow-sm transition-all hover:bg-[#facc15] active:scale-[0.98] disabled:opacity-55"
            >
              {isSeeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>Nạp 8 người mẫu</span>
            </button>

            <button
              type="button"
              id="tv-auto-demo-btn"
              onClick={() => {
                setAutoDemoEnabled((prev) => {
                  const next = !prev;
                  showToast(
                    next
                      ? "Đã bật Tự động nhảy điểm (mỗi 20–35 giây thêm 1 lượt mẫu)."
                      : "Đã tắt Tự động nhảy điểm."
                  );
                  return next;
                });
              }}
              aria-pressed={autoDemoEnabled}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 text-xs font-bold transition-all active:scale-[0.98] ${
                autoDemoEnabled
                  ? "border-[#34D399]/75 bg-[#34D399]/22 text-[#A7F3D0] shadow-[0_0_16px_-4px_rgba(52,211,153,0.6)]"
                  : "border-white/18 bg-white/[0.08] text-[#F5F3EE] hover:bg-white/[0.15]"
              }`}
            >
              <Zap
                className={`h-4 w-4 ${
                  autoDemoEnabled
                    ? "animate-pulse text-[#34D399]"
                    : "text-[#EAB308]"
                }`}
              />
              <span>
                Tự động nhảy điểm: {autoDemoEnabled ? "Bật" : "Tắt"}
              </span>
            </button>

            <button
              type="button"
              id="tv-clear-demo-btn"
              onClick={() => void handleClearDemo()}
              disabled={isClearing || isSeeding}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-red-400/40 bg-red-500/15 px-4 text-xs font-bold text-red-200 transition-colors hover:bg-red-500/28 disabled:opacity-55"
            >
              {isClearing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              <span>Xóa dữ liệu mẫu</span>
            </button>

            <button
              type="button"
              id="tv-snow-toggle-btn"
              onClick={toggleSnow}
              aria-pressed={hydrated && snowEnabled}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors ${
                hydrated && snowEnabled
                  ? "border-[#38BDF8]/55 bg-[#38BDF8]/18 text-[#BAE6FD]"
                  : "border-white/16 bg-white/[0.06] text-[#F5F3EE]/65 hover:bg-white/[0.12]"
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              <span>Tuyết rơi: {hydrated && snowEnabled ? "Bật" : "Tắt"}</span>
            </button>

            <button
              type="button"
              id="tv-admin-logout-btn"
              onClick={handleLockAdmin}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/16 bg-white/[0.06] px-3.5 text-xs font-semibold text-[#F5F3EE]/78 transition-colors hover:bg-white/[0.14] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất Admin</span>
            </button>
          </div>

          {/* Right: Live Toast Feedback + 10s Countdown Bar */}
          <div className="flex items-center gap-3">
            {statusToast && (
              <span className="hidden rounded-full border border-[#34D399]/40 bg-[#34D399]/16 px-3.5 py-1.5 text-xs font-semibold text-[#A7F3D0] xl:inline-flex">
                {statusToast}
              </span>
            )}

            <button
              type="button"
              id="tv-manual-refresh-btn"
              onClick={() => {
                setCountdown(REFRESH_INTERVAL_SECONDS);
                void fetchBoard(false);
              }}
              className="inline-flex min-h-[40px] items-center gap-2.5 rounded-full border border-white/16 bg-white/[0.07] px-3.5 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/[0.14]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#EAB308] ${
                  isLoading ? "animate-spin" : ""
                }`}
              />
              <span className="font-mono">
                Tự cập nhật sau {countdown}s
              </span>
              <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/15">
                <span
                  style={{ width: `${countdownProgress}%` }}
                  className="block h-full rounded-full bg-[#EAB308] transition-all duration-700"
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
