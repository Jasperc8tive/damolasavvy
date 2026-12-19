"use client";

/**
 * Search and filters for the project directory. The cards are rendered on the
 * server and passed in, so every project is in the page without JavaScript.
 * Nothing typed here leaves the browser.
 */
import { useId, useState, type ReactNode } from "react";

type Project = { id: string; name: string; sector: string; practice: string[]; card: ReactNode };

const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

export function ProjectFinder({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [practice, setPractice] = useState("");
  const id = useId();

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = projects.filter((p) => {
    const text = [p.name, p.sector, ...p.practice].join(" ").toLowerCase();
    return (!sector || p.sector === sector) && (!practice || p.practice.includes(practice)) && words.every((w) => text.includes(w));
  });
  const filtered = Boolean(words.length || sector || practice);

  function reset() {
    setQuery("");
    setSector("");
    setPractice("");
  }

  return (
    <>
      <div className="ds-finder" role="search" aria-label="Projects">
        <div>
          <label className="ds-label" htmlFor={`${id}-query`}>
            Search projects
          </label>
          <input
            id={`${id}-query`}
            type="search"
            className="ds-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div>
          <label className="ds-label" htmlFor={`${id}-sector`}>
            Sector
          </label>
          <select id={`${id}-sector`} className="ds-input" value={sector} onChange={(e) => setSector(e.target.value)}>
            <option value="">All sectors</option>
            {unique(projects.map((p) => p.sector)).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="ds-label" htmlFor={`${id}-practice`}>
            Practice area
          </label>
          <select id={`${id}-practice`} className="ds-input" value={practice} onChange={(e) => setPractice(e.target.value)}>
            <option value="">All practice areas</option>
            {unique(projects.flatMap((p) => p.practice)).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="ds-finder-count">
        <p role="status" className="m-0">
          {shown.length} of {projects.length} {projects.length === 1 ? "project" : "projects"}
        </p>
        {filtered ? (
          <button type="button" className="ds-btn ds-btn--ghost" onClick={reset}>
            Clear filters
          </button>
        ) : null}
      </div>
      {shown.length ? (
        <ul className="ds-projects">
          {shown.map((p) => (
            <li key={p.id}>{p.card}</li>
          ))}
        </ul>
      ) : (
        <p className="ds-lead">No matching projects. Try a broader search or clear the filters.</p>
      )}
    </>
  );
}
