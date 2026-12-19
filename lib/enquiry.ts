/**
 * The Savvy Advisory enquiry (Board 10.20.16): one definition of its fields
 * and rules, used by the form in the browser and again by the server
 * (app/api/enquiry/route.ts), which never trusts the browser's check.
 */
export type FieldName =
  | "name"
  | "business"
  | "email"
  | "website"
  | "industry"
  | "objective"
  | "attempts"
  | "area"
  | "timeline"
  | "investment";

export type EnquiryField = {
  name: FieldName;
  label: string;
  /** 0 = Business context, 1 = Strategic challenge. */
  step: 0 | 1;
  max: number;
  required?: string;
  long?: boolean;
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  options?: readonly string[];
};

export const ENQUIRY_FIELDS: readonly EnquiryField[] = [
  { name: "name", label: "Your name", step: 0, max: 120, required: "Enter your name.", autoComplete: "name" },
  { name: "business", label: "Business name", step: 0, max: 160, required: "Enter your business name.", autoComplete: "organization" },
  { name: "email", label: "Contact email", step: 0, max: 200, required: "Enter your email address.", autoComplete: "email" },
  { name: "website", label: "Website", step: 0, max: 300, autoComplete: "url" },
  { name: "industry", label: "Industry", step: 0, max: 120 },
  {
    name: "objective",
    label: "Primary objective",
    step: 1,
    max: 3000,
    long: true,
    required: "Describe your primary objective.",
    hint: "What should become clearer or work better?",
  },
  {
    name: "attempts",
    label: "What have you tried?",
    step: 1,
    max: 3000,
    long: true,
    required: "Describe what you have tried. If nothing yet, say so.",
    hint: "If nothing yet, say so.",
  },
  {
    name: "area",
    label: "Area of interest",
    step: 1,
    max: 60,
    options: ["Not sure yet", "Strategic alignment review", "Connected growth strategy", "Website & experience architecture"],
  },
  { name: "timeline", label: "Timeline", step: 1, max: 160, hint: "For example, next quarter." },
  { name: "investment", label: "Indicative investment", step: 1, max: 160, hint: "For example, a ₦ range or undecided." },
];

export type Enquiry = Record<FieldName, string>;

export const EMPTY_ENQUIRY = Object.fromEntries(
  ENQUIRY_FIELDS.map((f) => [f.name, f.options?.[0] ?? ""]),
) as Enquiry;

export const CONSENT_ERROR = "Confirm that we may use these details to review and reply to your enquiry.";

const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/;
const WEBSITE = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+([/?#]\S*)?$/i;

/** The problem with one answer, in words, or null when it is fine. */
export function fieldError(field: EnquiryField, value: string): string | null {
  const v = value.trim();
  if (!v) return field.required ?? null;
  if (v.length > field.max) return `Use ${field.max.toLocaleString("en-GB")} characters or fewer.`;
  if (field.name === "email" && !EMAIL.test(v)) return "Enter an email address such as name@example.com.";
  if (field.name === "website" && !WEBSITE.test(v)) return "Enter a web address such as www.example.com, or leave this empty.";
  if (field.options && !field.options.includes(v)) return "Choose one of the options.";
  return null;
}

/** Every answer as plain text: the email we receive and the visitor's own copy. */
export function enquiryText(data: Enquiry): string {
  return ENQUIRY_FIELDS.map((f) => `${f.label}\n${data[f.name].trim() || "Not provided"}`).join("\n\n");
}
