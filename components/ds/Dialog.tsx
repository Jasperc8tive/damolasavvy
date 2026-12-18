"use client";

import { useId, useRef, type ReactNode } from "react";
import { Button, type ButtonVariant } from "./Button";

/**
 * Modal dialog on the native <dialog> element: focus moves inside on open,
 * Escape closes, and focus returns to the trigger on close (explicitly, so
 * every browser behaves the same).
 */
export function Dialog({
  triggerLabel,
  triggerVariant = "outline",
  title,
  children,
  closeLabel = "Close",
}: {
  triggerLabel: string;
  triggerVariant?: ButtonVariant;
  title: string;
  children: ReactNode;
  closeLabel?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  return (
    <>
      <Button ref={trigger} variant={triggerVariant} onClick={() => ref.current?.showModal()} aria-haspopup="dialog">
        {triggerLabel}
      </Button>
      <dialog
        ref={ref}
        className="ds-dialog"
        aria-labelledby={titleId}
        onClose={() => trigger.current?.focus()}
        onClick={(e) => {
          // Click on the backdrop (the dialog element itself) closes it.
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <div className="ds-stack">
          <h2 id={titleId} className="!text-[28px]">
            {title}
          </h2>
          {children}
          <div className="ds-row">
            <Button onClick={() => ref.current?.close()}>{closeLabel}</Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
