"use client";

import { useEffect, useRef } from "react";
import { MarqueeFrame } from "@/components/show/marquee-frame";

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel,
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md"
        onClick={(event) => event.stopPropagation()}
      >
        <MarqueeFrame>
          <div className="px-6 py-7 text-center">
            <h2 id="confirm-title" className="font-serif text-3xl uppercase leading-tight">
              {title}
            </h2>
            <p className="mt-3 text-muted">{body}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                ref={cancelRef}
                type="button"
                onClick={onCancel}
                className="min-h-12 rounded-full border border-line px-5 font-semibold"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onConfirm}
                className="min-h-12 rounded-full bg-deep px-5 font-bold text-[#1c1404] disabled:opacity-50"
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </MarqueeFrame>
      </div>
    </div>
  );
}
