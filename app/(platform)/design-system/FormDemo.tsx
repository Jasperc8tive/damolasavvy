"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ds/Button";
import { Checkbox, RadioGroup, SelectField, TextAreaField, TextField } from "@/components/ds/Field";
import { Alert } from "@/components/ds/Text";
import { Status } from "@/components/ds/Feedback";
import { ALIGNMENT_RESPONSES, type AlignmentResponse } from "@/lib/ds/taxonomy";

/**
 * Local validation demo. Nothing is transmitted: the message says so, per the
 * "no simulated success" rule.
 */
export function FormDemo() {
  const [errors, setErrors] = useState<{ email?: string; consent?: string }>({});
  const [result, setResult] = useState("");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = form.elements.namedItem("demo-email") as HTMLInputElement;
    const consent = form.elements.namedItem("demo-consent") as HTMLInputElement;
    const next: typeof errors = {};
    if (!email.value.trim()) next.email = "Enter an email address.";
    else if (!email.validity.valid) next.email = "Enter an email address in the format name@example.com.";
    if (!consent.checked) next.consent = "Tick the box to confirm you have read the privacy notice.";
    setErrors(next);
    if (next.email) email.focus();
    else if (next.consent) consent.focus();
    setResult(Object.keys(next).length ? "" : "Local preview complete. Nothing was sent.");
  }

  return (
    <form noValidate onSubmit={onSubmit} className="ds-stack max-w-[560px]" aria-describedby="demo-form-note">
      <p id="demo-form-note" className="ds-note">
        Example form. Validation runs in your browser and nothing is sent anywhere.
      </p>
      <TextField
        id="demo-email"
        name="demo-email"
        type="email"
        label="Email address"
        hint="Used only to reply to you."
        autoComplete="email"
        error={errors.email}
        onChange={() => setResult("")}
      />
      <SelectField
        id="demo-industry"
        name="demo-industry"
        label="Industry"
        optional
        options={[
          { value: "", label: "Choose an industry" },
          { value: "interiors", label: "Furniture and interiors" },
          { value: "window", label: "Window coverings and home improvement" },
          { value: "fashion", label: "Fashion and premium retail" },
          { value: "hospitality", label: "Hospitality and serviced apartments" },
          { value: "other", label: "Other" },
        ]}
      />
      <TextAreaField id="demo-context" name="demo-context" label="Business context" optional rows={4} />
      <div>
        <Checkbox
          id="demo-consent"
          name="demo-consent"
          label="I have read the privacy notice."
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? "demo-consent-error" : undefined}
        />
        {errors.consent ? (
          <p className="ds-error" id="demo-consent-error">
            {errors.consent}
          </p>
        ) : null}
      </div>
      <div className="ds-row">
        <Button type="submit">Check the form</Button>
      </div>
      <div aria-live="polite">{result ? <Alert title="Preview only">{result}</Alert> : null}</div>
    </form>
  );
}

/** Radio group showing the five self-assessment responses (Stage 03). */
export function ResponseDemo() {
  const [value, setValue] = useState<AlignmentResponse | undefined>(undefined);
  return (
    <div className="ds-stack">
      <RadioGroup
        name="demo-response"
        legend="Example prompt (placeholder wording, not taken from the self-assessment)"
        options={(Object.keys(ALIGNMENT_RESPONSES) as AlignmentResponse[]).map((key) => ({
          value: key,
          label: ALIGNMENT_RESPONSES[key],
        }))}
        value={value}
        onChange={(v) => setValue(v as AlignmentResponse)}
      />
      <div aria-live="polite">
        {value ? (
          <Status status={value}>Recorded: {ALIGNMENT_RESPONSES[value]}. Educational reflection only, no score.</Status>
        ) : null}
      </div>
    </div>
  );
}
