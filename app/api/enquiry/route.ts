import { NextResponse } from "next/server";
import { Resend } from "resend";
import { SITE } from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Project enquiry endpoint.
 *
 * Deliberately dependency-light: validation is hand-rolled, and the only
 * outbound call is Resend. If the API key is missing the route says so
 * explicitly (503) so the client can fall back to the mailto handoff rather
 * than silently swallowing a lead.
 */

const FROM = process.env.ENQUIRY_FROM_EMAIL ?? "Portfolio Enquiry <onboarding@resend.dev>";
const TO = process.env.ENQUIRY_TO_EMAIL ?? SITE.email;

const MAX = {
  name: 120,
  email: 200,
  company: 160,
  website: 300,
  projectType: 80,
  description: 4000,
  goal: 400,
  budget: 80,
  timeline: 80,
  referral: 80,
} as const;

type Payload = Record<keyof typeof MAX, string> & { botField?: string };

/** Naive per-IP throttle. Resets on cold start — enough to blunt casual abuse. */
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const LIMIT = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many enquiries from this connection. Please try again shortly." },
      { status: 429 }
    );
  }

  let body: Partial<Payload>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never fill a hidden field.
  if (clean(body.botField, 100)) {
    return NextResponse.json({ ok: true });
  }

  const data = Object.fromEntries(
    (Object.keys(MAX) as (keyof typeof MAX)[]).map((key) => [key, clean(body[key], MAX[key])])
  ) as Record<keyof typeof MAX, string>;

  if (!data.name || !data.email || !data.description) {
    return NextResponse.json(
      { error: "Name, email and a short project description are required." },
      { status: 400 }
    );
  }

  if (!EMAIL_RE.test(data.email)) {
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json(
      { error: "Email delivery is not configured on this deployment." },
      { status: 503 }
    );
  }

  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Company", data.company || "—"],
    ["Website", data.website || "—"],
    ["Looking to build", data.projectType || "—"],
    ["Primary goal", data.goal || "—"],
    ["Budget", data.budget || "—"],
    ["Timeline", data.timeline || "—"],
    ["Heard about you via", data.referral || "—"],
  ];

  const text = [
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Project:",
    data.description,
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;line-height:1.6">
      <h2 style="margin:0 0 16px;font-size:18px">New project enquiry</h2>
      <table style="border-collapse:collapse;font-size:14px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:4px 16px 4px 0;color:#666;vertical-align:top">${escapeHtml(
                k
              )}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`
          )
          .join("")}
      </table>
      <h3 style="margin:24px 0 8px;font-size:14px;color:#666">Project</h3>
      <p style="margin:0;font-size:14px;white-space:pre-wrap">${escapeHtml(data.description)}</p>
    </div>
  `;

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: FROM,
      to: [TO],
      replyTo: data.email,
      subject: `Project enquiry — ${data.company || data.name}`,
      text,
      html,
    });

    if (error) {
      console.error("Resend rejected the enquiry:", error);
      return NextResponse.json({ error: "Could not send the enquiry." }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (cause) {
    console.error("Enquiry send failed:", cause);
    return NextResponse.json({ error: "Could not send the enquiry." }, { status: 502 });
  }
}
