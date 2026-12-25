import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/Card";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { getPublishedArticles, getArticleDate } from "@/lib/articles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Actualités",
  alternates: { canonical: "/actualites" },
  description:
    "Publications et décryptage juridique en droit des affaires, transmission et pactes d’associés.",
  keywords: [
    "actualités juridiques",
    "droit des affaires",
    "pacte d'associés",
    "transmission d'entreprise",
  ],
};

export default async function ActualitesPage() {
  const articles = await getPublishedArticles();
  return (
    <Section className="pt-24">
      <Container>
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-ink/70">
              Actualités
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Publications et décryptage juridique
            </h1>
            <p className="text-base leading-relaxed text-ink/80">
              Retrouvez les dernières actualités, décryptages et événements du
              cabinet.
            </p>
          </div>
          {articles.length === 0 && <p className="text-ink/80">Aucune actualité publiée pour le moment.</p>}
          <div className="grid gap-6 md:grid-cols-2">
            {articles.map((article) => (
              <Link
                key={article._id}
                href={`/actualites/${article.slug.current}`}
                className="group block h-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Card className="flex h-full min-h-[220px] flex-col !bg-sand/40 transition-colors hover:!bg-sand/70 md:min-h-[260px]">
                  <p className="text-xs uppercase tracking-[0.2em] text-ink/60">
                    {getArticleDate(article)}
                  </p>
                  <h2 className="mt-4 text-base font-semibold text-ink">
                    {article.title}
                  </h2>
                  <p className="mt-3 text-sm text-ink/80">
                    {article.excerpt}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 self-end pt-4 text-xs uppercase tracking-[0.2em] text-ink/70 transition-colors group-hover:text-ink">
                    Lire l&apos;article
                    <span aria-hidden="true">→</span>
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
