"use client";

import { Mail, MessageCircle, Linkedin, CalendarClock, ArrowUpRight } from "lucide-react";
import { BlurText } from "@/components/ui/BlurText";
import { LineArtText } from "@/components/ui/LineArtText";
import { LiveTime } from "@/components/chrome/LiveTime";
import { SITE, CALENDLY_ENABLED } from "@/lib/constants";

type Channel = {
  icon: typeof Mail;
  label: string;
  value: string;
  href: string;
  external: boolean;
};

/**
 * Contact channels. Calendly only appears when a real link is configured
 * (see CALENDLY_ENABLED) — a placeholder is never shown to a visitor.
 */
const CHANNELS: Channel[] = [
  { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}`, external: false },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: SITE.phoneDisplay,
    href: SITE.whatsapp,
    external: true,
  },
  { icon: Linkedin, label: "LinkedIn", value: "in/damoladoyin", href: SITE.linkedin, external: true },
  ...(CALENDLY_ENABLED
    ? [
        {
          icon: CalendarClock,
          label: "Book a call",
          value: "30-minute intro call",
          href: SITE.calendly,
          external: true,
        },
      ]
    : []),
];

export function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-ink pt-section">
      <div className="container">
        <p className="eyebrow mb-10">Let&apos;s build</p>
        <h2 className="max-w-5xl font-display text-display-xl font-semibold">
          <BlurText as="span" type="words" className="inline">
            Ready to build something
          </BlurText>{" "}
          <BlurText as="span" type="words" className="serif-accent inline text-gold-shimmer">
            that performs?
          </BlurText>
        </h2>

        <p className="mt-6 max-w-xl text-body-lg text-muted">
          Tell me what you are building, where your business is today, and where you want it to go.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href="#enquiry"
            className="pill border-accent bg-accent px-7 py-3.5 font-medium text-ink transition-colors duration-300 hover:bg-transparent hover:text-accent-bright"
          >
            Start Your Project <ArrowUpRight className="ml-2 h-4 w-4" />
          </a>
          <a
            href={SITE.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="pill gap-2 border-white/25 px-7 py-3.5 text-paper transition-colors duration-300 hover:border-line-accent hover:text-accent-bright"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </a>
        </div>

        <p className="mt-8 inline-flex items-center gap-2 font-mono text-label uppercase text-muted">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-bright" />
          </span>
          Currently open to new projects
        </p>

        {/* Channels */}
        <div className="mt-20 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map((c) => (
            <a
              key={c.label}
              href={c.href}
              target={c.external ? "_blank" : undefined}
              rel={c.external ? "noopener noreferrer" : undefined}
              className="group flex items-center gap-4 rounded-xl border border-line p-5 transition-colors duration-300 hover:border-line-accent hover:bg-surface-2"
            >
              <c.icon className="h-5 w-5 text-muted transition-colors duration-300 group-hover:text-accent" />
              <span className="flex-1">
                <span className="block font-mono text-label uppercase text-muted">{c.label}</span>
                <span className="mt-0.5 block text-paper/90">{c.value}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted transition-all duration-300 group-hover:rotate-45 group-hover:text-accent" />
            </a>
          ))}
        </div>
      </div>

      {/* Giant line-art wordmark */}
      <div className="relative mt-24 flex items-center justify-center">
        <LineArtText className="text-[26vw]">DAMOLA</LineArtText>
      </div>

      <div className="container flex flex-col items-center justify-between gap-4 border-t border-line py-8 font-mono text-label uppercase text-muted sm:flex-row">
        <span>© {new Date().getFullYear()} {SITE.fullName}</span>
        <span>{SITE.location}</span>
        <LiveTime />
      </div>
    </footer>
  );
}
