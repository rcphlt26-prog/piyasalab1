import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Footer } from "@/components/Footer";
import { guideArticles } from "@/data/guideArticles";
import { AdSlot } from "@/components/AdSlot";
import { editorialConfig } from "@/lib/editorialConfig";
import { createSeoMetadata } from "@/lib/seoMetadata";

function formatGuideDate(value: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function generateStaticParams() {
  return guideArticles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = guideArticles.find((item) => item.slug === slug);
  if (!article) {
    return createSeoMetadata({
      title: "Rehber Bulunamadı",
      description: "Aradığınız finans rehberi bulunamadı.",
      pathname: `/rehber/${encodeURIComponent(slug)}`,
      type: "article",
      noindex: true,
    });
  }
  return createSeoMetadata({
    title: article.frontmatter.title,
    description: article.frontmatter.description,
    pathname: `/rehber/${article.slug}`,
    type: "article",
  });
}

export default async function GuideArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = guideArticles.find((item) => item.slug === slug);
  if (!article) notFound();

  const { frontmatter } = article;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: frontmatter.title,
    description: frontmatter.description,
    author: frontmatter.author
      ? {
          "@type": "Person",
          name: frontmatter.author,
          ...(editorialConfig.authorBio ? { description: editorialConfig.authorBio } : {}),
        }
      : undefined,
    publisher: { "@type": "Organization", name: "VeriAkış" },
    mainEntityOfPage: `https://www.veriakis.com/rehber/${article.slug}`,
    inLanguage: "tr-TR",
    datePublished: frontmatter.datePublished,
    dateModified: frontmatter.dateModified,
  };

  return (
    <main className="app-bg min-h-screen">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <Link href="/rehber" className="app-text-secondary inline-flex items-center gap-2 text-sm hover:text-primary"><ArrowLeft className="h-4 w-4" /> Tüm rehberler</Link>
        <article className="section-card mt-5">
          <header className="app-border mb-7 border-b pb-6">
            <div className="mb-4 flex items-center gap-2 text-primary"><BookOpen className="h-5 w-5" /><span className="text-xs font-semibold">{article.category} · {article.readingTime}</span></div>
            <h1 className="app-text text-3xl font-bold leading-tight sm:text-4xl">{frontmatter.title}</h1>
            <p className="app-text-secondary mt-4 text-base leading-7">{frontmatter.description}</p>
            <div className="app-muted mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
              <p>Yayın tarihi: <time dateTime={frontmatter.datePublished}>{formatGuideDate(frontmatter.datePublished)}</time></p>
              <p>Son güncelleme: <time dateTime={frontmatter.dateModified}>{formatGuideDate(frontmatter.dateModified)}</time></p>
            </div>
            {frontmatter.author ? (
              <div className="app-surface-2 app-border mt-4 rounded-lg border p-3">
                <p className="app-text text-sm font-semibold">Yazar: {frontmatter.author}</p>
                {editorialConfig.authorBio ? <p className="app-text-secondary mt-1 text-sm leading-6">{editorialConfig.authorBio}</p> : null}
              </div>
            ) : null}
          </header>
          <div className="space-y-4">{article.content}</div>
          {frontmatter.sources.length > 0 ? (
            <section aria-labelledby="guide-sources-title" className="app-border mt-8 border-t pt-6">
              <h2 id="guide-sources-title" className="app-text text-lg font-semibold">Kaynaklar</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {frontmatter.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <div className="mt-8">
            <AdSlot label="Inline Rehber İçi" width={728} height={250} className="mx-auto w-full" />
          </div>
          <p className="app-muted app-border mt-8 border-t pt-4 text-xs leading-5">Bu rehber genel bilgilendirme ve eğitim amacıyla hazırlanmıştır. Yatırım tavsiyesi değildir. Piyasa verileri ve koşulları değişebilir.</p>
        </article>
      </div>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </main>
  );
}