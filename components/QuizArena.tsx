"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CloudCheck,
  CloudOff,
  HelpCircle,
  Lightbulb,
  Loader2,
  Lock,
  PencilLine,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import {
  AdminLoginModal,
  readStoredAdminKey,
} from "@/components/AdminLoginModal";
import { BrocadeDivider } from "@/components/BrocadeDivider";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import {
  LeaderboardTable,
  type LeaderboardEntry,
} from "@/components/LeaderboardTable";
import { SiteFooter } from "@/components/SiteFooter";
import { TvLeaderboardView } from "@/components/TvLeaderboardView";
import { useAppContext } from "@/context/AppContext";
import { QUIZ_QUESTIONS } from "@/data/quizQuestions";

type ArenaPhase = "lobby" | "playing" | "finished";
type SubmitStatus = "idle" | "submitting" | "saved" | "error";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function StandardQuizArena() {
  const router = useRouter();
  const { playerName, lang, hydrated, setPlayerName, openEditName } =
    useAppContext();
  const isVi = lang !== "en";

  const [inlineName, setInlineName] = useState("");
  const [nameError, setNameError] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const [phase, setPhase] = useState<ArenaPhase>("lobby");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showReview, setShowReview] = useState(false);
  const [isLeaderboardModalOpen, setIsLeaderboardModalOpen] = useState(false);

  const startTimestampRef = useRef<number | null>(null);
  const hasSubmittedRunRef = useRef<boolean>(false);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoadingBoard, setIsLoadingBoard] = useState(false);
  const [boardError, setBoardError] = useState<string | null>(null);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  const [submitErrorMsg, setSubmitErrorMsg] = useState<string | null>(null);
  const [highlightedEntryId, setHighlightedEntryId] = useState<number | null>(
    null
  );

  const fetchLeaderboard = useCallback(async () => {
    setIsLoadingBoard(true);
    setBoardError(null);
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error(
          isVi
            ? "Endpoint /api/leaderboard hoạt động khi chạy trên Cloudflare Workers/Pages + D1."
            : "The /api/leaderboard endpoint runs on Cloudflare Workers/Pages + D1."
        );
      }
      const data = (await res.json()) as {
        entries?: LeaderboardEntry[];
        error?: string;
      };
      if (data.error && !Array.isArray(data.entries)) {
        throw new Error(data.error);
      }
      setLeaderboard(Array.isArray(data.entries) ? data.entries : []);
    } catch (err) {
      setBoardError(
        err instanceof Error
          ? err.message
          : isVi
          ? "Không thể tải bảng xếp hạng lúc này."
          : "Unable to load the leaderboard right now."
      );
    } finally {
      setIsLoadingBoard(false);
    }
  }, [isVi]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        void fetchLeaderboard();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [fetchLeaderboard]);

  useEffect(() => {
    if (phase !== "playing") return;
    const interval = window.setInterval(() => {
      if (startTimestampRef.current !== null) {
        const secs = Math.max(
          0,
          Math.floor((Date.now() - startTimestampRef.current) / 1000)
        );
        setElapsedSeconds(secs);
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [phase]);

  const submitScoreToServer = useCallback(
    async (
      finalName: string,
      finalScore: number,
      finalTotal: number,
      finalTimeSeconds: number
    ) => {
      setSubmitStatus("submitting");
      setSubmitErrorMsg(null);
      try {
        const res = await fetch("/api/leaderboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: finalName,
            score: finalScore,
            total: finalTotal,
            time_seconds: finalTimeSeconds,
            is_demo: 0,
          }),
        });
        const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
        if (!res.ok || !contentType.includes("application/json")) {
          throw new Error(
            isVi
              ? "Không thể lưu điểm lên máy chủ (/api/leaderboard cần Cloudflare D1)."
              : "Could not save score to server (/api/leaderboard requires Cloudflare D1)."
          );
        }
        const payload = (await res.json()) as {
          success?: boolean;
          entry?: LeaderboardEntry;
          error?: string;
        };
        if (!payload.success) {
          throw new Error(payload.error || "Failed to save score.");
        }
        if (payload.entry?.id) {
          setHighlightedEntryId(payload.entry.id);
        }
        setSubmitStatus("saved");
        await fetchLeaderboard();
      } catch (err) {
        setSubmitStatus("error");
        setSubmitErrorMsg(
          err instanceof Error
            ? err.message
            : isVi
            ? "Gửi điểm thất bại."
            : "Score submission failed."
        );
      }
    },
    [fetchLeaderboard, isVi]
  );

  const beginQuizRun = useCallback(() => {
    hasSubmittedRunRef.current = false;
    startTimestampRef.current = Date.now();
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers([]);
    setScore(0);
    setElapsedSeconds(0);
    setShowReview(false);
    setSubmitStatus("idle");
    setSubmitErrorMsg(null);
    setHighlightedEntryId(null);
    setPhase("playing");
  }, []);

  const handleInlineNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inlineName.trim();
    if (!cleaned) {
      setNameError(true);
      return;
    }
    setNameError(false);
    setPlayerName(cleaned);
    beginQuizRun();
  };

  const currentQuestion = QUIZ_QUESTIONS[currentIdx];
  const isAnswered = selectedOption !== null;
  const totalQuestions = QUIZ_QUESTIONS.length;

  const handleSelectOption = (optIndex: number) => {
    if (isAnswered) return;
    setSelectedOption(optIndex);
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIdx] = optIndex;
      return next;
    });
    if (optIndex === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!isAnswered) return;

    if (currentIdx + 1 < totalQuestions) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    const finalTime =
      startTimestampRef.current !== null
        ? Math.max(1, Math.round((Date.now() - startTimestampRef.current) / 1000))
        : Math.max(1, elapsedSeconds);
    setElapsedSeconds(finalTime);
    setPhase("finished");

    if (!hasSubmittedRunRef.current) {
      hasSubmittedRunRef.current = true;
      const activePlayer = (playerName || inlineName).trim() || "Thí sinh STEM";
      void submitScoreToServer(activePlayer, score, totalQuestions, finalTime);
    }
  };

  const handleRetrySubmit = () => {
    const activePlayer = (playerName || inlineName).trim() || "Thí sinh STEM";
    void submitScoreToServer(
      activePlayer,
      score,
      totalQuestions,
      Math.max(1, elapsedSeconds)
    );
  };

  const answeredProgressCount =
    phase === "finished"
      ? totalQuestions
      : currentIdx + (isAnswered ? 1 : 0);
  const progressPercent = Math.round(
    (answeredProgressCount / totalQuestions) * 100
  );

  const accuracyPercent = Math.round((score / totalQuestions) * 100);
  const rankMessage =
    score >= 13
      ? isVi
        ? "Xuất sắc! Sứ giả Tri thức Bản địa vùng cao"
        : "Outstanding! Highland Indigenous Knowledge Ambassador"
      : score >= 10
      ? isVi
        ? "Tuyệt vời! Bạn rất am hiểu di sản & khoa học STEM"
        : "Great job! Strong grasp of highland heritage & STEM"
      : isVi
      ? "Cố lên! Hãy khám phá thêm 6 địa danh rồi thử lại nhé"
      : "Nice effort! Explore the 6 landmarks and try again";

  const handleViewLeaderboardNow = useCallback(() => {
    void fetchLeaderboard();
    if (phase === "playing") {
      setIsLeaderboardModalOpen(true);
      return;
    }
    const el = document.getElementById("leaderboard-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      setIsLeaderboardModalOpen(true);
    }
  }, [fetchLeaderboard, phase]);

  const activeRankPosition =
    highlightedEntryId !== null
      ? leaderboard.findIndex((item) => item.id === highlightedEntryId) + 1
      : 0;

  return (
    <div className="relative isolate flex min-h-screen flex-col">
      {/* Unified dark atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-[#13261C]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 55% at 14% 10%, rgba(234, 179, 8, 0.14) 0%, transparent 65%), radial-gradient(ellipse 65% 50% at 88% 80%, rgba(52, 211, 153, 0.12) 0%, transparent 65%)",
        }}
      />

      <Header accentColor="#EAB308" />
      <EditNameModal />

      <main className="mx-auto w-full max-w-6xl flex-1 px-3.5 py-6 sm:px-6 sm:py-9 lg:px-8">
        {/* Arena Title Banner */}
        <section className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
          <BrocadeDivider variant="dark" height={14} />

          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-9 sm:py-8">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-[#EAB308]">
                {isVi
                  ? "Đấu trường Quizizz · Gian hàng STEM Khối 12"
                  : "Quizizz Arena · Grade 12 STEM Booth"}
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#F5F3EE] sm:text-3xl lg:text-[34px]">
                {isVi
                  ? "CHINH PHỤC TRI THỨC BẢN ĐỊA"
                  : "CONQUER INDIGENOUS KNOWLEDGE"}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#F5F3EE]/80 sm:text-base">
                {isVi
                  ? "15 câu hỏi trắc nghiệm về 6 địa danh di sản, dược liệu vùng cao, cảnh báo sạt lở và công nghệ NFC. Không cần đăng nhập — nhập tên và tranh tài trên Bảng xếp hạng Top 50!"
                  : "15 multiple-choice questions spanning 6 heritage landmarks, medicinal plants, landslide science, and NFC physics. No login required — enter your name and compete on the Top 50 Leaderboard!"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                id="quiz-view-leaderboard-now-btn"
                onClick={handleViewLeaderboardNow}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#EAB308] px-5 text-sm font-bold text-[#111815] shadow-md transition-all hover:bg-[#facc15] active:scale-[0.98]"
              >
                <Trophy className="h-4 w-4" />
                <span>
                  {isVi ? "Xem bảng xếp hạng ngay" : "View Leaderboard Now"}
                </span>
              </button>

              <button
                type="button"
                id="quiz-admin-login-btn"
                onClick={() => {
                  if (readStoredAdminKey()) {
                    router.push("/giai-do?tv=1");
                  } else {
                    setIsAdminModalOpen(true);
                  }
                }}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-4 text-sm font-semibold text-[#F5F3EE] transition-colors hover:border-[#EAB308]/55 hover:bg-white/[0.15]"
              >
                <Lock className="h-4 w-4 text-[#EAB308]" />
                <span>{isVi ? "Đăng nhập Admin" : "Admin Login"}</span>
              </button>

              <Link
                href="/"
                id="quiz-back-diorama-link"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/18 bg-white/[0.08] px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:bg-white/[0.16]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{isVi ? "Về hành trình 6 địa danh" : "Back to Landmarks"}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* PHASE 1: LOBBY */}
        {phase === "lobby" && (
          <div className="mt-7 grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.05fr_1.15fr]">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
              <BrocadeDivider variant="dark" height={12} />
              <div className="p-5 sm:p-7">
              {hydrated && !playerName ? (
                <form onSubmit={handleInlineNameSubmit} className="space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAB308]/18 text-[#EAB308]">
                      <UserRound className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-[#F5F3EE]">
                        {isVi
                          ? "Nhập tên để vào Đấu trường"
                          : "Enter Your Name to Join"}
                      </h2>
                      <p className="mt-1 text-sm text-[#F5F3EE]/72">
                        {isVi
                          ? "Không cần tài khoản. Tên của bạn sẽ hiển thị trên Bảng xếp hạng Top 50 sau khi hoàn thành."
                          : "No account needed. Your name will appear on the Top 50 Leaderboard once you finish."}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="quiz-direct-name-input"
                      className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F3EE]/72"
                    >
                      {isVi ? "Họ tên hoặc biệt danh" : "Full name or nickname"}
                    </label>
                    <input
                      id="quiz-direct-name-input"
                      type="text"
                      autoFocus
                      maxLength={48}
                      value={inlineName}
                      onChange={(e) => {
                        setInlineName(e.target.value);
                        if (nameError) setNameError(false);
                      }}
                      placeholder={
                        isVi ? "Ví dụ: Trần Gia Huy - 12A1" : "e.g. Gia Huy - 12A1"
                      }
                      className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-white/[0.08] px-4 py-3 text-base text-[#F5F3EE] placeholder:text-[#F5F3EE]/45 focus:border-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#EAB308]/25"
                    />
                    {nameError && (
                      <p className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                        {isVi
                          ? "Vui lòng nhập tên trước khi bắt đầu thi đấu."
                          : "Please enter your name before starting."}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    id="quiz-direct-start-btn"
                    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EAB308] px-6 py-3.5 text-base font-bold text-[#111815] shadow-md transition-colors hover:bg-[#facc15]"
                  >
                    <Play className="h-4.5 w-4.5 fill-current" />
                    <span>
                      {isVi
                        ? "Lưu tên & Bắt đầu thi đấu (15 câu)"
                        : "Save Name & Start Quiz (15 Questions)"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleViewLeaderboardNow}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-white/18 bg-white/[0.06] px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:border-[#EAB308]/45 hover:bg-white/[0.12]"
                  >
                    <Trophy className="h-4 w-4 text-[#EAB308]" />
                    <span>
                      {isVi
                        ? "Xem bảng xếp hạng Top 50 ngay"
                        : "Jump to Top 50 Leaderboard"}
                    </span>
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAB308] text-[#111815]">
                        <UserRound className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F5F3EE]/58">
                          {isVi ? "Thí sinh sẵn sàng" : "Participant Ready"}
                        </p>
                        <p
                          id="quiz-player-display-name"
                          className="truncate font-serif text-lg font-semibold text-[#F5F3EE]"
                        >
                          {hydrated ? playerName : "…"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={openEditName}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-white/16 bg-white/[0.08] px-3.5 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/[0.16]"
                    >
                      <PencilLine className="h-3.5 w-3.5" />
                      <span>{isVi ? "Đổi tên" : "Edit"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3.5">
                      <p className="font-mono text-xl font-semibold text-[#34D399]">
                        15
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#F5F3EE]/68">
                        {isVi ? "Câu hỏi" : "Questions"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3.5">
                      <p className="font-mono text-xl font-semibold text-[#38BDF8]">
                        1s
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#F5F3EE]/68">
                        {isVi ? "Đếm giây" : "Live Timer"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3.5">
                      <p className="font-mono text-xl font-semibold text-[#EAB308]">
                        Top 50
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#F5F3EE]/68">
                        {isVi ? "Xếp hạng" : "Leaderboard"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    id="quiz-start-btn"
                    disabled={!hydrated || !playerName}
                    onClick={beginQuizRun}
                    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EAB308] px-6 py-4 text-base font-bold text-[#111815] shadow-md transition-all hover:bg-[#facc15] active:scale-[0.99] disabled:opacity-50"
                  >
                    <Play className="h-4.5 w-4.5 fill-current" />
                    <span>
                      {isVi ? "Bắt đầu thi đấu ngay" : "Start Quiz Challenge"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleViewLeaderboardNow}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-white/18 bg-white/[0.06] px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:border-[#EAB308]/45 hover:bg-white/[0.12]"
                  >
                    <Trophy className="h-4 w-4 text-[#EAB308]" />
                    <span>
                      {isVi
                        ? "Xem bảng xếp hạng Top 50 ngay"
                        : "Jump to Top 50 Leaderboard"}
                    </span>
                  </button>
                </div>
              )}
              </div>
            </div>

            <LeaderboardTable
              entries={leaderboard}
              lang={lang}
              isLoading={isLoadingBoard}
              errorMessage={boardError}
              highlightedId={highlightedEntryId}
              currentPlayerName={playerName}
              onRefresh={() => void fetchLeaderboard()}
            />
          </div>
        )}

        {/* PHASE 2: ACTIVE 15-QUESTION QUIZ GAMEPLAY */}
        {phase === "playing" && currentQuestion && (
          <section
            id="quiz-active-stage"
            className="mx-auto mt-7 max-w-3xl space-y-5"
          >
            <div className="glass-panel rounded-[24px] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    id="quiz-question-counter"
                    className="rounded-full bg-[#EAB308] px-3.5 py-1 font-mono text-xs font-bold text-[#111815]"
                  >
                    {isVi
                      ? `Câu ${currentIdx + 1} / ${totalQuestions}`
                      : `Q ${currentIdx + 1} / ${totalQuestions}`}
                  </span>
                  <span className="text-xs font-semibold text-[#34D399]">
                    {isVi ? currentQuestion.topic_vi : currentQuestion.topic_en}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    id="quiz-live-score"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/18 px-3 py-1 font-mono text-xs font-semibold text-[#6EE7B7]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {score} {isVi ? "đúng" : "correct"}
                    </span>
                  </span>

                  <span
                    id="quiz-live-timer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 font-mono text-xs font-semibold text-[#F5F3EE]"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#EAB308]" />
                    <span>
                      {formatClock(elapsedSeconds)} ({elapsedSeconds}s)
                    </span>
                  </span>
                </div>
              </div>

              <div
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/12"
              >
                <div
                  style={{ width: `${progressPercent}%` }}
                  className="h-full rounded-full bg-[#EAB308] transition-all duration-300"
                />
              </div>
            </div>

            <motion.article
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md"
            >
              <BrocadeDivider variant="dark" height={12} />

              <div className="p-5 sm:p-8">
              <div className="flex items-start gap-3">
                <HelpCircle className="mt-1 h-5 w-5 shrink-0 text-[#EAB308]" />
                <h2
                  id="quiz-question-text"
                  className="text-xl font-bold leading-snug text-[#F5F3EE] sm:text-2xl"
                >
                  {isVi
                    ? `Câu ${currentQuestion.id}: ${currentQuestion.question_vi}`
                    : `Q${currentQuestion.id}: ${currentQuestion.question_en}`}
                </h2>
              </div>

              {/* 4 Elevated Floating Answer Cards (A / B / C / D) */}
              <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {(isVi
                  ? currentQuestion.options_vi
                  : currentQuestion.options_en
                ).map((optionText, idx) => {
                  const isCorrectOpt = idx === currentQuestion.correctIndex;
                  const isSelectedOpt = idx === selectedOption;

                  let buttonStyle =
                    "border-white/18 bg-white/[0.08] text-[#F5F3EE] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.65)] hover:-translate-y-0.5 hover:border-[#EAB308]/80 hover:bg-white/[0.14] hover:shadow-[0_18px_36px_-14px_rgba(234,179,8,0.3)] cursor-pointer active:translate-y-0";
                  let badgeStyle =
                    "border border-[#EAB308]/40 bg-[#EAB308]/16 text-[#FACC15] group-hover:bg-[#EAB308] group-hover:text-[#111815] group-hover:border-[#EAB308]";

                  if (isAnswered) {
                    if (isCorrectOpt) {
                      buttonStyle =
                        "border-[#22C55E] bg-[#16A34A]/28 text-[#DCFCE7] shadow-[0_12px_28px_-12px_rgba(34,197,94,0.45)] cursor-default";
                      badgeStyle = "border border-[#4ADE80] bg-[#22C55E] text-[#052E16]";
                    } else if (isSelectedOpt && !isCorrectOpt) {
                      buttonStyle =
                        "border-[#EF4444] bg-[#DC2626]/28 text-[#FEE2E2] shadow-[0_12px_28px_-12px_rgba(239,68,68,0.4)] cursor-default";
                      badgeStyle = "border border-[#F87171] bg-[#EF4444] text-white";
                    } else {
                      buttonStyle =
                        "border-white/8 bg-white/[0.03] text-[#F5F3EE]/45 opacity-55 cursor-default";
                      badgeStyle = "border border-white/10 bg-white/8 text-[#F5F3EE]/45";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      id={`quiz-option-${idx}`}
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`group flex min-h-[64px] w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200 sm:px-5 sm:py-4 ${buttonStyle}`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-extrabold shadow-xs transition-colors ${badgeStyle}`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-sm font-semibold leading-snug sm:text-[15px]">
                          {optionText}
                        </span>
                      </div>

                      {isAnswered && isCorrectOpt && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4ADE80]" />
                      )}
                      {isAnswered && isSelectedOpt && !isCorrectOpt && (
                        <XCircle className="h-5 w-5 shrink-0 text-[#F87171]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="animate-modal-reveal mt-6 space-y-4">
                  <div
                    id="quiz-explanation-box"
                    className={`rounded-2xl border p-4 sm:p-5 ${
                      selectedOption === currentQuestion.correctIndex
                        ? "border-[#22C55E]/35 bg-[#16A34A]/15"
                        : "border-[#EAB308]/35 bg-[#EAB308]/12"
                    }`}
                  >
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#EAB308]">
                      <Lightbulb className="h-4 w-4" />
                      <span>
                        {isVi ? "Giải thích nhanh" : "Quick Explanation"}
                      </span>
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#F5F3EE]/90 sm:text-[15px]">
                      {isVi
                        ? currentQuestion.explanation_vi
                        : currentQuestion.explanation_en}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      id="quiz-next-btn"
                      onClick={handleNextQuestion}
                      className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#EAB308] px-6 text-sm font-semibold text-[#111815] shadow-sm transition-colors hover:bg-[#facc15] sm:text-base"
                    >
                      <span>
                        {currentIdx + 1 < totalQuestions
                          ? isVi
                            ? "Câu tiếp theo"
                            : "Next Question"
                          : isVi
                          ? "Hoàn thành & Xem bảng xếp hạng"
                          : "Finish & View Leaderboard"}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              </div>
            </motion.article>
          </section>
        )}

        {/* PHASE 3: COMPLETION SUMMARY + TOP 50 LEADERBOARD */}
        {phase === "finished" && (
          <div id="quiz-result-screen" className="mt-7 space-y-7">
            <section className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-md">
              <BrocadeDivider variant="dark" height={14} />
              <div className="border-b border-white/12 bg-white/[0.05] px-6 py-7 sm:px-9">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.15em] text-[#EAB308]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {isVi ? "Hoàn thành thử thách" : "Challenge Completed"}
                      </span>
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F5F3EE] sm:text-3xl">
                      {rankMessage}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#F5F3EE]/75">
                      {isVi ? "Thí sinh:" : "Participant:"}{" "}
                      <strong className="font-semibold text-white">
                        {playerName || inlineName}
                      </strong>
                    </p>
                  </div>

                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAB308]/18 text-[#EAB308]">
                    <Trophy className="h-8 w-8" />
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F3EE]/58">
                      {isVi ? "Tổng số câu đúng" : "Total Score"}
                    </p>
                    <p
                      id="quiz-final-score"
                      className="mt-1 font-mono text-3xl font-bold text-[#34D399]"
                    >
                      {score} / {totalQuestions}
                    </p>
                    <p className="mt-0.5 text-xs text-[#F5F3EE]/68">
                      {isVi
                        ? `Độ chính xác ${accuracyPercent}%`
                        : `${accuracyPercent}% accuracy`}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F3EE]/58">
                      {isVi ? "Tổng thời gian làm bài" : "Total Time"}
                    </p>
                    <p
                      id="quiz-final-time"
                      className="mt-1 font-mono text-3xl font-bold text-[#EAB308]"
                    >
                      {elapsedSeconds}s
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#F5F3EE]/68">
                      {formatClock(elapsedSeconds)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/12 bg-white/[0.05] px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#F5F3EE]/58">
                      {isVi ? "Trạng thái Bảng xếp hạng" : "Leaderboard Sync"}
                    </p>
                    <div
                      id="quiz-submit-status"
                      className="mt-2 flex items-center gap-2 text-sm font-semibold"
                    >
                      {submitStatus === "submitting" && (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-[#EAB308]" />
                          <span className="text-[#F5F3EE]/85">
                            {isVi ? "Đang gửi điểm…" : "Saving score…"}
                          </span>
                        </>
                      )}
                      {submitStatus === "saved" && (
                        <>
                          <CloudCheck className="h-5 w-5 text-[#34D399]" />
                          <span className="text-[#34D399]">
                            {activeRankPosition > 0
                              ? isVi
                                ? `Đã lưu · Hạng #${activeRankPosition}`
                                : `Saved · Rank #${activeRankPosition}`
                              : isVi
                              ? "Đã lưu lên máy chủ"
                              : "Saved to server"}
                          </span>
                        </>
                      )}
                      {submitStatus === "error" && (
                        <div className="space-y-1.5">
                          <span className="inline-flex items-center gap-1.5 text-[#FCA5A5]">
                            <CloudOff className="h-4 w-4 shrink-0" />
                            <span>
                              {isVi ? "Chưa gửi được điểm" : "Sync failed"}
                            </span>
                          </span>
                          {submitErrorMsg && (
                            <p className="text-[11px] font-normal text-[#F5F3EE]/65">
                              {submitErrorMsg}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={handleRetrySubmit}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#EAB308] px-3.5 text-xs font-semibold text-[#111815] hover:bg-[#facc15]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>{isVi ? "Thử gửi lại" : "Retry"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    id="quiz-play-again-btn"
                    onClick={beginQuizRun}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#EAB308] px-6 text-sm font-semibold text-[#111815] transition-colors hover:bg-[#facc15]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{isVi ? "Thi lại" : "Play Again"}</span>
                  </button>

                  <button
                    type="button"
                    id="quiz-toggle-review-btn"
                    onClick={() => setShowReview((v) => !v)}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/16 bg-white/[0.08] px-5 text-sm font-semibold text-[#F5F3EE] transition-colors hover:bg-white/[0.15]"
                  >
                    <Lightbulb className="h-4 w-4 text-[#EAB308]" />
                    <span>
                      {showReview
                        ? isVi
                          ? "Ẩn chi tiết đáp án"
                          : "Hide Answer Review"
                        : isVi
                        ? "Xem lại 15 câu hỏi"
                        : "Review All 15 Questions"}
                    </span>
                  </button>

                  <Link
                    href="/"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/16 bg-white/[0.05] px-5 text-sm font-semibold text-[#F5F3EE]/85 transition-colors hover:bg-white/[0.12] hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{isVi ? "Khám phá 6 địa danh" : "Explore Landmarks"}</span>
                  </Link>
                </div>

                {showReview && (
                  <div className="mt-6 space-y-3 border-t border-white/12 pt-6">
                    {QUIZ_QUESTIONS.map((q, idx) => {
                      const picked = answers[idx];
                      const correct = picked === q.correctIndex;
                      const opts = isVi ? q.options_vi : q.options_en;
                      return (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-semibold text-[#F5F3EE]">
                              {isVi
                                ? `Câu ${q.id}: ${q.question_vi}`
                                : `Q${q.id}: ${q.question_en}`}
                            </p>
                            {correct ? (
                              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#4ADE80]" />
                            ) : (
                              <XCircle className="h-4.5 w-4.5 shrink-0 text-[#F87171]" />
                            )}
                          </div>
                          <p className="mt-1.5 text-xs text-[#6EE7B7]">
                            <strong>{isVi ? "Đáp án đúng:" : "Correct:"}</strong>{" "}
                            {OPTION_LETTERS[q.correctIndex]}. {opts[q.correctIndex]}
                          </p>
                          {!correct && picked !== undefined && (
                            <p className="mt-0.5 text-xs text-[#FCA5A5]">
                              <strong>{isVi ? "Bạn đã chọn:" : "Your answer:"}</strong>{" "}
                              {OPTION_LETTERS[picked]}. {opts[picked]}
                            </p>
                          )}
                          <p className="mt-1.5 text-xs text-[#F5F3EE]/72">
                            {isVi ? q.explanation_vi : q.explanation_en}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            <LeaderboardTable
              entries={leaderboard}
              lang={lang}
              isLoading={isLoadingBoard}
              errorMessage={boardError}
              highlightedId={highlightedEntryId}
              currentPlayerName={playerName || inlineName}
              onRefresh={() => void fetchLeaderboard()}
            />
          </div>
        )}

        <SiteFooter lang={lang} variant="dark" accentColor="#EAB308" />
      </main>

      {/* Instant Leaderboard Modal (allows checking Top 50 anytime even mid-quiz) */}
      {isLeaderboardModalOpen && (
        <div
          id="quiz-leaderboard-modal"
          role="dialog"
          aria-modal="true"
          aria-label={isVi ? "Bảng xếp hạng Top 50" : "Top 50 Leaderboard"}
          onClick={() => setIsLeaderboardModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-reveal relative max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-3xl"
          >
            <div className="mb-2.5 flex justify-end">
              <button
                type="button"
                id="quiz-leaderboard-modal-close"
                onClick={() => setIsLeaderboardModalOpen(false)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-4 text-xs font-semibold text-[#F5F3EE] backdrop-blur-md hover:bg-black/90"
              >
                <X className="h-4 w-4" />
                <span>{isVi ? "Đóng bảng xếp hạng" : "Close Leaderboard"}</span>
              </button>
            </div>
            <LeaderboardTable
              entries={leaderboard}
              lang={lang}
              isLoading={isLoadingBoard}
              errorMessage={boardError}
              highlightedId={highlightedEntryId}
              currentPlayerName={playerName || inlineName}
              onRefresh={() => void fetchLeaderboard()}
            />
          </div>
        </div>
      )}
      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onSuccess={() => {
          setIsAdminModalOpen(false);
          router.push("/giai-do?tv=1");
        }}
      />
    </div>
  );
}

function QuizArenaModeRouter() {
  const searchParams = useSearchParams();
  const isTvMode = searchParams.get("tv") === "1";

  if (isTvMode) {
    return <TvLeaderboardView />;
  }

  return <StandardQuizArena />;
}

/**
 * Wraps `useSearchParams()` (?tv=1) inside a React `<Suspense>` boundary
 * so Next.js static export (`output: 'export'`) builds cleanly on Cloudflare.
 */
export function QuizArena() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#13261C]" />}>
      <QuizArenaModeRouter />
    </Suspense>
  );
}
