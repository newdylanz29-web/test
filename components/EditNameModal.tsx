"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { getUiCopy } from "@/data/i18n";
import type { Language } from "@/data/landmarks";

interface EditNameDialogProps {
  initialName: string;
  lang: Language;
  onSave: (name: string) => void;
  onClose: () => void;
}

function EditNameDialog({
  initialName,
  lang,
  onSave,
  onClose,
}: EditNameDialogProps) {
  const [value, setValue] = useState(initialName);
  const t = getUiCopy(lang);
  const canSave = value.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    onSave(value.trim());
    onClose();
  };

  return (
    <div
      id="edit-name-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-name-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="animate-modal-reveal w-full max-w-md rounded-3xl border border-white/15 bg-[#122119]/95 p-6 text-[#F5F3EE] shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="edit-name-modal-title"
              className="font-serif text-xl font-semibold text-[#F5F3EE]"
            >
              {t.editNameTitle}
            </h2>
            <p className="mt-1 text-sm text-[#F5F3EE]/70">
              {t.editNameDescription}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#F5F3EE]/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            id="edit-name-input"
            type="text"
            autoFocus
            maxLength={48}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={t.enterNamePlaceholder}
            className="min-h-[48px] w-full rounded-2xl border border-white/20 bg-white/[0.08] px-4 py-3 text-base text-[#F5F3EE] placeholder:text-[#F5F3EE]/45 focus:border-[#EAB308] focus:outline-none focus:ring-2 focus:ring-[#EAB308]/25"
          />
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] rounded-full px-5 text-sm font-medium text-[#F5F3EE]/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              id="edit-name-save-btn"
              disabled={!canSave}
              className={`min-h-[48px] rounded-full px-6 text-sm font-semibold transition-colors ${
                canSave
                  ? "bg-[#EAB308] text-[#111815] hover:bg-[#facc15]"
                  : "cursor-not-allowed bg-white/10 text-[#F5F3EE]/40"
              }`}
            >
              {t.saveNameBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EditNameModal() {
  const { isEditNameOpen, playerName, lang, setPlayerName, closeEditName } =
    useAppContext();

  if (!isEditNameOpen) return null;

  return (
    <EditNameDialog
      key={playerName}
      initialName={playerName}
      lang={lang}
      onSave={setPlayerName}
      onClose={closeEditName}
    />
  );
}
