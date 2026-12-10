"use client";

import React, { useState } from "react";
import { KeyRound, Loader2, ShieldCheck, X } from "lucide-react";

export const ADMIN_SESSION_STORAGE_KEY = "stem_tv_btc_admin_key";

export function readStoredAdminKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return (window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY) ?? "").trim();
  } catch {
    return "";
  }
}

export function saveStoredAdminKey(key: string): void {
  try {
    window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, key.trim());
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function clearStoredAdminKey(): void {
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (verifiedKey: string) => void;
}

/**
 * Verifies Admin password against `GET /api/leaderboard?verify_admin=1`
 * using `X-Admin-Key`, stores it in tab-only sessionStorage, and grants access to TV mode.
 */
export function AdminLoginModal({
  isOpen,
  onClose,
  onSuccess,
}: AdminLoginModalProps) {
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = password.trim();
    if (!candidate) {
      setErrorMsg("Vui lòng nhập mật khẩu Admin.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/leaderboard?verify_admin=1", {
        method: "GET",
        cache: "no-store",
        headers: { "X-Admin-Key": candidate },
      });

      if (!res.ok) {
        setErrorMsg("Sai mật khẩu Admin. Vui lòng thử lại.");
        return;
      }

      saveStoredAdminKey(candidate);
      setPassword("");
      onSuccess(candidate);
    } catch {
      setErrorMsg("Không thể kết nối máy chủ xác thực (/api/leaderboard).");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="admin-login-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-reveal w-full max-w-sm rounded-3xl border border-white/16 bg-[#102119]/96 p-6 text-[#F5F3EE] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAB308]/20 text-[#FACC15]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="admin-login-modal-title"
                className="text-lg font-bold text-[#F5F3EE]"
              >
                Đăng nhập Admin
              </h2>
              <p className="text-xs text-[#F5F3EE]/68">
                Nhập mật khẩu BTC để mở Màn hình TV &amp; điều khiển Bảng vàng
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#F5F3EE]/65 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-password-input"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5F3EE]/68"
            >
              Mật khẩu quản trị
            </label>
            <input
              id="admin-password-input"
              type="password"
              autoFocus
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Nhập mật khẩu Admin…"
              className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-white/[0.08] px-4 py-3 text-base text-[#F5F3EE] placeholder:text-[#F5F3EE]/45 focus:border-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#EAB308]/25"
            />
            {errorMsg && (
              <p className="mt-2 text-xs font-semibold text-[#FCA5A5]">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-full px-4 text-xs font-semibold text-[#F5F3EE]/75 hover:bg-white/10 hover:text-white"
            >
              Hủy
            </button>
            <button
              type="submit"
              id="admin-login-submit-btn"
              disabled={isSubmitting}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#EAB308] px-5 text-xs font-extrabold text-[#111815] shadow-sm transition-colors hover:bg-[#facc15] disabled:opacity-55"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              <span>Vào Màn hình TV</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
