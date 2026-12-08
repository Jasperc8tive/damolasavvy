"use client";

import { useMemo, useState } from "react";
import { SectionTitle } from "@/components/ui/Section";
import { SITE } from "@/lib/constants";
import {
  BUDGET_RANGES,
  PROJECT_TYPES,
  REFERRAL_SOURCES,
  TIMELINES,
} from "@/content/site-content";

type Field = {
  name: keyof FormState;
  label: string;
  type?: "text" | "email" | "url";
  optional?: boolean;
  placeholder?: string;
};

type FormState = {
  name: string;
  email: string;
  company: string;
  website: string;
  projectType: string;
  description: string;
  goal: string;
  budget: string;
  timeline: string;
  referral: string;
};

const EMPTY: FormState = {
  name: "",
  email: "",
  company: "",
  website: "",
  projectType: "",
  description: "",
  goal: "",
  budget: "",
  timeline: "",
  referral: "",
};

const BASICS: Field[] = [
  { name: "name", label: "Name", placeholder: "Your name" },
  { name: "email", label: "Email", type: "email", placeholder: "you@company.com" },
  { name: "company", label: "Company", placeholder: "Business or brand name" },
  { name: "website", label: "Website", type: "url", optional: true, placeholder: "https://" },
];

const inputClass =
  "min-h-[52px] w-full rounded-xl border border-line-strong bg-canvas px-4 py-3 text-base font-normal text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-quiet hover:border-quiet focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const labelClass = "mb-2 block text-[15px] font-medium text-ink";
const legendClass = "mb-5 text-xl font-semibold tracking-tight";

type Status = "idle" | "sending" | "sent" | "error";

/**
 * Project enquiry form.
 *
 * Submits to /api/enquiry, which delivers the brief by email via Resend. If the
 * endpoint is unreachable or email is not configured on the deployment, the
 * visitor is offered the same brief as a mailto / WhatsApp handoff rather than
 * losing what they typed — a lead is never silently dropped.
 */
