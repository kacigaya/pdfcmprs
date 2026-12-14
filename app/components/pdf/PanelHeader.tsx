import type { ReactNode } from "react";

interface PanelHeaderProps {
  title: ReactNode;
  lede?: ReactNode;
}

export function PanelHeader({ title, lede }: PanelHeaderProps) {
  return (
    <header className="mb-6">
      <h1 className="text-balance font-heading text-3xl leading-tight tracking-tight sm:text-4xl [&_em]:italic [&_em]:text-primary">
        {title}
      </h1>
      {lede ? (
        <p className="mt-2 max-w-[52ch] text-pretty font-heading italic leading-normal text-muted-foreground [&_em]:text-primary">
          {lede}
        </p>
      ) : null}
    </header>
  );
}
