import Link from "next/link";

const SOURCE_URL = "https://github.com/kacigaya/pdfcmprs";
const LINK_CLASS =
  "inline-block py-2 underline-offset-4 transition-colors hover:text-foreground hover:underline";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-foreground pt-2 text-[13px] text-muted-foreground">
        <nav aria-label="Legal" className="flex flex-wrap gap-x-4">
          <Link className={LINK_CLASS} href="/privacy">Privacy</Link>
          <Link className={LINK_CLASS} href="/cookies">Cookies</Link>
          <Link className={LINK_CLASS} href="/terms">Terms</Link>
          <Link className={LINK_CLASS} href="/legal-notice">Legal notice</Link>
        </nav>
        <span className="py-2">Processed client-side. No server upload.</span>
        <span className="py-2">
          {/* AGPL-3.0 section 13: users interacting over a network are offered the source. */}
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASS}
          >
            Source (AGPL-3.0)
          </a>
          {" · "}
          <span translate="no">
            <em className="font-heading italic">pdfcmprs</em>
          </span>{" "}
          · {new Date().getFullYear()}
        </span>
      </div>
    </footer>
  );
}
