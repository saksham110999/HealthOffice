"use client";

import { useRef } from "react";
import { X } from "lucide-react";

// A bottom sheet: a big thumb-zone button that slides up a panel. Built on the browser's own
// <dialog>, which already handles focus, Escape-to-close and the dimmed backdrop.
export function Sheet({ trigger, title, children, closeOnSubmit = true }: {
  trigger: React.ReactNode;
  title: string;
  children: React.ReactNode;
  closeOnSubmit?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-bg via-bg to-transparent px-6 pb-6 pt-8">
        <div className="mx-auto max-w-md">
          <button type="button" className="btn" onClick={() => ref.current?.showModal()}>{trigger}</button>
        </div>
      </div>
      <dialog
        ref={ref}
        onClick={(e) => e.target === ref.current && ref.current.close()}
        onSubmit={() => closeOnSubmit && ref.current?.close()}
        className="rise mx-auto mb-0 mt-auto max-h-[90dvh] w-full max-w-md rounded-t-3xl bg-surface p-6 pb-8 text-ink"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-title font-semibold">{title}</h2>
          <button type="button" aria-label="Close" className="icon-btn -mr-3" onClick={() => ref.current?.close()}>
            <X size={20} />
          </button>
        </div>
        {children}
      </dialog>
    </>
  );
}
