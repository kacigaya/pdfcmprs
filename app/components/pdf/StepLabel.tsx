import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepLabelProps {
  step: number;
  done?: boolean;
  legend?: boolean;
  className?: string;
  children: ReactNode;
}

export function StepLabel({
  step,
  done = false,
  legend = false,
  className,
  children,
}: StepLabelProps) {
  const Tag = legend ? "legend" : "p";
  return (
    <Tag
      className={cn(
        "mb-3 flex items-center gap-2.5 p-0 text-[15px] font-medium leading-snug",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-grid size-6 shrink-0 place-items-center rounded-full border font-mono text-xs",
          done
            ? "border-success bg-success text-background"
            : "border-muted-foreground text-muted-foreground",
        )}
      >
        {done ? <Check className="size-3.5" strokeWidth={3} /> : step}
      </span>
      {children}
      {done ? <span className="sr-only">(done)</span> : null}
    </Tag>
  );
}
