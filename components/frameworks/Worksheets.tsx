"use client";

import { createContext, useContext, useId, useRef, useState, type ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ds/Button";
import { TextAreaField } from "@/components/ds/Field";

export type Worksheet = { name: string; operation: string; fields: string[] };

const OpenWorksheet = createContext<(name: string, trigger: HTMLButtonElement) => void>(() => {});

/**
 * The nine Connected Growth Framework worksheets (Board 10.20.11) in one
 * dialog. Notes live in memory only: nothing is stored or sent, and leaving
 * the page clears them. Export writes a text file on the visitor's device.
 */
export function WorksheetProvider({ tools, children }: { tools: Worksheet[]; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const id = useId();
  const [active, setActive] = useState(0);
  const [notes, setNotes] = useState<string[][]>(() => tools.map((t) => t.fields.map(() => "")));
  const [message, setMessage] = useState("");
  const tool = tools[active];
  const number = String(active + 1).padStart(2, "0");

  function open(name: string, from: HTMLButtonElement) {
    trigger.current = from;
    setActive(Math.max(0, tools.findIndex((t) => t.name === name)));
    setMessage("");
    dialog.current?.showModal();
  }

  function write(field: number, value: string) {
    setNotes((all) => all.map((n, i) => (i === active ? n.map((v, j) => (j === field ? value : v)) : n)));
  }

  function exportNotes() {
    if (!notes[active].some((v) => v.trim())) {
      setMessage("Enter at least one note before exporting.");
      return;
    }
    const body = tool.fields.map((f, i) => `${f}\n${notes[active][i]}`).join("\n\n");
    const text = `DAMOLASAVVY / CONNECTED GROWTH FRAMEWORK\n${tool.name} — working worksheet\n\n${body}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `CGF-${number}-notes.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Export requested.");
  }

  return (
    <OpenWorksheet.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className="ds-dialog"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-about`}
        onClose={() => trigger.current?.focus()}
        onClick={(e) => {
          // Click on the backdrop (the dialog element itself) closes it.
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <form
          className="ds-stack"
          onSubmit={(e) => {
            e.preventDefault();
            exportNotes();
          }}
        >
          <p className="ds-meta">
            CGF-T{number} / {tool.operation}
          </p>
          <h2 id={`${id}-title`} className="!text-[28px]">
            {tool.name}
          </h2>
          <p id={`${id}-about`} className="ds-note">
            Working worksheet. Notes stay on this page and are cleared when you leave it; export a text file to retain
            them. No information is transmitted.
          </p>
          {tool.fields.map((f, i) => (
            <TextAreaField
              key={`${active}-${f}`}
              id={`${id}-field-${i}`}
              label={`${String(i + 1).padStart(2, "0")}. ${f}`}
              placeholder="Record evidence, assumptions or next steps…"
              rows={3}
              value={notes[active][i]}
              onChange={(e) => write(i, e.target.value)}
            />
          ))}
          <p role="status" className="ds-note min-h-[1.6em]">
            {message}
          </p>
          <div className="ds-row">
            <Button type="submit">Export notes</Button>
            <Button
              variant="outline"
              onClick={() => {
                setNotes((all) => all.map((n, i) => (i === active ? n.map(() => "") : n)));
                setMessage("Notes cleared.");
              }}
            >
              Clear notes
            </Button>
            <Button variant="ghost" onClick={() => dialog.current?.close()}>
              Close
            </Button>
          </div>
        </form>
      </dialog>
    </OpenWorksheet.Provider>
  );
}

/** Opens one worksheet by tool name. Focus returns here when it closes. */
export function WorksheetButton({
  tool,
  children,
  variant = "outline",
}: {
  tool: string;
  children: ReactNode;
  variant?: ButtonVariant;
}) {
  const open = useContext(OpenWorksheet);
  return (
    <Button variant={variant} aria-haspopup="dialog" onClick={(e) => open(tool, e.currentTarget as HTMLButtonElement)}>
      {children}
    </Button>
  );
}
