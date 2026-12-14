import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { ToolShell } from "../components/pdf/ToolShell";
import { SiteFooter } from "../components/site/SiteFooter";
import { CATEGORIES, getTool, TOOLS } from "../features/pdf/registry";
import { pageUrl } from "../lib/assets";

export const dynamicParams = false;

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return {
    title: tool.title,
    description: tool.summary,
    alternates: { canonical: pageUrl(`/${tool.slug}`) },
    openGraph: {
      title: `${tool.title} | pdfcmprs`,
      description: tool.summary,
      url: pageUrl(`/${tool.slug}`),
    },
    twitter: {
      title: `${tool.title} | pdfcmprs`,
      description: tool.summary,
    },
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const category = CATEGORIES.find((item) => item.id === tool.category);

  return (
    <div className="relative z-10">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 py-1.5 underline underline-offset-4 transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All tools
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/?category=${tool.category}#catalog`}
            className="py-1.5 underline underline-offset-4 transition-colors hover:text-foreground"
          >
            {category?.label}
          </Link>
        </nav>
        <ToolShell key={tool.slug} slug={tool.slug} />
      </main>
      <SiteFooter />
    </div>
  );
}
