"use client";

/**
 * Savvy Advisory enquiry (Board 10.20.16): context, challenge, review, send.
 *
 * "Sent" appears only after the server confirms that the email provider
 * accepted the message. Anything else keeps every answer and says so. The
 * draft lives in this module's memory, so reading the Privacy notice and
 * coming back does not lose it; it is never stored in the browser.
 */
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ds/Button";
import { Checkbox, SelectField, TextAreaField, TextField } from "@/components/ds/Field";
import { Alert, Meta, Note } from "@/components/ds/Text";
import {
  CONSENT_ERROR,
  EMPTY_ENQUIRY,
  ENQUIRY_FIELDS,
  enquiryText,
  fieldError,
  type Enquiry,
  type EnquiryField,
  type FieldName,
} from "@/lib/enquiry";

const STEPS = ["Context", "Challenge", "Review"] as const;
const TITLES = ["Business context.", "Strategic challenge.", "Review your enquiry."] as const;
const REVIEW = 2;
const SENT = 3;

let draft: Enquiry | null = null;

type Errors = Partial<Record<FieldName | "consent", string>>;

export function EnquiryForm({ email, privacyHref }: { email: string; privacyHref?: string }) {
  const id = useId();
  const [answers, setAnswers] = useState<Enquiry>(EMPTY_ENQUIRY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [consent, setConsent] = useState(false);
  const [extra, setExtra] = useState("");
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const enquiryId = useRef("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const focusField = useRef<string | null>(null);

  useEffect(() => {
    if (draft) setAnswers(draft);
  }, []);

  // Announce each step, and take people straight to a field that needs fixing.
  useEffect(() => {
    if (focusField.current) {
      document.getElementById(`${id}-${focusField.current}`)?.focus();
      focusField.current = null;
      moved.current = false;
    } else if (moved.current) {
      moved.current = false;
      heading.current?.focus();
    }
  }, [step, errors, id]);

  const dirty = step !== SENT && ENQUIRY_FIELDS.some((f) => answers[f.name] !== EMPTY_ENQUIRY[f.name]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(name: FieldName, value: string) {
    draft = { ...answers, [name]: value };
    setAnswers(draft);
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  }

  function go(to: number) {
    moved.current = true;
    setFailure("");
    setErrors({});
    // A new id for each reviewed version: retries are safe, edits are sent.
    if (to === REVIEW) enquiryId.current = crypto.randomUUID();
    setStep(to);
  }

  function show(found: Errors) {
    const first = ENQUIRY_FIELDS.find((f) => found[f.name]);
    focusField.current = first?.name ?? "consent";
    if (first) setStep(first.step);
    setErrors(found);
  }

  function next(e: FormEvent) {
    e.preventDefault();
    const found: Errors = {};
    for (const f of ENQUIRY_FIELDS) {
      if (f.step !== step) continue;
      const message = fieldError(f, answers[f.name]);
      if (message) found[f.name] = message;
    }
    if (Object.keys(found).length) show(found);
    else go(step + 1);
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    if (!consent) return show({ consent: CONSENT_ERROR });
    setSending(true);
    setFailure("");
    try {
      const res = await fetch("/api/enquiry/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: enquiryId.current, consent, extra, answers }),
        signal: AbortSignal.timeout(25_000),
      });
      const result = (await res.json()) as { sent?: boolean; error?: string; fields?: Errors };
      if (res.ok && result.sent === true) {
        draft = null;
        moved.current = true;
        setStep(SENT);
      } else if (result.fields && Object.keys(result.fields).length) {
        show(result.fields);
      } else {
        setFailure(result.error || "Your enquiry was not sent.");
      }
    } catch {
      setFailure("We could not confirm that your enquiry was sent. You can try again: the same enquiry is never delivered twice.");
    } finally {
      setSending(false);
    }
  }

  function exportBrief() {
    const text = `DAMOLASAVVY: SAVVY ADVISORY ENQUIRY\nYour own copy\n\n${enquiryText(answers)}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "savvy-advisory-brief.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function field(f: EnquiryField) {
    const common = {
      id: `${id}-${f.name}`,
      label: f.label,
      hint: f.hint,
      optional: !f.required,
      error: errors[f.name],
      value: answers[f.name],
    };
    if (f.options) {
      return (
        <SelectField
          key={f.name}
          {...common}
          options={f.options.map((o) => ({ value: o, label: o }))}
          onChange={(e) => change(f.name, e.target.value)}
        />
      );
    }
    const input = {
      ...common,
      name: f.name,
      maxLength: f.max,
      "aria-required": f.required ? true : undefined,
      autoComplete: f.autoComplete ?? "off",
      onChange: (e: { target: { value: string } }) => change(f.name, e.target.value),
    };
    if (f.long) return <TextAreaField key={f.name} {...input} />;
    const type = f.name === "email" ? "email" : "text";
    const inputMode = f.name === "email" ? "email" : f.name === "website" ? "url" : undefined;
    return <TextField key={f.name} {...input} type={type} inputMode={inputMode} />;
  }

  const title = (text: string) => (
    <h3 ref={heading} tabIndex={-1} className="!text-[28px] outline-none">
      {text}
    </h3>
  );

  if (step === SENT) {
    return (
      <Box>
        <Meta>Enquiry sent</Meta>
        {title("Thank you. Your enquiry has been sent.")}
        <p>Damola will reply to {answers.email.trim()}. No appointment has been booked and no payment requested.</p>
        <p>
          <strong>Consultation preparation:</strong> gather examples of customer enquiries, relevant pages and prior
          attempts; define what you hope to learn.
        </p>
        <div className="ds-row">
          <Button variant="outline" onClick={exportBrief}>
            Export a copy
          </Button>
        </div>
      </Box>
    );
  }

  return (
    <Box>
      <ol className="ds-steps" aria-label="Enquiry steps">
        {STEPS.map((name, i) => (
          <li key={name} aria-current={i === step ? "step" : undefined} data-done={i < step || undefined}>
            0{i + 1} {name}
          </li>
        ))}
      </ol>
      {step < REVIEW ? (
        <form noValidate onSubmit={next} className="ds-stack">
          {title(TITLES[step])}
          {ENQUIRY_FIELDS.filter((f) => f.step === step).map(field)}
          <div className="ds-between mt-2">
            {step > 0 ? (
              <Button variant="outline" onClick={() => go(step - 1)}>
                Back
              </Button>
            ) : null}
            <Button type="submit">{step === 0 ? "Continue" : "Review enquiry"}</Button>
          </div>
        </form>
      ) : (
        <form noValidate onSubmit={send} className="ds-stack">
          {title(TITLES[REVIEW])}
          <dl className="ds-review">
            {ENQUIRY_FIELDS.map((f) => (
              <div key={f.name}>
                <dt>{f.label}</dt>
                <dd>{answers[f.name].trim() || "Not provided"}</dd>
              </div>
            ))}
          </dl>
          <div className="ds-row">
            <Button variant="outline" disabled={sending} onClick={() => go(0)}>
              Edit context
            </Button>
            <Button variant="outline" disabled={sending} onClick={() => go(1)}>
              Edit challenge
            </Button>
          </div>
          <div>
            <Checkbox
              id={`${id}-consent`}
              checked={consent}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? `${id}-consent-error` : undefined}
              onChange={(e) => {
                setConsent(e.target.checked);
                setErrors({});
              }}
              label="I agree that DamolaSavvy may use these details to review and reply to my enquiry."
            />
            {errors.consent ? (
              <p className="ds-error" id={`${id}-consent-error`}>
                {errors.consent}
              </p>
            ) : null}
            {privacyHref ? (
              <Note className="mt-2">
                The <Link href={privacyHref}>Privacy notice</Link> explains how your details are handled.
              </Note>
            ) : null}
          </div>
          <div className="hidden" aria-hidden="true">
            <label htmlFor={`${id}-extra`}>Leave this empty</label>
            <input id={`${id}-extra`} tabIndex={-1} autoComplete="off" value={extra} onChange={(e) => setExtra(e.target.value)} />
          </div>
          <div role="alert">
            {failure ? (
              <Alert title={failure}>
                Your answers are still here. You can also export a copy and email it to{" "}
                <a href={`mailto:${email}`}>{email}</a>.
              </Alert>
            ) : null}
          </div>
          <div className="ds-between mt-2">
            <Button variant="ghost" onClick={exportBrief}>
              Export a copy
            </Button>
            <Button type="submit" aria-disabled={sending || undefined}>
              {sending ? "Sending…" : "Send enquiry"}
            </Button>
          </div>
          <p role="status" className="sr-only">
            {sending ? "Sending your enquiry" : ""}
          </p>
        </form>
      )}
    </Box>
  );
}

function Box({ children }: { children: ReactNode }) {
  return (
    <div className="ds-panel ds-stack md:!p-8">
      <noscript>
        <p className="ds-alert">This form needs JavaScript. Please use the email address on the Contact page instead.</p>
      </noscript>
      {children}
    </div>
  );
}