export function Enquiry() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [botField, setBotField] = useState("");

  const set = (key: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const missingRequired = !form.name.trim() || !form.email.trim() || !form.description.trim();

  const summary = useMemo(() => {
    const lines = [
      `Name: ${form.name || "—"}`,
      `Email: ${form.email || "—"}`,
      `Company: ${form.company || "—"}`,
      `Website: ${form.website || "—"}`,
      "",
      `Looking to build: ${form.projectType || "—"}`,
      `Primary goal: ${form.goal || "—"}`,
      `Budget: ${form.budget || "—"}`,
      `Timeline: ${form.timeline || "—"}`,
      `Heard about you via: ${form.referral || "—"}`,
      "",
      "Project:",
      form.description || "—",
    ];
    return lines.join("\n");
  }, [form]);

  const subject = `Project enquiry: ${form.company || form.name || "New enquiry"}`;

  const mailtoHref = `mailto:${SITE.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(summary)}`;

  const whatsappHref = `${SITE.whatsapp}?text=${encodeURIComponent(
    `Hi Damola, project enquiry.\n\n${summary}`
  )}`;

  const guard = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!missingRequired) return;
    event.preventDefault();
    setTouched(true);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (missingRequired || status === "sending") return;

    setStatus("sending");
    setError(null);

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, botField }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Something went wrong sending your enquiry.");
      }

      setStatus("sent");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
    }
  };

  return (
    <section id="enquiry" className="py-section">
      <div className="container">
        <SectionTitle>Start your project</SectionTitle>
      </div>
      <div className="container mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:h-fit">
          <p className="text-title font-semibold">Ready to build something that performs?</p>
          <p className="mt-5 max-w-sm text-body-lg text-muted">
            Tell me about your project. The more I know up front, the more useful my first reply
            will be. Nothing here is binding; it just saves us both a round of questions.
          </p>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-muted">
            Your enquiry comes straight to my inbox and I reply within two business days. Prefer
            to talk instead? WhatsApp works just as well.
          </p>
        </div>

        <form className="card p-6 sm:p-8 lg:p-12" onSubmit={submit} noValidate>
          {/* Basics */}
          <fieldset className="border-0 p-0">
            <legend className={legendClass}>Basic information</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              {BASICS.map((field) => (
                <div key={field.name}>
                  <label className={labelClass} htmlFor={`enq-${field.name}`}>
                    {field.label}
                    {field.optional && <span className="ml-1.5 font-normal text-muted">(optional)</span>}
                  </label>
                  <input
                    id={`enq-${field.name}`}
                    name={field.name}
                    type={field.type ?? "text"}
                    autoComplete={
                      field.name === "email" ? "email" : field.name === "name" ? "name" : "off"
                    }
                    placeholder={field.placeholder}
                    value={form[field.name]}
                    onChange={(event) => set(field.name, event.target.value)}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </fieldset>

          {/* Project */}
          <fieldset className="mt-12 border-0 p-0">
            <legend className={legendClass}>The project</legend>

            <div className="grid gap-5">
              <div>
                <label className={labelClass} htmlFor="enq-projectType">
                  What are you looking to build?
                </label>
                <select
                  id="enq-projectType"
                  value={form.projectType}
                  onChange={(event) => set("projectType", event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select one</option>
                  {PROJECT_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="enq-description">
                  Briefly describe your project
                </label>
                <textarea
                  id="enq-description"
                  rows={5}
                  value={form.description}
                  onChange={(event) => set("description", event.target.value)}
                  placeholder="Where the business is today, and what you want the website to do."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="enq-goal">
                  What is the primary goal?
                </label>
                <input
                  id="enq-goal"
                  type="text"
                  value={form.goal}
                  onChange={(event) => set("goal", event.target.value)}
                  placeholder="More enquiries, more bookings, more sales, a stronger brand…"
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Scope */}
          <fieldset className="mt-12 border-0 p-0">
            <legend className={legendClass}>Budget and timeline</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="enq-budget">
                  Budget range
                </label>
                <select
                  id="enq-budget"
                  value={form.budget}
                  onChange={(event) => set("budget", event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select a range</option>
                  {BUDGET_RANGES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="enq-timeline">
                  Timeline
                </label>
                <select
                  id="enq-timeline"
                  value={form.timeline}
                  onChange={(event) => set("timeline", event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select a timeline</option>
                  {TIMELINES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="enq-referral">
                  How did you hear about me? <span className="ml-1.5 font-normal text-muted">(optional)</span>
                </label>
                <select
                  id="enq-referral"
                  value={form.referral}
                  onChange={(event) => set("referral", event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select one</option>
                  {REFERRAL_SOURCES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          {/* Honeypot — hidden from people, tempting to bots. */}
          <div aria-hidden className="sr-only">
            <label htmlFor="enq-botField">Leave this field empty</label>
            <input
              id="enq-botField"
              name="botField"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={botField}
              onChange={(event) => setBotField(event.target.value)}
            />
          </div>

          {touched && missingRequired && (
            <p role="alert" className="mt-8 text-[15px] text-danger">
              Please add your name, email and a short description before sending.
            </p>
          )}

          {status === "sent" ? (
            <div role="status" className="mt-10 rounded-[20px] bg-chip p-6 sm:p-8">
              <p className="text-title font-semibold">Thank you. Your enquiry is in.</p>
              <p className="mt-3 max-w-md text-body-lg text-muted">
                I read every enquiry personally and reply within two business days. If it is
                urgent, WhatsApp is the fastest way to reach me.
              </p>
              <a
                href={SITE.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-line mt-6"
              >
                Chat on WhatsApp
              </a>
            </div>
          ) : (
            <>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  aria-busy={status === "sending"}
                  className="btn-ink"
                >
                  {status === "sending" ? "Sending…" : "Send enquiry"}
                </button>
                <a
                  href={whatsappHref}
                  onClick={guard}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-line"
                >
                  Send on WhatsApp
                </a>
              </div>

              {/* Delivery failed — hand the visitor the brief they already typed
                  rather than making them start again. */}
              {status === "error" && (
                <div role="alert" className="mt-6 max-w-lg text-[15px] leading-relaxed text-danger">
                  <p>{error}</p>
                  <p className="mt-2 text-muted">
                    Nothing you typed is lost:{" "}
                    <a href={mailtoHref} onClick={guard} className="link-underline text-ink">
                      send it as an email instead
                    </a>{" "}
                    and it will arrive with all the details filled in.
                  </p>
                </div>
              )}
            </>
          )}
        </form>
      </div>
    </section>
  );
}
