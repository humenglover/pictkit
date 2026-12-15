import fs from "fs";
import path from "path";
import { marked } from "marked";
import GithubSlugger from "github-slugger";
import { articles, type Article } from "@/data/articles";
import type { Locale } from "@/lib/i18n";

export interface ArticleHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedArticle {
  article: Article;
  html: string;
  headings: ArticleHeading[];
  readingMinutes: number;
}

const CONTENT_DIR = path.join(process.cwd(), "public", "content");

export function getAllArticles(): Article[] {
  return articles;
}

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

/**
 * Reads markdown from public/content/*.md at build time using fs.readFileSync,
 * strips duplicate top-level H1, extracts H2/H3 headings with deterministic IDs,
 * and returns static HTML for zero-client-fetch Server Component rendering.
 */
export function getRenderedArticle(slug: string, lang: Locale): RenderedArticle | null {
  const article = getArticleBySlug(slug);
  if (!article) return null;

  const localizedFile = path.join(CONTENT_DIR, `${slug}${lang === "zh" ? ".zh" : ""}.md`);
  const fallbackFile = path.join(CONTENT_DIR, `${slug}.md`);
  const filePath = fs.existsSync(localizedFile) ? localizedFile : fallbackFile;
  if (!fs.existsSync(filePath)) return null;

  let raw = fs.readFileSync(filePath, "utf-8");
  // Remove leading single H1 if present (page renders H1 from article metadata)
  raw = raw.replace(/^\s*#\s+[^\r\n]+[\r\n]+/, "");

  const headings: ArticleHeading[] = [];
  const slugger = new GithubSlugger();

  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const htmlText = this.parser.parseInline(tokens);
    const plainText = htmlText.replace(/<[^>]+>/g, "").trim();
    const id = slugger.slug(plainText);
    if (depth === 2 || depth === 3) {
      headings.push({ id, text: plainText, level: depth });
    }
    return `<h${depth} id="${id}">${htmlText}</h${depth}>\n`;
  };

  const html = marked.parse(raw, {
    gfm: true,
    breaks: false,
    renderer,
  }) as string;

  const wordCount =
    lang === "zh"
      ? raw.replace(/\s+/g, "").length
      : raw.trim().split(/\s+/).length;
  const readingMinutes = Math.max(2, Math.round(wordCount / (lang === "zh" ? 400 : 220)));

  return {
    article,
    html,
    headings,
    readingMinutes,
  };
}
