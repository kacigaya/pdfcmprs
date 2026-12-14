"use client";

import { useCallback, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type OptionValue = string | number | boolean;
export type OptionValues = Record<string, OptionValue>;

export interface SelectChoice {
  value: string;
  label: string;
}

export type OptionField =
  | {
      name: string;
      label: string;
      kind: "text";
      default: string;
      placeholder?: string;
      hint?: string;
      mono?: boolean;
      visibleWhen?: (values: OptionValues) => boolean;
    }
  | {
      name: string;
      label: string;
      kind: "number";
      default: number;
      min?: number;
      max?: number;
      step?: number;
      hint?: string;
      visibleWhen?: (values: OptionValues) => boolean;
    }
  | {
      name: string;
      label: string;
      kind: "checkbox";
      default: boolean;
      hint?: string;
      visibleWhen?: (values: OptionValues) => boolean;
    }
  | {
      name: string;
      label: string;
      kind: "select";
      options: ReadonlyArray<SelectChoice>;
      default: string;
      hint?: string;
      visibleWhen?: (values: OptionValues) => boolean;
    }
  | {
      name: string;
      label: string;
      kind: "choice";
      options: ReadonlyArray<SelectChoice & { description: string }>;
      default: string;
      hint?: string;
      visibleWhen?: (values: OptionValues) => boolean;
    }
  | {
      name: string;
      label: string;
      kind: "textarea";
      default: string;
      placeholder?: string;
      hint?: string;
      mono?: boolean;
      rows?: number;
      visibleWhen?: (values: OptionValues) => boolean;
    }
  | {
      name: string;
      label: string;
      kind: "password";
      default: string;
      placeholder?: string;
      /** "new-password" keeps browsers from autofilling a saved password. */
      autoComplete?: "current-password" | "new-password";
      hint?: string;
      visibleWhen?: (values: OptionValues) => boolean;
    }
  | {
      name: string;
      label: string;
      kind: "color";
      default: string;
      hint?: string;
      visibleWhen?: (values: OptionValues) => boolean;
    };

export const LABEL_CLASS_NAME = "text-sm font-medium text-foreground";

export const HINT_CLASS_NAME =
  "text-[13px] leading-normal text-pretty text-muted-foreground";

function formatPlaceholder(placeholder?: string): string | undefined {
  if (!placeholder) return undefined;
  return placeholder.endsWith("…") ? placeholder : `${placeholder}…`;
}

export function defaultOptionValues(
  fields: ReadonlyArray<OptionField>,
): OptionValues {
  const values: OptionValues = {};
  for (const field of fields) values[field.name] = field.default;
  return values;
}

/** Option state for a tool panel, seeded from the field defaults. */
export function useOptions(fields: ReadonlyArray<OptionField>) {
  const initial = useMemo(() => defaultOptionValues(fields), [fields]);
  const [values, setValues] = useState<OptionValues>(initial);

  const setValue = useCallback((name: string, value: OptionValue) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const reset = useCallback(() => setValues(initial), [initial]);

  return { values, setValue, reset };
}

interface OptionsFormProps {
  fields: ReadonlyArray<OptionField>;
  values: OptionValues;
  onChange: (name: string, value: OptionValue) => void;
  disabled?: boolean;
  className?: string;
}

export function validateOptionValues(fields: ReadonlyArray<OptionField>, values: OptionValues): string | null {
  for (const field of fields) {
    if (field.kind !== "number" || (field.visibleWhen && !field.visibleWhen(values))) continue;
    const value = Number(values[field.name]);
    if (!Number.isFinite(value)) return `${field.label} must be a finite number.`;
    if (field.min !== undefined && value < field.min) return `${field.label} must be at least ${field.min}.`;
    if (field.max !== undefined && value > field.max) return `${field.label} must be at most ${field.max}.`;
    if (field.step !== undefined) {
      const steps = (value - (field.min ?? 0)) / field.step;
      if (Math.abs(steps - Math.round(steps)) > 1e-7) return `${field.label} must use increments of ${field.step}.`;
    }
  }
  return null;
}

export function OptionsForm({
  fields,
  values,
  onChange,
  disabled,
  className,
}: OptionsFormProps) {
  const visible = fields.filter(
    (field) => !field.visibleWhen || field.visibleWhen(values),
  );
  if (visible.length === 0) return null;

  return (
    <div className={cn("mt-6 grid gap-4 sm:grid-cols-2", className)}>
      {visible.map((field) => {
        const id = `option-${field.name}`;
        const placeholder = formatPlaceholder(
          "placeholder" in field ? field.placeholder : undefined,
        );

        if (field.kind === "choice") {
          return (
            <fieldset
              key={field.name}
              disabled={disabled}
              className="grid min-w-0 gap-2 sm:col-span-2"
            >
              <legend className={cn(LABEL_CLASS_NAME, "mb-2 p-0")}>
                {field.label}
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {field.options.map((option) => (
                  <label
                    key={option.value}
                    className="relative block cursor-pointer rounded-lg border border-input bg-background py-2.5 ps-10 pe-3 transition-colors hover:border-muted-foreground has-checked:border-foreground has-checked:ring-1 has-checked:ring-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-1 has-focus-visible:ring-offset-background has-disabled:cursor-not-allowed has-disabled:opacity-64"
                  >
                    <input
                      type="radio"
                      name={id}
                      value={option.value}
                      checked={values[field.name] === option.value}
                      onChange={() => onChange(field.name, option.value)}
                      className="absolute start-3 top-3.5 size-4 cursor-pointer accent-foreground outline-none disabled:cursor-not-allowed"
                      data-testid={`${id}-${option.value}`}
                    />
                    <span className="block text-[15px] font-medium leading-snug">
                      {option.label}
                      {option.value === field.default ? (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          (default)
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-normal text-pretty text-muted-foreground">
                      {option.description}
                    </span>
                  </label>
                ))}
              </div>
              {field.hint ? (
                <p className={HINT_CLASS_NAME}>{field.hint}</p>
              ) : null}
            </fieldset>
          );
        }

        return (
          <div
            key={field.name}
            className={cn(
              "grid gap-1.5",
              (field.kind === "checkbox" || field.kind === "textarea") &&
                "sm:col-span-2",
            )}
          >
            {field.kind === "checkbox" ? (
              <Label
                htmlFor={id}
                className="flex cursor-pointer items-center gap-2.5 text-sm normal-case"
              >
                <input
                  id={id}
                  name={field.name}
                  type="checkbox"
                  disabled={disabled}
                  checked={Boolean(values[field.name])}
                  onChange={(event) =>
                    onChange(field.name, event.target.checked)
                  }
                  className="size-4 shrink-0 cursor-pointer rounded-xs border border-input accent-primary"
                  data-testid={id}
                />
                {field.label}
              </Label>
            ) : (
              <>
                <Label htmlFor={id} className={LABEL_CLASS_NAME}>
                  {field.label}
                </Label>
                {field.kind === "select" ? (
                  <Select
                    items={field.options as { label: string; value: string }[]}
                    value={String(values[field.name])}
                    disabled={disabled}
                    onValueChange={(value) =>
                      value !== null && onChange(field.name, value)
                    }
                  >
                    <SelectTrigger id={id} aria-label={field.label} data-testid={id}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectPopup>
                      {field.options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectPopup>
                  </Select>
                ) : null}
                {field.kind === "number" ? (
                  <Input
                    id={id}
                    name={field.name}
                    type="number"
                    inputMode="numeric"
                    nativeInput
                    disabled={disabled}
                    min={field.min}
                    max={field.max}
                    step={field.step ?? "any"}
                    className="font-mono tabular-nums"
                    value={String(values[field.name])}
                    onChange={(event) => {
                      const parsed = Number(event.target.value);
                      onChange(
                        field.name,
                        Number.isFinite(parsed) ? parsed : field.default,
                      );
                    }}
                    data-testid={id}
                  />
                ) : null}
                {field.kind === "text" ? (
                  <Input
                    id={id}
                    name={field.name}
                    type="text"
                    disabled={disabled}
                    autoComplete="off"
                    spellCheck={field.mono ? false : undefined}
                    placeholder={placeholder}
                    className={field.mono ? "font-mono" : undefined}
                    value={String(values[field.name])}
                    onValueChange={(value) => onChange(field.name, value)}
                    data-testid={id}
                  />
                ) : null}
                {field.kind === "password" ? (
                  <Input
                    id={id}
                    name={field.name}
                    type="password"
                    nativeInput
                    disabled={disabled}
                    placeholder={placeholder}
                    value={String(values[field.name])}
                    onChange={(event) => onChange(field.name, event.target.value)}
                    autoComplete={field.autoComplete ?? "current-password"}
                    spellCheck={false}
                    data-testid={id}
                  />
                ) : null}
                {field.kind === "textarea" ? (
                  <textarea
                    id={id}
                    name={field.name}
                    disabled={disabled}
                    autoComplete="off"
                    spellCheck={field.mono ? false : undefined}
                    placeholder={placeholder}
                    rows={field.rows ?? 6}
                    className={cn(
                      "w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50",
                      field.mono && "font-mono",
                    )}
                    value={String(values[field.name])}
                    onChange={(event) =>
                      onChange(field.name, event.target.value)
                    }
                    data-testid={id}
                  />
                ) : null}
                {field.kind === "color" ? (
                  <Input
                    id={id}
                    name={field.name}
                    type="color"
                    nativeInput
                    disabled={disabled}
                    className="h-9 [&_input]:h-full [&_input]:cursor-pointer [&_input]:px-1"
                    value={String(values[field.name])}
                    onChange={(event) =>
                      onChange(field.name, event.target.value)
                    }
                    data-testid={id}
                  />
                ) : null}
              </>
            )}
            {field.hint ? <p className={HINT_CLASS_NAME}>{field.hint}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
