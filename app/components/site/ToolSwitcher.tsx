"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { searchTools, type ToolDefinition } from "../../features/pdf/registry";
import { copy, useSettings } from "../../lib/settings";
import { categoryShortLabel, Highlight, POPULAR_TOOLS } from "./ToolCatalog";

export function ToolSwitcher() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [settings, , ready] = useSettings();
  const words = copy(settings.language);
  const trimmed = query.trim();
  const items = useMemo(
    () => (trimmed ? searchTools(trimmed).slice(0, 8) : POPULAR_TOOLS),
    [trimmed],
  );

  function handleOpenChange(next: boolean) {
    const homeSearch = document.getElementById("tool-search");
    if (next && homeSearch) {
      homeSearch.focus();
      return;
    }
    setOpen(next);
    if (!next) setQuery("");
  }

  function openTool(tool: ToolDefinition) {
    handleOpenChange(false);
    router.push(`/${tool.slug}`);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger
        id="tool-switcher-trigger"
        aria-label={words.search}
        aria-keyshortcuts={ready && settings.shortcuts ? "/" : undefined}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "w-8 px-0 text-muted-foreground sm:w-7 md:w-48 md:justify-start md:px-2.5",
        )}
      >
        <Search aria-hidden="true" />
        <span className="hidden flex-1 text-start font-normal md:inline">
          {words.search}
        </span>
        {ready && settings.shortcuts ? (
          <kbd
            aria-hidden="true"
            className="hidden rounded-xs border border-border px-1.5 font-mono text-xs md:inline"
          >
            /
          </kbd>
        ) : null}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-20">
          <Dialog.Popup
            aria-label={words.search}
            className="flex max-h-[min(34rem,calc(100dvh-6rem))] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <Autocomplete.Root
              open
              inline
              items={items}
              value={query}
              onValueChange={setQuery}
              filter={null}
              itemToStringValue={(tool: ToolDefinition) => tool.title}
              autoHighlight="always"
              keepHighlight
            >
              <div className="flex items-center gap-2.5 border-b border-border px-3.5 focus-within:shadow-[inset_0_-2px_0_var(--color-ring)]">
                <Search
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <Autocomplete.Input
                  aria-label={words.search}
                  placeholder={words.search}
                  className="h-12 w-full min-w-0 border-0 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                />
              </div>
              <Dialog.Close className="sr-only">Close</Dialog.Close>
              {items.length > 0 ? (
                <p className="px-3.5 pt-2.5 pb-1 text-[13px] font-medium text-muted-foreground">
                  {trimmed ? "Top matches" : "Popular"}
                </p>
              ) : null}
              <Autocomplete.Empty>
                <p className="px-3.5 py-4 font-heading italic text-muted-foreground">
                  No tool matches “{trimmed}”.
                </p>
              </Autocomplete.Empty>
              <Autocomplete.List className="min-h-0 overflow-y-auto overscroll-contain px-1.5 pb-1.5">
                {(tool: ToolDefinition) => (
                  <Autocomplete.Item
                    key={tool.slug}
                    value={tool}
                    onClick={() => openTool(tool)}
                    className="flex cursor-default items-center justify-between gap-3 rounded-md px-2 py-2 outline-none select-none data-highlighted:bg-muted"
                  >
                    <span className="min-w-0 truncate font-heading text-[17px]">
                      <Highlight text={tool.title} query={trimmed} />
                    </span>
                    <span className="shrink-0 text-[13px] text-muted-foreground">
                      {categoryShortLabel(tool.category)}
                    </span>
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
              <p className="border-t border-border px-3.5 py-2 text-xs text-muted-foreground">
                ↑ ↓ to move · Enter to open · Esc to close
              </p>
            </Autocomplete.Root>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
