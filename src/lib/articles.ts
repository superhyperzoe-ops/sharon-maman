import { cache } from "react";
import legacyArticles from "@/content/legacy-articles.json";

export type TextSpan = {
  _key?: string;
  _type: string;
  text?: string;
  marks?: string[];
};

export type TextBlock = {
  _key?: string;
  _type: string;
  style?: string;
  listItem?: string;
  level?: number;
  children?: TextSpan[];
  markDefs?: { _key: string; _type: string; href?: string }[];
};

export type ArticleSummary = {
  _id: string;
  title: string;
  slug: { current: string };
  excerpt: string;
  category?: string;
  dateLabel?: string;
  publishedAt?: string;
  _updatedAt?: string;
  legacyOrder?: number;
};
export type Article = ArticleSummary & {
  body: TextBlock[];
  author?: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
  coverImage?: { url?: string; alt?: string; width?: number; height?: number };
};

const archive: Article[] = legacyArticles;
const isValidSlug = (slug: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
const baseFields = "_id,title,slug,excerpt,category,dateLabel,publishedAt,_updatedAt,legacyOrder";
const articleFields = baseFields + ',body,author,seoTitle,seoDescription,keywords,coverImage{alt,"url":asset->url,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height}';
const filter = '_type == "article" && defined(slug.current) && defined(title)';

// All CMS reads run on the server. No secret is needed for an intentionally public
// editorial dataset. A read-only token is optional for a private dataset.
export function isCmsEnabled() {
  if (process.env.SANITY_ARTICLES_ENABLED === "false") return false;
  return process.env.SANITY_ARTICLES_ENABLED === "true" || ["preview", "production"].includes(process.env.VERCEL_ENV || "");
}

async function query<T>(groq: string, parameters: Record<string, string> = {}): Promise<T> {
  const projectId = process.env.SANITY_PROJECT_ID || "wgz2ctrz";
  const dataset = process.env.SANITY_DATASET || (process.env.VERCEL_ENV === "preview" ? "test" : "production");
  if (!projectId || !/^[a-z0-9]+$/.test(projectId) || !/^[a-z0-9_-]+$/.test(dataset)) {
    throw new Error("Configuration Sanity incomplète : vérifiez les variables Vercel.");
  }
  const url = new URL("https://" + projectId + ".api.sanity.io/v2025-02-19/data/query/" + dataset);
  url.searchParams.set("query", groq);
  url.searchParams.set("perspective", "published");
  for (const [key, value] of Object.entries(parameters)) {
    url.searchParams.set("$" + key, JSON.stringify(value));
  }
  const token = process.env.SANITY_READ_TOKEN;
  const response = await fetch(url, {
    // No application cache: changes and withdrawals become visible on a new request.
    cache: "no-store",
    headers: token ? { Authorization: "Bearer " + token } : {},
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Impossible de lire les actualités (Sanity HTTP " + response.status + ").");
  const data = (await response.json()) as { result: T; error?: unknown };
  if (data.error || !("result" in data)) throw new Error("Réponse Sanity invalide.");
  return data.result;
}

export const getPublishedArticles = cache(async (): Promise<ArticleSummary[]> => {
  if (!isCmsEnabled()) return archive;
  const result = await query<ArticleSummary[]>(
    "*[" + filter + "] | order(publishedAt desc, legacyOrder asc, _id asc) {" + baseFields + "}",
  );
  return result.filter((article) => isValidSlug(article.slug?.current || "")).sort((a, b) =>
    (b.publishedAt || "").localeCompare(a.publishedAt || "") ||
    (a.legacyOrder ?? Number.MAX_SAFE_INTEGER) - (b.legacyOrder ?? Number.MAX_SAFE_INTEGER) ||
    a._id.localeCompare(b._id),
  );
});

export const getPublishedArticle = cache(async (slug: string): Promise<Article | null> => {
  if (!isValidSlug(slug)) return null;
  if (!isCmsEnabled()) return archive.find((article) => article.slug.current === slug) ?? null;
  return query<Article | null>(
    "*[" + filter + " && slug.current == $slug][0] {" + articleFields + "}",
    { slug },
  );
});

export function getArticleDate(article: ArticleSummary): string {
  if (article.dateLabel) return article.dateLabel;
  if (article.publishedAt) {
    const date = new Date(article.publishedAt + "T12:00:00Z");
    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(date);
    }
  }
  return "Article";
}

export function getCoverUrl(article: Article): string | undefined {
  const value = article.coverImage?.url;
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && url.hostname === "cdn.sanity.io" && url.pathname.startsWith("/images/")) {
      return url.href;
    }
  } catch { /* Invalid or empty cover URL. */ }
}
