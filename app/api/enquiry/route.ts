/**
 * Savvy Advisory enquiries: checked here, then emailed to Damola through
 * Resend (decision D6). Nothing is stored by this site.
 *
 * Success is returned only after Resend accepts the message. Every other
 * outcome says plainly that the enquiry was not sent, so the form can keep the
 * answers and offer the email address instead. Never log what a person wrote.
 *
 * The limit below is per server instance, so it only blunts casual abuse. The
 * lasting limit is a Vercel Firewall rule on this path (see README).
 */
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { SITE } from "@/lib/constants";
import { ENQUIRY_FIELDS, enquiryText, fieldError, type Enquiry } from "@/lib/enquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = 40_000;
const WINDOW_MS = 60_000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

const answer = (f: (typeof ENQUIRY_FIELDS)[number]) =>
  z
    .string()
    .default("")
    .transform((v) => v.trim())
    .superRefine((v, ctx) => {
      const message = fieldError(f, v);
      if (message) ctx.addIssue({ code: "custom", message });
    });

const requestSchema = z.object({
  /** One id per enquiry, so a retry is never delivered twice. */
  id: z.uuid(),
  consent: z.literal(true),
  /** Hidden from people; automated form-fillers tend to complete it. */
  extra: z.string().max(0).default(""),
  answers: z.object(Object.fromEntries(ENQUIRY_FIELDS.map((f) => [f.name, answer(f)]))).strict(),
});

const fail = (status: number, error: string, fields?: Record<string, string>) =>
  NextResponse.json({ sent: false, error, fields }, { status });

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail(403, "Your enquiry was not sent.");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return fail(429, "Your enquiry was not sent: too many attempts from this connection. Wait a minute, then try again.");
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail(413, "Your enquiry was not sent because it is too long.");
    body = JSON.parse(raw);
  } catch {
    return fail(400, "Your enquiry was not sent.");
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) if (i.path[0] === "answers" && i.path[1]) fields[String(i.path[1])] ??= i.message;
    return fail(400, "Your enquiry was not sent. Check your answers, then try again.", fields);
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return fail(503, "Your enquiry was not sent: the form is not available at the moment.");

  const data = parsed.data.answers as Enquiry;
  try {
    const { data: accepted, error } = await new Resend(key).emails.send(
      {
        from: process.env.ENQUIRY_FROM_EMAIL || "DamolaSavvy <onboarding@resend.dev>",
        to: [process.env.ENQUIRY_TO_EMAIL || SITE.email],
        replyTo: data.email,
        subject: `Savvy Advisory enquiry: ${data.business}`.replace(/\s+/g, " "),
        text: `${enquiryText(data)}\n\nConsent\nAgreed that DamolaSavvy may use these details to review and reply to this enquiry.\n\nReply to this email to answer ${data.name}.`,
      },
      { idempotencyKey: `advisory-enquiry/${parsed.data.id}` },
    );
    if (accepted?.id && !error) return NextResponse.json({ sent: true });
    console.error("Enquiry not accepted by Resend:", error?.name);
  } catch (cause) {
    console.error("Enquiry could not reach Resend:", cause instanceof Error ? cause.name : "unknown error");
  }
  return fail(502, "Your enquiry was not sent because the email service did not accept it.");
}
