"use client";

/**
 * Site search. Every entry is rendered on the server, so the page is a full
 * list of the site without JavaScript. The words on each page are fetched
 * once, when someone starts to search. Nothing typed here leaves the browser.
 */
import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { PageRecord } from "@/lib/content/search-index";

const plain = (s: string) => s.toLowerCase().replace(/’/g, "'");
/** "websites" also finds "website". */
const matches = (text: string, word: string) =>
  text.includes(word) || (word.length > 3 && word.endsWith("s") && text.includes(word.slice(0, -1)));

export function SiteSearch({ pages }: { pages: PageRecord[] }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [words, setWords] = useState<string[]>([]);
  const asked = useRef(false);
  const id = useId();

  function loadWords() {
    if (asked.current) return;
    asked.current = true;
    fetch("/search-index.json")
      .then((r) => r.json())
      .then((d: { words: string[] }) => setWords(d.words))
      // Titles and descriptions still work; the next keystroke tries again.
      .catch(() => {
        asked.current = false;
      });
  }

  const terms = plain(query).trim().split(/\s+/).filter(Boolean);
  const shown = pages
    .map((page, i) => {
      const title = plain(page.title);
      const summary = plain(`${page.title} ${page.description} ${page.kind}`);
      const all = `${summary} ${words[i] ?? ""}`;
      const rank = terms.every((t) => matches(title, t)) ? 0 : terms.every((t) => matches(summary, t)) ? 1 : 2;
      return { page, rank, keep: (!kind || page.kind === kind) && terms.every((t) => matches(all, t)) };
    })
    .filter((r) => r.keep)
    .sort((a, b) => a.rank - b.rank);
  const kinds = [...new Set(pages.map((p) => p.kind))].sort((a, b) => a.localeCompare(b));

  return (
    <>
      <div className="ds-finder ds-finder--site" role="search" aria-label="Site">
        <div>
          <label className="ds-label" htmlFor={`${id}-query`}>
            Search the website
          </label>
          <input
            id={`${id}-query`}
            type="search"
            className="ds-input"
            placeholder="Try customer, website or Lagos"
            value={query}
            onFocus={loadWords}
            onChange={(e) => {
              loadWords();
              setQuery(e.target.value);
            }}
            autoComplete="off"
          />
        </div>
        <div>
          <label className="ds-label" htmlFor={`${id}-kind`}>
            Content type
          </label>
          <select id={`${id}-kind`} className="ds-input" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">All content types</option>
            {kinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="ds-finder-count">
        <p role="status" className="m-0">
          {shown.length} of {pages.length} entries
        </p>
        {terms.length || kind ? (
          <button
            type="button"
            className="ds-btn ds-btn--ghost"
            onClick={() => {
              setQuery("");
              setKind("");
            }}
          >
            Reset
          </button>
        ) : null}
      </div>
      {shown.length ? (
        <ul className="ds-results">
          {shown.map(({ page }) => (
            <li key={`${page.kind}-${page.title}`}>
              <p className="ds-meta">{page.kind}</p>
              <h2>
                <Link href={page.href}>{page.title}</Link>
              </h2>
              <p>{page.description}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ds-lead">Nothing matches yet. Try one broader word, or reset the search.</p>
      )}
    </>
  );
}
