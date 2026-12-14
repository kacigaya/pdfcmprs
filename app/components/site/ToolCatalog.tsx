"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  CATEGORIES,
  getTool,
  searchTerms,
  searchTools,
  type ToolDefinition,
} from "../../features/pdf/registry";
import { copy, useSettings } from "../../lib/settings";

export const POPULAR_TOOLS = [
  "compress-pdf",
  "merge-pdf",
  "split-pdf",
  "pdf-editor",
  "sign-pdf",
  "pdf-to-jpg",
]
  .map(getTool)
  .filter((tool): tool is ToolDefinition => Boolean(tool));

const CATEGORY_PREVIEW = 6;

export function categoryShortLabel(id: ToolDefinition["category"]): string {
  return (
    CATEGORIES.find((category) => category.id === id)?.label.replace(
      / & .*/,
      "",
    ) ?? ""
  );
}

export function Highlight({ text, query }: { text: string; query: string }) {
  const terms = searchTerms(query);
  if (terms.length === 0) return text;
  const pattern = new RegExp(
    `(${terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi",
  );
  return text.split(pattern).map((part, index) =>
    index % 2 ? (
      <mark key={index} className="rounded-xs bg-foreground/12 text-inherit">
        {part}
      </mark>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export function IndexSection({
  id,
  title,
  summary,
  action,
  children,
}: {
  id: string;
  title: string;
  summary?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-3 border-t border-foreground pt-3 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-7"
    >
      <div className="flex items-start justify-between gap-4 lg:flex-col lg:justify-start lg:gap-2">
        <div>
          <h2
            id={id}
            tabIndex={-1}
            className="font-heading text-2xl leading-tight tracking-tight text-balance outline-none"
          >
            {title}
          </h2>
          {summary ? (
            <p className="mt-1 text-sm text-pretty text-muted-foreground">
              {summary}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const ROW_LINK_CLASS =
  "group -mx-2 grid h-full grid-cols-[minmax(0,1fr)_auto] gap-x-2.5 gap-y-0.5 rounded-sm px-2 py-2.5 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ToolRows({
  tools,
  query = "",
  showCategory = false,
  testIds = false,
}: {
  tools: ReadonlyArray<ToolDefinition>;
  query?: string;
  showCategory?: boolean;
  testIds?: boolean;
}) {
  return (
    <ul className="grid gap-x-7 sm:grid-cols-2 xl:grid-cols-3">
      {tools.map((tool) => (
        <li key={tool.slug} className="border-b border-border/70">
          <Link
            href={`/${tool.slug}`}
            className={ROW_LINK_CLASS}
            data-testid={testIds ? `tool-card-${tool.slug}` : undefined}
          >
            <span className="font-heading text-[17px] leading-tight group-hover:underline group-hover:underline-offset-4">
              <Highlight text={tool.title} query={query} />
            </span>
            {showCategory ? (
              <span className="self-center text-[13px] text-muted-foreground">
                {categoryShortLabel(tool.category)}
              </span>
            ) : null}
            <span className="col-span-full line-clamp-2 text-sm text-pretty text-muted-foreground">
              {tool.summary}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export const MORE_CLASS =
  "shrink-0 py-1.5 text-sm font-medium underline underline-offset-4 hover:decoration-2";

export function ToolCatalog() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [focusId, setFocusId] = useState<string | null>(null);
  const [settings, , ready] = useSettings();
  const words = copy(settings.language);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "category",
    );
    if (requested && CATEGORIES.some((category) => category.id === requested)) {
      setCategoryId(requested);
    }
  }, []);

  useEffect(() => {
    if (!focusId) return;
    document.getElementById(focusId)?.focus();
    setFocusId(null);
  }, [focusId]);

  const trimmed = query.trim();
  const matches = useMemo(() => searchTools(trimmed), [trimmed]);
  const counts = useMemo(() => {
    const byCategory = new Map<string, number>();
    for (const tool of matches) {
      byCategory.set(tool.category, (byCategory.get(tool.category) ?? 0) + 1);
    }
    return byCategory;
  }, [matches]);
  const category = CATEGORIES.find((item) => item.id === categoryId);
  const visible = category
    ? matches.filter((tool) => tool.category === category.id)
    : matches;

  function showCategory(id: string) {
    setCategoryId(id);
    setFocusId(`category-${id}`);
  }

  function clearSearch() {
    setQuery("");
    document.getElementById("tool-search")?.focus();
  }

  const chips = [
    { id: "all", label: "All", count: matches.length },
    ...CATEGORIES.map((item) => ({
      id: item.id,
      label: categoryShortLabel(item.id),
      count: counts.get(item.id) ?? 0,
    })),
  ];

  return (
    <>
      <div id="catalog" className="mt-6 scroll-mt-24">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            if (trimmed && visible[0]) router.push(`/${visible[0].slug}`);
          }}
        >
          <label htmlFor="tool-search" className="sr-only">
            {words.search}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute start-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="tool-search"
              name="toolSearch"
              type="search"
              size="lg"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onValueChange={setQuery}
              placeholder={`${words.search}: rotate, watermark, OCR…`}
              className="ps-10 sm:pe-10 sm:text-base [&_input]:h-11 [&_input]:leading-11"
              aria-keyshortcuts={ready && settings.shortcuts ? "/" : undefined}
              data-testid="tool-search"
            />
            {ready && settings.shortcuts && !query ? (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 rounded-xs border border-border px-1.5 font-mono text-xs text-muted-foreground sm:block pointer-coarse:hidden"
              >
                /
              </kbd>
            ) : null}
          </div>
        </form>
        <div
          className="mt-3 flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter tools by category"
        >
          {chips.map((chip) => {
            const pressed = categoryId === chip.id;
            return (
              <Button
                key={chip.id}
                size="sm"
                variant={pressed ? "default" : "outline"}
                className={cn(
                  pressed &&
                    "border-foreground bg-foreground text-background shadow-none hover:bg-foreground/90",
                  !pressed && chip.count === 0 && "border-dashed",
                )}
                aria-pressed={pressed}
                onClick={() => setCategoryId(chip.id)}
              >
                {chip.label}
                <span
                  className={cn(
                    "font-mono text-xs tabular-nums",
                    !pressed && "text-muted-foreground",
                  )}
                >
                  {chip.count}
                </span>
              </Button>
            );
          })}
        </div>
        <p
          className="mt-2 min-h-5 text-sm text-muted-foreground"
          aria-live="polite"
        >
          {trimmed ? (
            <>
              <span className="tabular-nums">{visible.length}</span>{" "}
              {words.tools} {words.matched}
            </>
          ) : null}
        </p>
      </div>

      <div className="mt-6 space-y-10">
        {trimmed && visible.length === 0 ? (
          <div className="rounded-lg border border-dashed border-muted-foreground/60 p-6 text-center">
            <p className="font-heading text-lg italic text-pretty">
              No tool matches “{trimmed}”
              {category ? ` in ${category.label}` : ""}.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {category && matches.length > 0 ? (
                <Button variant="outline" onClick={() => setCategoryId("all")}>
                  Search all categories ({matches.length})
                </Button>
              ) : null}
              <Button variant="outline" onClick={clearSearch}>
                Clear search
              </Button>
            </div>
          </div>
        ) : trimmed ? (
          <section
            aria-label="Search results"
            className="border-t border-foreground pt-1"
          >
            <ToolRows
              tools={visible}
              query={trimmed}
              showCategory={!category}
              testIds
            />
          </section>
        ) : category ? (
          <IndexSection
            id={`category-${category.id}`}
            title={category.label}
            summary={category.summary}
          >
            <ToolRows tools={visible} testIds />
          </IndexSection>
        ) : (
          <>
            <IndexSection
              id="popular-tools"
              title="Popular tools"
              summary="Common jobs, one click away."
            >
              <ul className="grid gap-x-7 sm:grid-cols-2 xl:grid-cols-3">
                {POPULAR_TOOLS.map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/${tool.slug}`}
                      data-testid={`popular-tool-${tool.slug}`}
                      className="group -mx-2 block h-full rounded-sm px-2 py-2.5 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="block font-heading text-2xl leading-tight tracking-tight group-hover:underline group-hover:underline-offset-4">
                        {tool.title}
                      </span>
                      <span className="mt-1 block text-sm text-pretty text-muted-foreground">
                        {tool.summary}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </IndexSection>
            {CATEGORIES.map((item) => {
              const tools = matches.filter((tool) => tool.category === item.id);
              if (tools.length === 0) return null;
              return (
                <IndexSection
                  key={item.id}
                  id={`category-${item.id}`}
                  title={item.label}
                  summary={item.summary}
                  action={
                    tools.length > CATEGORY_PREVIEW ? (
                      <button
                        type="button"
                        className={MORE_CLASS}
                        onClick={() => showCategory(item.id)}
                      >
                        All {tools.length}
                        <span className="sr-only"> {item.label}</span> tools
                      </button>
                    ) : null
                  }
                >
                  <ToolRows
                    tools={tools.slice(0, CATEGORY_PREVIEW)}
                    testIds
                  />
                </IndexSection>
              );
            })}
          </>
        )}
      </div>
    </>
  );
}
