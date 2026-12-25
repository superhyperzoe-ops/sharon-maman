import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getPublishedArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getPublishedArticles();
  return [
    { url: `${SITE_URL}/`, lastModified: new Date() },
    { url: `${SITE_URL}/cabinet`, lastModified: new Date() },
    { url: `${SITE_URL}/expertises`, lastModified: new Date() },
    { url: `${SITE_URL}/expertises/droit-des-affaires`, lastModified: new Date() },
    { url: `${SITE_URL}/expertises/transmission-structures-reglementees`, lastModified: new Date() },
    { url: `${SITE_URL}/expertises/droit-commercial`, lastModified: new Date() },
    { url: `${SITE_URL}/expertises/mandataires-sportifs`, lastModified: new Date() },
    { url: `${SITE_URL}/actualites`, lastModified: new Date() },
    ...articles.map((article) => ({
      url: `${SITE_URL}/actualites/${article.slug.current}`,
      ...(article._updatedAt || article.publishedAt ? { lastModified: article._updatedAt || article.publishedAt } : {}),
    })),
    { url: `${SITE_URL}/contact`, lastModified: new Date() },
    { url: `${SITE_URL}/mentions-legales`, lastModified: new Date() },
    { url: `${SITE_URL}/confidentialite`, lastModified: new Date() },
  ];
}
