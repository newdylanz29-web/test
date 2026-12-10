"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

/**
 * Client-side anti-selection and DevTools deterrence layer:
 * - Blocks text highlighting, copying, dragging, and right-click context menu
 *   (while preserving typing inside <input>/<textarea> fields such as name inputs).
 * - Blocks common DevTools / View Source keyboard shortcuts (F12, Ctrl/Cmd+Shift+I/J/C/K, Ctrl/Cmd+U/S).
 * - Detects docked DevTools on desktop pointer devices and masks the viewport
 *   until DevTools is closed (skips mobile touch viewports so soft keyboards never trigger false locks).
 */
export function SiteProtection() {
  const [devtoolsOpen, setDevtoolsOpen] = useState(false);

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleSelectStart = (e: Event) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };

    const handleDragStart = (e: DragEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const editable = isEditableTarget(e.target);

      // Block F12
      if (e.key === "F12") {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      // Block DevTools shortcuts: Ctrl/Cmd + Shift + I / J / C / K
      if (
        ctrlOrMeta &&
        e.shiftKey &&
        (key === "i" || key === "j" || key === "c" || key === "k")
      ) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      // Block macOS Cmd + Option + I / J / C / U
      if (
        e.metaKey &&
        e.altKey &&
        (key === "i" || key === "j" || key === "c" || key === "u")
      ) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      // Block View Source (Ctrl/Cmd + U) & Save Page (Ctrl/Cmd + S)
      if (ctrlOrMeta && !e.shiftKey && (key === "u" || key === "s")) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      // Block Select All / Copy / Cut outside editable name inputs
      if (
        !editable &&
        ctrlOrMeta &&
        !e.shiftKey &&
        (key === "a" || key === "c" || key === "x")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const checkDevtoolsDocked = () => {
      // Only run viewport-gap heuristic on desktop mouse/trackpad screens
      // so mobile address bars & on-screen keyboards never cause false positives
      const isDesktopPointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: fine)").matches;
      if (!isDesktopPointer || window.innerWidth < 768) {
        setDevtoolsOpen(false);
        return;
      }

      const viewportScale = window.visualViewport?.scale ?? 1;
      if (viewportScale > 1.05) {
        setDevtoolsOpen(false);
        return;
      }

      const widthDiff = Math.abs(window.outerWidth - window.innerWidth);
      const heightDiff = Math.abs(window.outerHeight - window.innerHeight);
      const threshold = 180;
      const detected = widthDiff > threshold || heightDiff > threshold;

      setDevtoolsOpen(detected);
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("selectstart", handleSelectStart);
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("copy", handleCopyOrCut);
    document.addEventListener("cut", handleCopyOrCut);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", checkDevtoolsDocked);

    const intervalId = window.setInterval(checkDevtoolsDocked, 900);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("selectstart", handleSelectStart);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("copy", handleCopyOrCut);
      document.removeEventListener("cut", handleCopyOrCut);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", checkDevtoolsDocked);
      window.clearInterval(intervalId);
    };
  }, []);

  if (!devtoolsOpen) {
    return null;
  }

  return (
    <div
      id="devtools-protection-overlay"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="devtools-protection-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0B1611]/98 p-6 text-center text-[#F5F3EE] backdrop-blur-2xl"
    >
      <div className="glass-panel max-w-md rounded-3xl p-7 shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-[#EAB308]/16 text-[#EAB308]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2
          id="devtools-protection-title"
          className="mt-4 font-serif text-xl font-semibold text-[#F5F3EE]"
        >
          Công cụ nhà phát triển đang được bảo vệ
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#F5F3EE]/78">
          Vui lòng đóng cửa sổ DevTools (F12 / Inspect) để tiếp tục trải nghiệm
          gian hàng STEM Trường THCS &amp; THPT Yên Minh.
        </p>
      </div>
    </div>
  );
}
