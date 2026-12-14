"use client";

import { lazy, Suspense, useMemo } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { IndexSection, MORE_CLASS, ToolRows } from "../site/ToolCatalog";
import { cn } from "@/lib/utils";
import { CATEGORIES, getTool, TOOLS } from "../../features/pdf/registry";
import { useToolRun } from "../../features/pdf/hooks/useToolRun";
import { PanelHeader } from "./PanelHeader";
import { ResultCard } from "./ResultCard";

interface ToolShellProps {
  slug: string;
}

function PanelFallback() {
  return (
    <div
      className="min-h-52 animate-pulse motion-reduce:animate-none rounded-xl border border-dashed border-input"
      aria-hidden="true"
    />
  );
}

export function ToolShell({ slug }: ToolShellProps) {
  const tool = getTool(slug);
  const run = useToolRun();
  const Panel = useMemo(() => (tool ? lazy(tool.load) : null), [tool]);

  if (!tool || !Panel) return null;

  const category = CATEGORIES.find((item) => item.id === tool.category);
  const outputActive =
    run.isRunning || Boolean(run.result) || run.status.tone !== "idle";
  const related = TOOLS.filter(
    (item) => item.category === tool.category && item.slug !== tool.slug,
  ).slice(0, 3);

  return (
    <>
      <span aria-live="polite" className="sr-only">
        {run.status.message}
      </span>

      {/* minmax(0,…) on the single-column layout too: otherwise a long, nowrap
          filename sizes the auto track and the whole page scrolls sideways. */}
      <div
        className={cn(
          "grid items-start gap-6 grid-cols-[minmax(0,1fr)]",
          outputActive && "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]",
        )}
      >
        <Card className="animate-rise-in p-5 sm:p-7">
          <PanelHeader title={tool.title} lede={tool.summary} />
          <Suspense fallback={<PanelFallback />}>
            <Panel tool={tool} run={run} />
          </Suspense>
          {run.status.tone === "error" && run.status.message ? (
            <p
              role="alert"
              data-testid="panel-error"
              className="mt-3 text-pretty font-heading italic leading-normal text-destructive"
            >
              {run.status.message}
            </p>
          ) : null}
        </Card>
        <ResultCard
          status={run.status}
          progress={run.progress}
          result={run.result}
          isRunning={run.isRunning}
          active={outputActive}
        />
      </div>

      {related.length > 0 ? (
        <div className="mt-12">
          <IndexSection
            id="related-tools"
            title="Related tools"
            action={
              <Link
                href={`/?category=${tool.category}#catalog`}
                className={MORE_CLASS}
              >
                All {category?.label ?? "PDF"} tools
              </Link>
            }
          >
            <ToolRows tools={related} />
          </IndexSection>
        </div>
      ) : null}
    </>
  );
}
