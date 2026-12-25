import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { getArticleDate, getCoverUrl, getPublishedArticle } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) return { title: "Article introuvable", robots: { index: false, follow: false } };
  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.excerpt;
  const url = SITE_URL + "/actualites/" + article.slug.current;
  const image = getCoverUrl(article);
  return {
    title,
    description,
    keywords: article.keywords,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url, locale: "fr_FR", ...(image ? { images: [image] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image ? { images: [image] } : {}) },
  };
}

export default async function ActualitePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();
  const cover = getCoverUrl(article);
  const date = getArticleDate(article);

  return (
    <Section className="pt-24 pb-20">
      <Container>
        <div className="space-y-8">
          <div className="space-y-3">
            <Link href="/actualites" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-accent/80 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              ← Retour aux actualités
            </Link>
            <p className="text-xs uppercase tracking-[0.3em] text-ink/60">Actualités{article.category ? " · " + article.category : ""}</p>
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{article.title}</h1>
            {date !== "Article" && <p className="text-sm uppercase tracking-[0.2em] text-ink/60">{date}</p>}
            {article.author && <p className="text-sm text-ink/60">{article.author}</p>}
          </div>
          {cover && (
            <Image src={cover} alt={article.coverImage?.alt || ""} width={article.coverImage?.width || 1200} height={article.coverImage?.height || 675} sizes="(max-width: 768px) 100vw, 1100px" className="max-h-[520px] w-full object-contain" />
          )}
          <ArticleBody blocks={article.body || []} />
        </div>
      </Container>
    </Section>
  );
}
