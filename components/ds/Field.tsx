import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Labelled form fields (Board 17 / 18 "Relationships" rules): visible label,
 * optional hint, visible error linked with aria-describedby, aria-invalid.
 * `id` is required so label, hint and error are always connected.
 */
type FieldBase = {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Shown after the label for optional fields. */
  optional?: boolean;
};

function describedBy(id: string, hint?: ReactNode, error?: ReactNode) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
}

function FieldShell({
  id,
  label,
  hint,
  error,
  optional,
  children,
  className,
}: FieldBase & { children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="ds-label" htmlFor={id}>
        {label}
        {optional ? <span className="ds-note font-normal"> (optional)</span> : null}
      </label>
      {hint ? (
        <p className="ds-hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p className="ds-error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  id,
  label,
  hint,
  error,
  optional,
  className,
  ...input
}: FieldBase & Omit<ComponentPropsWithoutRef<"input">, "id">) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <input
        id={id}
        className="ds-input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...input}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  id,
  label,
  hint,
  error,
  optional,
  className,
  ...textarea
}: FieldBase & Omit<ComponentPropsWithoutRef<"textarea">, "id">) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <textarea
        id={id}
        className="ds-input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...textarea}
      />
    </FieldShell>
  );
}

export function SelectField({
  id,
  label,
  hint,
  error,
  optional,
  className,
  options,
  ...select
}: FieldBase & { options: { value: string; label: string }[] } & Omit<ComponentPropsWithoutRef<"select">, "id">) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <select
        id={id}
        className="ds-input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...select}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

/** Single checkbox, e.g. an independent consent box. */
export function Checkbox({
  id,
  label,
  className,
  ...input
}: { id: string; label: ReactNode } & Omit<ComponentPropsWithoutRef<"input">, "id" | "type">) {
  return (
    <label className={cn("ds-check", className)} htmlFor={id}>
      <input id={id} type="checkbox" {...input} />
      <span>{label}</span>
    </label>
  );
}

/** Radio group in a fieldset with a visible legend. */
export function RadioGroup({
  name,
  legend,
  options,
  value,
  defaultValue,
  onChange,
  className,
}: {
  name: string;
  legend: ReactNode;
  options: { value: string; label: ReactNode }[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}) {
  return (
    <fieldset className={cn("ds-fieldset", className)}>
      <legend>{legend}</legend>
      {options.map((o) => {
        const id = `${name}-${o.value}`;
        return (
          <label key={o.value} className="ds-check" htmlFor={id}>
            <input
              id={id}
              type="radio"
              name={name}
              value={o.value}
              checked={value === undefined ? undefined : value === o.value}
              defaultChecked={defaultValue === undefined ? undefined : defaultValue === o.value}
              onChange={onChange ? () => onChange(o.value) : undefined}
            />
            <span>{o.label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
