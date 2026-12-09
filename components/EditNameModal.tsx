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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18221e]/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-reveal w-full max-w-md rounded-3xl border border-[rgba(26,34,29,0.16)] bg-[#fbf9f4] p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="edit-name-modal-title"
              className="font-serif text-xl font-semibold text-[#1a221d]"
            >
              {t.editNameTitle}
            </h2>
            <p className="mt-1 text-sm text-[#526058]">{t.editNameDescription}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="rounded-full p-1.5 text-[#6c7770] transition-colors hover:bg-[#ebe4d7] hover:text-[#1a221d]"
          >
            <X className="h-4 w-4" />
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
            className="w-full rounded-2xl border border-[rgba(26,34,29,0.2)] bg-white px-4 py-3 text-base text-[#1a221d] placeholder:text-[#8a948e] focus:border-[#1d4d3d] focus:outline-none focus:ring-2 focus:ring-[#1d4d3d]/20"
          />
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm font-medium text-[#445049] transition-colors hover:bg-[#ebe4d7]"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              id="edit-name-save-btn"
              disabled={!canSave}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                canSave
                  ? "bg-[#1d4d3d] text-[#fbf9f4] hover:bg-[#14392c]"
                  : "cursor-not-allowed bg-[#dcd5c7] text-[#7a837d]"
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
