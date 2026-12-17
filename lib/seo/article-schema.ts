import { ORGANIZATION_ID } from "./structured-data";
import {type BlogPost } from "@/content/blog/types";

const SITE_URL = "https://goldenpalmeraglobal.com";

export function createArticleJsonLd(article: BlogPost) {
  const articleUrl = `${SITE_URL}/blog/${encodeURIComponent(article.slug)}`;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${articleUrl}#article`,
    headline: article.title,

    ...(article.excerpt && {
      description: article.excerpt,
    }),

    ...(article.coverImage && {
      image: article.coverImage,
    }),

    ...(article.category && {
      category: article.category,
    }),

    ...(article.publishedAt && {
      datePublished: article.publishedAt,
    }),

    author: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: article.author?.name,
    },

    publisher: {
      "@id": ORGANIZATION_ID,
    },

    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },

    inLanguage: "en-NG",
  };
}
