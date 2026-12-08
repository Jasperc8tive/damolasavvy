import Image from "next/image";
import { PROJECTS } from "@/content/projects";

/**
 * The brands behind the work below, set as one line of the page rather than a
 * logo wall: each name is a project shown further down.
 */
export function LogoMarquee() {
  return (
    <section aria-label="Brands I have built for" className="border-y border-line">
      <div className="container flex flex-wrap items-center gap-x-8 gap-y-4 py-7">
        <p className="text-body-lg text-muted">Websites for</p>
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {PROJECTS.map((p) => (
            <li key={p.id} className="flex items-center gap-2.5 text-body-lg font-medium text-ink-soft">
              <span className="relative h-7 w-7 overflow-hidden rounded-md bg-card ring-1 ring-line">
                <Image src={p.logo} alt="" fill className="object-cover grayscale" sizes="28px" />
              </span>
              {p.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
