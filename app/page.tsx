import { Navbar } from "@/components/site/navbar";
import { SiteFooter } from "./components/site/SiteFooter";
import { ToolCatalog } from "./components/site/ToolCatalog";
import { TOOLS } from "./features/pdf/registry";

export default function HomePage() {
  return (
    <div className="relative z-10">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 pt-12 pb-16 sm:px-6">
        <section className="animate-rise-in">
          <h1 className="max-w-[22ch] text-balance font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            PDF tools that stay{" "}
            <em className="italic text-primary">on your device</em>
          </h1>
          <p className="mt-3 max-w-[52ch] text-pretty font-heading italic text-lg leading-normal text-muted-foreground">
            {TOOLS.length} tools to compress, merge, split, convert, and sign
            PDFs right in your browser. Your files never leave your machine.
          </p>
        </section>

        <ToolCatalog />
      </main>
      <SiteFooter />
    </div>
  );
}
