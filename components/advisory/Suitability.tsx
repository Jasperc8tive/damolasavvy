"use client";

/** Optional self-reflection (Board 10.20.16). It never decides eligibility and sends nothing. */
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ds/Button";
import { Checkbox } from "@/components/ds/Field";
import { Meta, Note } from "@/components/ds/Text";
import type { Advisory } from "@/lib/content/schemas";

export function Suitability({ data }: { data: Advisory["fit"]["reflection"] }) {
  const id = useId();
  const [ticked, setTicked] = useState<boolean[]>(() => data.statements.map(() => false));
  const [result, setResult] = useState("");

  function reflect(e: FormEvent) {
    e.preventDefault();
    setResult(ticked.every(Boolean) ? data.all : data.some);
  }

  return (
    <form onSubmit={reflect} className="ds-panel ds-stack" aria-labelledby={`${id}-title`}>
      <Meta>Self-reflection / optional</Meta>
      <h3 id={`${id}-title`} className="!text-[28px]">
        {data.title}
      </h3>
      <div>
        {data.statements.map((s, i) => (
          <Checkbox
            key={s}
            id={`${id}-${i}`}
            label={s}
            checked={ticked[i]}
            onChange={(e) => {
              setTicked(ticked.map((t, j) => (j === i ? e.target.checked : t)));
              setResult("");
            }}
          />
        ))}
      </div>
      <div>
        <Button type="submit" variant="outline">
          Reflect on suitability
        </Button>
      </div>
      <div role="status">{result ? <p className="ds-alert">{result}</p> : null}</div>
      <Note>{data.note}</Note>
    </form>
  );
}
