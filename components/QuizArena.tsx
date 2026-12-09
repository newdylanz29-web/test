"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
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
  PencilLine,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  UserRound,
  XCircle,
} from "lucide-react";
import { EditNameModal } from "@/components/EditNameModal";
import { Header } from "@/components/Header";
import {
  LeaderboardTable,
  type LeaderboardEntry,
} from "@/components/LeaderboardTable";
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

export function QuizArena() {
  const { playerName, lang, hydrated, setPlayerName, openEditName } =
    useAppContext();
  const isVi = lang === "vi";

  // Direct-visit inline name input state (when /giai-do is opened without saved playerName)
  const [inlineName, setInlineName] = useState("");
  const [nameError, setNameError] = useState(false);

  // Quiz state
  const [phase, setPhase] = useState<ArenaPhase>("lobby");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showReview, setShowReview] = useState(false);

  const startTimestampRef = useRef<number | null>(null);
  const hasSubmittedRunRef = useRef<boolean>(false);

  // Leaderboard state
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
            ? "Endpoint /api/leaderboard cần chạy trên Cloudflare Pages Functions + D1 (hoặc npx wrangler pages dev out)."
            : "The /api/leaderboard endpoint runs on Cloudflare Pages Functions + D1 (or npx wrangler pages dev out)."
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

  // Load leaderboard on mount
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

  // Live timer (accurate wall-clock seconds while playing)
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
          }),
        });
        const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
        if (!res.ok || !contentType.includes("application/json")) {
          throw new Error(
            isVi
              ? "Không thể lưu điểm lên máy chủ (/api/leaderboard cần Cloudflare Pages Functions + D1)."
              : "Could not save score to server (/api/leaderboard requires Cloudflare Pages Functions + D1)."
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

    // Completed Question 15 -> freeze exact elapsed time, finish, POST & refresh leaderboard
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
      ? "Cố lên! Hãy khám phá thêm trên sa bàn 3D rồi thử lại nhé"
      : "Nice effort! Explore the 3D diorama and try again";

  const activeRankPosition =
    highlightedEntryId !== null
      ? leaderboard.findIndex((item) => item.id === highlightedEntryId) + 1
      : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <EditNameModal />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Arena Title Banner */}
        <section className="relative overflow-hidden rounded-[28px] border border-[rgba(26,34,29,0.12)] bg-[#fbf9f4] px-6 py-7 shadow-[0_14px_38px_-16px_rgba(26,34,29,0.1)] sm:px-9 sm:py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.15em] text-[#a83529]">
                {isVi
                  ? "Đấu trường Quizizz · Gian hàng STEM Khối 12"
                  : "Quizizz Arena · Grade 12 STEM Booth"}
              </p>
              <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#1a221d] sm:text-3xl lg:text-[34px]">
                {isVi
                  ? "CHINH PHỤC TRI THỨC BẢN ĐỊA"
                  : "CONQUER INDIGENOUS KNOWLEDGE"}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#445049] sm:text-base">
                {isVi
                  ? "15 câu hỏi trắc nghiệm về 6 địa danh di sản, dược liệu vùng cao, cảnh báo sạt lở và công nghệ NFC. Không cần đăng nhập — nhập tên và tranh tài trên Bảng xếp hạng Top 50!"
                  : "15 multiple-choice questions spanning 6 heritage landmarks, medicinal plants, landslide science, and NFC physics. No login required — enter your name and compete on the Top 50 Leaderboard!"}
              </p>
            </div>

            <Link
              href="/"
              id="quiz-back-diorama-link"
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(26,34,29,0.16)] bg-[#f6f2ea] px-4 py-2 text-xs font-semibold text-[#1a221d] transition-colors hover:border-[#1d4d3d]/45 hover:bg-[#e3eee9]/60 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isVi ? "Về sa bàn 3D" : "Back to 3D Diorama"}</span>
            </Link>
          </div>
        </section>

        {/* PHASE 1: LOBBY (Inline name entry if accessed directly without saved name + Start + Top 50) */}
        {phase === "lobby" && (
          <div className="mt-7 grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.05fr_1.15fr]">
            {/* Left: Direct Player Name Card / Start Arena */}
            <div className="museum-card rounded-[26px] p-6 sm:p-7">
              {hydrated && !playerName ? (
                <form onSubmit={handleInlineNameSubmit} className="space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e3eee9] text-[#1d4d3d]">
                      <UserRound className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-[#1a221d]">
                        {isVi
                          ? "Nhập tên để vào Đấu trường"
                          : "Enter Your Name to Join"}
                      </h2>
                      <p className="mt-1 text-sm text-[#526058]">
                        {isVi
                          ? "Không cần tài khoản. Tên của bạn sẽ hiển thị trên Bảng xếp hạng Top 50 sau khi hoàn thành."
                          : "No account needed. Your name will appear on the Top 50 Leaderboard once you finish."}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="quiz-direct-name-input"
                      className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#445049]"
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
                      className="w-full rounded-2xl border border-[rgba(26,34,29,0.22)] bg-white px-4 py-3 text-base text-[#1a221d] placeholder:text-[#8a948e] focus:border-[#1d4d3d] focus:outline-none focus:ring-2 focus:ring-[#1d4d3d]/20"
                    />
                    {nameError && (
                      <p className="mt-1.5 text-xs font-medium text-[#a83529]">
                        {isVi
                          ? "Vui lòng nhập tên trước khi bắt đầu thi đấu."
                          : "Please enter your name before starting."}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    id="quiz-direct-start-btn"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1d4d3d] px-6 py-3.5 text-sm font-semibold text-[#fbf9f4] shadow-md transition-colors hover:bg-[#14392c] sm:text-base"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>
                      {isVi
                        ? "Lưu tên & Bắt đầu thi đấu (15 câu)"
                        : "Save Name & Start Quiz (15 Questions)"}
                    </span>
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#f3ede2] px-4 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1d4d3d] text-[#fbf9f4]">
                        <UserRound className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6c7770]">
                          {isVi ? "Thí sinh sẵn sàng" : "Participant Ready"}
                        </p>
                        <p
                          id="quiz-player-display-name"
                          className="truncate font-serif text-lg font-semibold text-[#1a221d]"
                        >
                          {hydrated ? playerName : "…"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={openEditName}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(26,34,29,0.16)] bg-[#fbf9f4] px-3 py-1.5 text-xs font-semibold text-[#445049] transition-colors hover:border-[#1d4d3d]/45 hover:text-[#1a221d]"
                    >
                      <PencilLine className="h-3.5 w-3.5" />
                      <span>{isVi ? "Đổi tên" : "Edit"}</span>
                    </button>
                  </div>

                  {/* Rules Grid */}
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-2xl border border-[rgba(26,34,29,0.1)] bg-[#f6f2ea]/75 px-3 py-3.5">
                      <p className="font-mono text-xl font-semibold text-[#1d4d3d]">
                        15
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#526058]">
                        {isVi ? "Câu hỏi" : "Questions"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[rgba(26,34,29,0.1)] bg-[#f6f2ea]/75 px-3 py-3.5">
                      <p className="font-mono text-xl font-semibold text-[#a83529]">
                        1s
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#526058]">
                        {isVi ? "Đếm giây" : "Live Timer"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[rgba(26,34,29,0.1)] bg-[#f6f2ea]/75 px-3 py-3.5">
                      <p className="font-mono text-xl font-semibold text-[#b07a2c]">
                        Top 50
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#526058]">
                        {isVi ? "Xếp hạng" : "Leaderboard"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    id="quiz-start-btn"
                    disabled={!hydrated || !playerName}
                    onClick={beginQuizRun}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1d4d3d] px-6 py-4 text-base font-semibold text-[#fbf9f4] shadow-md transition-all hover:bg-[#14392c] active:scale-[0.99] disabled:opacity-50"
                  >
                    <Play className="h-4.5 w-4.5 fill-current" />
                    <span>
                      {isVi ? "Bắt đầu thi đấu ngay" : "Start Quiz Challenge"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Right: Live Top 50 Leaderboard */}
            <LeaderboardTable
              entries={leaderboard}
              lang={lang}
              isLoading={isLoadingBoard}
              errorMessage={boardError}
              highlightedId={highlightedEntryId}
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
            {/* Top HUD: Progress, Live Score & Timer */}
            <div className="museum-card rounded-[24px] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    id="quiz-question-counter"
                    className="rounded-full bg-[#1d4d3d] px-3 py-1 font-mono text-xs font-semibold text-[#fbf9f4]"
                  >
                    {isVi
                      ? `Câu ${currentIdx + 1} / ${totalQuestions}`
                      : `Q ${currentIdx + 1} / ${totalQuestions}`}
                  </span>
                  <span className="text-xs font-semibold text-[#b07a2c]">
                    {isVi ? currentQuestion.topic_vi : currentQuestion.topic_en}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    id="quiz-live-score"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e3eee9] px-3 py-1 font-mono text-xs font-semibold text-[#1d4d3d]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {score} {isVi ? "đúng" : "correct"}
                    </span>
                  </span>

                  <span
                    id="quiz-live-timer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(26,34,29,0.14)] bg-[#f6f2ea] px-3 py-1 font-mono text-xs font-semibold text-[#1a221d]"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#a83529]" />
                    <span>
                      {formatClock(elapsedSeconds)} ({elapsedSeconds}s)
                    </span>
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#e6dfd1]"
              >
                <div
                  style={{ width: `${progressPercent}%` }}
                  className="h-full rounded-full bg-[#1d4d3d] transition-all duration-300"
                />
              </div>
            </div>

            {/* Question Card */}
            <article className="museum-card rounded-[28px] p-5 sm:p-8">
              <div className="flex items-start gap-3">
                <HelpCircle className="mt-1 h-5 w-5 shrink-0 text-[#1d4d3d]" />
                <h2
                  id="quiz-question-text"
                  className="font-serif text-xl font-semibold leading-snug text-[#1a221d] sm:text-2xl"
                >
                  {isVi
                    ? `Câu ${currentQuestion.id}: ${currentQuestion.question_vi}`
                    : `Q${currentQuestion.id}: ${currentQuestion.question_en}`}
                </h2>
              </div>

              {/* 4 Answer Choices */}
              <div className="mt-6 grid grid-cols-1 gap-3">
                {(isVi
                  ? currentQuestion.options_vi
                  : currentQuestion.options_en
                ).map((optionText, idx) => {
                  const isCorrectOpt = idx === currentQuestion.correctIndex;
                  const isSelectedOpt = idx === selectedOption;

                  let buttonStyle =
                    "border-[rgba(26,34,29,0.15)] bg-[#fbf9f4] text-[#1a221d] hover:border-[#1d4d3d] hover:bg-[#e3eee9]/45 cursor-pointer";
                  let badgeStyle =
                    "bg-[#ebe4d7] text-[#445049] group-hover:bg-[#1d4d3d] group-hover:text-[#fbf9f4]";

                  if (isAnswered) {
                    if (isCorrectOpt) {
                      buttonStyle =
                        "border-[#15803d] bg-[#e6f5ec] text-[#14532d] shadow-xs cursor-default";
                      badgeStyle = "bg-[#15803d] text-white";
                    } else if (isSelectedOpt && !isCorrectOpt) {
                      buttonStyle =
                        "border-[#b91c1c] bg-[#fdeaea] text-[#7f1d1d] shadow-xs cursor-default";
                      badgeStyle = "bg-[#b91c1c] text-white";
                    } else {
                      buttonStyle =
                        "border-[rgba(26,34,29,0.09)] bg-[#f6f2ea]/55 text-[#6c7770] opacity-60 cursor-default";
                      badgeStyle = "bg-[#e5dfd2] text-[#7c857f]";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      id={`quiz-option-${idx}`}
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`group flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all sm:px-5 sm:py-4 ${buttonStyle}`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition-colors ${badgeStyle}`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span className="text-sm font-medium leading-snug sm:text-base">
                          {optionText}
                        </span>
                      </div>

                      {isAnswered && isCorrectOpt && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#15803d]" />
                      )}
                      {isAnswered && isSelectedOpt && !isCorrectOpt && (
                        <XCircle className="h-5 w-5 shrink-0 text-[#b91c1c]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Quick Explanation Box & Next Button (shown immediately after selecting an answer) */}
              {isAnswered && (
                <div className="animate-modal-reveal mt-6 space-y-4">
                  <div
                    id="quiz-explanation-box"
                    className={`rounded-2xl border p-4 sm:p-5 ${
                      selectedOption === currentQuestion.correctIndex
                        ? "border-[#15803d]/30 bg-[#eef8f1]"
                        : "border-[#b07a2c]/35 bg-[#faf4e8]"
                    }`}
                  >
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#1d4d3d]">
                      <Lightbulb className="h-4 w-4 text-[#b07a2c]" />
                      <span>
                        {isVi ? "Giải thích nhanh" : "Quick Explanation"}
                      </span>
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#2d3832] sm:text-[15px]">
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
                      className="inline-flex items-center gap-2 rounded-full bg-[#1d4d3d] px-6 py-3 text-sm font-semibold text-[#fbf9f4] shadow-sm transition-colors hover:bg-[#14392c] sm:text-base"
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
            </article>
          </section>
        )}

        {/* PHASE 3: COMPLETION SUMMARY + AUTO-SUBMITTED TOP 50 LEADERBOARD */}
        {phase === "finished" && (
          <div id="quiz-result-screen" className="mt-7 space-y-7">
            <section className="museum-card overflow-hidden rounded-[28px]">
              <div className="bg-[#1d4d3d] px-6 py-7 text-[#fbf9f4] sm:px-9">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.15em] text-[#e6c785]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {isVi ? "Hoàn thành thử thách" : "Challenge Completed"}
                      </span>
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                      {rankMessage}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#d6e4de]">
                      {isVi ? "Thí sinh:" : "Participant:"}{" "}
                      <strong className="font-semibold text-white">
                        {playerName || inlineName}
                      </strong>
                    </p>
                  </div>

                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/12 text-[#e6c785]">
                    <Trophy className="h-8 w-8" />
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                {/* Score & Time Metrics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[rgba(26,34,29,0.1)] bg-[#f3ede2] px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6c7770]">
                      {isVi ? "Tổng số câu đúng" : "Total Score"}
                    </p>
                    <p
                      id="quiz-final-score"
                      className="mt-1 font-mono text-3xl font-bold text-[#1d4d3d]"
                    >
                      {score} / {totalQuestions}
                    </p>
                    <p className="mt-0.5 text-xs text-[#526058]">
                      {isVi
                        ? `Độ chính xác ${accuracyPercent}%`
                        : `${accuracyPercent}% accuracy`}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[rgba(26,34,29,0.1)] bg-[#f3ede2] px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6c7770]">
                      {isVi ? "Tổng thời gian làm bài" : "Total Time"}
                    </p>
                    <p
                      id="quiz-final-time"
                      className="mt-1 font-mono text-3xl font-bold text-[#a83529]"
                    >
                      {elapsedSeconds}s
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#526058]">
                      {formatClock(elapsedSeconds)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[rgba(26,34,29,0.1)] bg-[#f3ede2] px-5 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6c7770]">
                      {isVi ? "Trạng thái Bảng xếp hạng" : "Leaderboard Sync"}
                    </p>
                    <div
                      id="quiz-submit-status"
                      className="mt-2 flex items-center gap-2 text-sm font-semibold"
                    >
                      {submitStatus === "submitting" && (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-[#1d4d3d]" />
                          <span className="text-[#445049]">
                            {isVi ? "Đang gửi điểm…" : "Saving score…"}
                          </span>
                        </>
                      )}
                      {submitStatus === "saved" && (
                        <>
                          <CloudCheck className="h-5 w-5 text-[#15803d]" />
                          <span className="text-[#15803d]">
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
                          <span className="inline-flex items-center gap-1.5 text-[#a83529]">
                            <CloudOff className="h-4 w-4 shrink-0" />
                            <span>
                              {isVi ? "Chưa gửi được điểm" : "Sync failed"}
                            </span>
                          </span>
                          {submitErrorMsg && (
                            <p className="text-[11px] font-normal text-[#6c7770]">
                              {submitErrorMsg}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={handleRetrySubmit}
                            className="inline-flex items-center gap-1 rounded-full bg-[#a83529] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#8d2b21]"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>{isVi ? "Thử gửi lại" : "Retry"}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Row */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    id="quiz-play-again-btn"
                    onClick={beginQuizRun}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1d4d3d] px-5 py-2.5 text-sm font-semibold text-[#fbf9f4] transition-colors hover:bg-[#14392c]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{isVi ? "Thi lại" : "Play Again"}</span>
                  </button>

                  <button
                    type="button"
                    id="quiz-toggle-review-btn"
                    onClick={() => setShowReview((v) => !v)}
                    className="inline-flex items-center gap-2 rounded-full border border-[rgba(26,34,29,0.16)] bg-[#f6f2ea] px-5 py-2.5 text-sm font-semibold text-[#1a221d] transition-colors hover:bg-[#ebe4d7]"
                  >
                    <Lightbulb className="h-4 w-4 text-[#b07a2c]" />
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
                    className="inline-flex items-center gap-2 rounded-full border border-[rgba(26,34,29,0.16)] bg-[#fbf9f4] px-5 py-2.5 text-sm font-semibold text-[#445049] transition-colors hover:border-[#1d4d3d]/45 hover:text-[#1a221d]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{isVi ? "Khám phá sa bàn 3D" : "Explore 3D Diorama"}</span>
                  </Link>
                </div>

                {/* Collapsible 15-Question Review */}
                {showReview && (
                  <div className="mt-6 space-y-3 border-t border-[rgba(26,34,29,0.1)] pt-6">
                    {QUIZ_QUESTIONS.map((q, idx) => {
                      const picked = answers[idx];
                      const correct = picked === q.correctIndex;
                      const opts = isVi ? q.options_vi : q.options_en;
                      return (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-[rgba(26,34,29,0.1)] bg-[#f6f2ea]/75 p-4 text-sm"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-semibold text-[#1a221d]">
                              {isVi ? `Câu ${q.id}: ${q.question_vi}` : `Q${q.id}: ${q.question_en}`}
                            </p>
                            {correct ? (
                              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#15803d]" />
                            ) : (
                              <XCircle className="h-4.5 w-4.5 shrink-0 text-[#b91c1c]" />
                            )}
                          </div>
                          <p className="mt-1.5 text-xs text-[#15803d]">
                            <strong>{isVi ? "Đáp án đúng:" : "Correct:"}</strong>{" "}
                            {OPTION_LETTERS[q.correctIndex]}. {opts[q.correctIndex]}
                          </p>
                          {!correct && picked !== undefined && (
                            <p className="mt-0.5 text-xs text-[#b91c1c]">
                              <strong>{isVi ? "Bạn đã chọn:" : "Your answer:"}</strong>{" "}
                              {OPTION_LETTERS[picked]}. {opts[picked]}
                            </p>
                          )}
                          <p className="mt-1.5 text-xs text-[#526058]">
                            {isVi ? q.explanation_vi : q.explanation_en}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Full Top 50 Leaderboard refreshed from GET /api/leaderboard */}
            <LeaderboardTable
              entries={leaderboard}
              lang={lang}
              isLoading={isLoadingBoard}
              errorMessage={boardError}
              highlightedId={highlightedEntryId}
              onRefresh={() => void fetchLeaderboard()}
            />
          </div>
        )}
      </main>
    </div>
  );
}
