/**
 * MDX rendering for content bodies (server only). Content is authored in
 * this repository, so it is trusted; JavaScript expressions stay blocked
 * anyway (next-mdx-remote default) so MDX holds text and components only.
 */
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import type { ComponentProps } from "react";
import { Alert, Quote } from "@/components/ds/Text";
import { Accordion } from "@/components/ds/Feedback";
import { Cover } from "@/components/ds/Cover";

/** Components available inside MDX files. */
const components = {
  Alert,
  Quote,
  Accordion,
  Cover,
  h2: ({ children, ...props }: ComponentProps<"h2">) => (
    <h2 id={typeof children === "string" ? slugify(children) : undefined} {...props}>
      {children}
    </h2>
  ),
  // Tables keep the page from scrolling sideways on narrow phones: a table
  // wider than the text column scrolls inside its own box. The box is
  // focusable so keyboard users can scroll it too.
  table: (props: ComponentProps<"table">) => (
    <div className="ds-table-scroll" role="region" aria-label="Table" tabIndex={0}>
      <table {...props} />
    </div>
  ),
  a: (props: ComponentProps<"a">) => {
    const external = typeof props.href === "string" && /^https?:\/\//.test(props.href);
    return <a {...props} {...(external ? { rel: "noopener noreferrer" } : {})} />;
  },
};

/** `ids: false` is for text that repeats headings already on the page. */
export async function renderMdx(source: string, { ids = true } = {}) {
  const { content } = await compileMDX({
    source,
    components: ids ? components : { ...components, h2: "h2" },
    // Tables, strikethrough and autolinks (GitHub-flavoured Markdown).
    options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
  });
  return content;
}

/** h2 headings, for a table of contents. Ids follow the same slug rule. */
export function headingsOf(source: string): { id: string; text: string }[] {
  return Array.from(source.matchAll(/^##\s+(.+)$/gm)).map((m) => {
    const text = m[1].trim();
    return { id: slugify(text), text };
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}
