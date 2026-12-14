"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@/components/ui/progress";
import { triggerDownload } from "../../lib/download";
import { formatFileSize } from "../../lib/files";
import type {
  SizeChange,
  StatusTone,
  WorkspaceResult,
  WorkspaceStatus,
} from "../../features/pdf/types";

interface ResultCardProps {
  status: WorkspaceStatus;
  progress: number;
  result: WorkspaceResult | null;
  isRunning: boolean;
  active: boolean;
}

function stampLabel(
  isRunning: boolean,
  tone: StatusTone,
  hasResult: boolean,
): string {
  if (isRunning) return "Processing";
  if (tone === "error") return "Error";
  if (hasResult || tone === "success") return "Ready";
  if (tone === "info") return "Running";
  return "Idle";
}

function stampTone(
  isRunning: boolean,
  tone: StatusTone,
  hasResult: boolean,
): StatusTone {
  if (isRunning) return "info";
  if (tone === "error") return "error";
  if (hasResult) return "success";
  return tone;
}

const badgeVariantByTone = {
  idle: "outline",
  info: "info",
  success: "success",
  error: "error",
} as const;

function savedLabel(before: number, after: number): string | null {
  if (before <= 0 || after >= before) return null;
  const saved = 1 - after / before;
  return saved < 0.01 ? "<1%" : `${Math.round(saved * 100)}%`;
}

function SizeSummary({ sizes }: { sizes: ReadonlyArray<SizeChange> }) {
  const before = sizes.reduce((sum, item) => sum + item.before, 0);
  const after = sizes.reduce((sum, item) => sum + item.after, 0);
  const saved = savedLabel(before, after);

  return (
    <>
      {saved ? (
        <>
          <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="font-heading text-6xl leading-none tracking-tight tabular-nums">
              {saved}
            </span>
            <span className="font-heading text-lg italic text-muted-foreground">
              smaller
            </span>
          </p>
          <div
            className="mt-4"
            role="img"
            aria-label={`${formatFileSize(after)} now, ${formatFileSize(before)} before`}
          >
            <div className="h-2.5 overflow-hidden rounded-xs border border-border bg-muted">
              <div
                className="h-full origin-left bg-foreground"
                style={{ transform: `scaleX(${after / before})` }}
              />
            </div>
            <p className="mt-1.5 flex justify-between gap-2 font-mono text-xs text-muted-foreground tabular-nums">
              <span>
                <span className="text-foreground">{formatFileSize(after)}</span>{" "}
                now
              </span>
              <span>{formatFileSize(before)} before</span>
            </p>
          </div>
        </>
      ) : (
        <p className="font-heading text-2xl italic leading-tight">
          No size reduction
        </p>
      )}
      {sizes.length > 1 ? (
        <table className="mt-4 w-full table-fixed border-collapse text-xs tabular-nums">
          <caption className="sr-only">Size of each file</caption>
          <thead>
            <tr className="border-b border-border text-start text-muted-foreground">
              <th scope="col" className="w-1/2 pb-1.5 text-start font-medium">
                File
              </th>
              <th scope="col" className="pb-1.5 text-end font-medium">
                Size
              </th>
              <th scope="col" className="w-16 pb-1.5 text-end font-medium">
                Saved
              </th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {sizes.map((item, index) => (
              <tr
                key={`${item.name}-${index}`}
                className="border-b border-border/60"
              >
                <td className="truncate py-1.5 pe-2 font-sans" title={item.name}>
                  {item.name}
                </td>
                <td className="py-1.5 text-end whitespace-nowrap">
                  {formatFileSize(item.before)} → {formatFileSize(item.after)}
                </td>
                <td className="py-1.5 text-end">
                  {savedLabel(item.before, item.after) ?? "None"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </>
  );
}

export function ResultCard({
  status,
  progress,
  result,
  isRunning,
  active,
}: ResultCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copyLabel, setCopyLabel] = useState("Copy text");

  useEffect(() => {
    if (isRunning) headingRef.current?.focus();
  }, [isRunning]);

  if (!active) return null;

  const pct = Math.min(100, Math.max(0, Math.round(progress)));
  const tone = stampTone(isRunning, status.tone, Boolean(result));
  const extension = result?.filename.match(/\.([a-z0-9]+)$/i)?.[1];

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Copy failed");
    }
    window.setTimeout(() => setCopyLabel("Copy text"), 1400);
  }

  return (
    <Card
      className="sticky top-20 animate-rise-in p-5 sm:p-6"
      render={<aside />}
      aria-labelledby="result-heading"
      aria-busy={isRunning}
      data-testid="result-card"
    >
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
        <h2
          id="result-heading"
          ref={headingRef}
          tabIndex={-1}
          className="font-heading text-xl leading-tight tracking-tight outline-none"
        >
          Result
        </h2>
        <Badge variant={badgeVariantByTone[tone]}>
          {stampLabel(isRunning, status.tone, Boolean(result))}
        </Badge>
      </div>

      {result ? (
        <>
          {result.sizes?.length ? (
            <>
              <SizeSummary sizes={result.sizes} />
              <p className="mt-3 break-all font-mono text-xs">{result.filename}</p>
            </>
          ) : (
            <h3 className="break-words font-heading italic text-xl leading-tight text-balance">
              {result.filename}
            </h3>
          )}
          {result.description ? (
            <p
              className="mt-2 text-sm text-pretty text-muted-foreground"
              data-testid="status-message"
              aria-live="polite"
            >
              {result.description}
            </p>
          ) : null}
          {result.details ? (
            <dl className="mt-4 border-t border-border">
              {result.details.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-[minmax(7rem,0.8fr)_minmax(0,1fr)] gap-3 border-b border-border py-2"
                >
                  <dt className="text-[13px] text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="m-0 break-words text-sm">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {result.text ? (
            <pre
              className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap rounded-md border border-border bg-background p-3 font-mono text-xs leading-relaxed"
              data-testid="extracted-text"
            >
              {result.text}
            </pre>
          ) : null}
        </>
      ) : status.message ? (
        <p
          className={
            status.tone === "error"
              ? "text-pretty font-heading italic leading-normal text-destructive"
              : "text-pretty font-heading italic leading-normal"
          }
          data-testid="status-message"
          aria-live="polite"
        >
          {status.message}
        </p>
      ) : null}

      {isRunning ? (
        <div className="mt-4">
          <Progress value={pct} aria-label="Processing progress">
            <ProgressTrack className="h-2 rounded-sm border border-border bg-muted">
              <ProgressIndicator className="bg-foreground" />
            </ProgressTrack>
          </Progress>
          <div className="mt-1.5 flex justify-between text-[13px] text-muted-foreground">
            <span>Processing</span>
            <span className="font-mono tabular-nums">{pct}%</span>
          </div>
        </div>
      ) : null}

      {result ? (
        <div className="mt-5 grid gap-2 border-t border-dashed border-border pt-4">
          {result.blob ? (
            <Button
              size="lg"
              onClick={() => {
                if (result.blob) triggerDownload(result.blob, result.filename);
              }}
              data-testid="download-button"
            >
              <Download aria-hidden="true" />
              Download {extension ? extension.toUpperCase() : "file"}
              <span className="font-mono text-xs">
                {formatFileSize(result.blob.size)}
              </span>
            </Button>
          ) : null}
          {result.text ? (
            <Button
              variant="outline"
              onClick={() => copyText(result.text ?? "")}
              data-testid="copy-text-button"
            >
              <span aria-live="polite">{copyLabel}</span>
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
