"use client";

/**
 * "Project details" on a project page (decision D28): the facts and the whole
 * story in one place, reachable from anywhere in a long run of pictures. All of
 * it is also on the page, so nothing depends on this. The text is added to the
 * page only while the dialog is open.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

export function CaseDetails({ title, children }: { title: string; children: ReactNode }) {
  const pane = useRef<HTMLDialogElement>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (open) pane.current?.showModal();
  }, [open]);

  if (!ready) return null;
  return (
    <>
      <button type="button" className="ds-menu-button ds-case-more" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Project details
        <i aria-hidden="true" />
      </button>
      <dialog ref={pane} className="ds-house ds-case-pane ds-dark ds-case-ground" aria-label={`${title}: project details`} onClose={() => setOpen(false)}>
        {open ? (
          <>
            <div className="ds-case-bar">
              <div className="ds-wrap">
                <span aria-hidden="true">{title}</span>
                <button type="button" className="ds-menu-button ds-case-more" onClick={() => pane.current?.close()}>
                  Close
                  <i aria-hidden="true" data-close="" />
                </button>
              </div>
            </div>
            <div className="ds-wrap ds-case-pane-text">{children}</div>
          </>
        ) : null}
      </dialog>
    </>
  );
}
