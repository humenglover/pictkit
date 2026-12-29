import Link from "next/link";
import { getDictionary, localizePath, SITE_URL, type Locale } from "@/lib/i18n";
import { getToolBySlug, type ToolCatalogEntry } from "@/config/toolCatalog";
import {
  JsonLd,
  buildWebApplicationJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/components/seo/JsonLd";

interface ArticleLocaleData {
  introTitle?: string;
  introDesc?: string;
  badges?: string[];
  principle?: string;
  howToUse?: string;
  steps?: Array<{ title: string; desc: string }>;
  whatIs?: string;
  whatIsDesc1?: string;
  whatIsDesc2?: string;
  features?: Array<{ title: string; desc: string }>;
}

interface SeoEntryData {
  title: string;
  h1?: string;
  description: string;
}

export function ToolPageShell({
  lang,
  slug,
  children,
}: {
  lang: Locale;
  slug: string;
  children: React.ReactNode;
}) {
  const entry = getToolBySlug(slug);
  if (!entry) return <>{children}</>;

  const dict = getDictionary(lang);
  const lp = (p: string) => localizePath(lang, p);
  const toolNames = dict.tools as Record<string, string>;
  const toolDescs = dict.desc as Record<string, string>;
  const seoMap = dict.seo as Record<string, SeoEntryData>;
  const pagesMap = dict.pages as Record<string, { title?: string; article?: ArticleLocaleData }>;

  const seo = seoMap[entry.seoKey];
  const pageData = pagesMap[entry.pageLocaleKey];
  const article = pageData?.article;
  const displayName = toolNames[entry.toolKey] || pageData?.title || entry.slug;
  const h1Text = seo?.h1 || displayName;
  const seoTitle = seo?.title?.includes("PictKit")
    ? seo.title
    : `${seo?.title || displayName} | PictKit`;
  const seoDesc = seo?.description || toolDescs[entry.toolKey] || "";

  const relatedTools: ToolCatalogEntry[] = entry.relatedSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is ToolCatalogEntry => Boolean(t));

  const faqItems: Array<{ question: string; answer: string }> = [];
  if (article?.whatIs && article?.whatIsDesc1) {
    faqItems.push({
      question: article.whatIs,
      answer: [article.whatIsDesc1, article.whatIsDesc2].filter(Boolean).join(" "),
    });
  }
  if (Array.isArray(article?.features)) {
    for (const f of article.features.slice(0, 4)) {
      if (f.title && f.desc) {
        faqItems.push({ question: f.title, answer: f.desc });
      }
    }
  }
  if (article?.principle) {
    faqItems.push({
      question:
        lang === "zh"
          ? `${displayName}会上传我的图片到服务器吗？`
          : `Does ${displayName} upload my images to a server?`,
      answer: article.principle,
    });
  }

  // Truthful FAQ notes for consolidated/retired tool search intents
  const migrationFaqMap: Record<string, { zh: { q: string; a: string }; en: { q: string; a: string } }> = {
    "compress-image": {
      zh: {
        q: "可以直接用来做图片格式转换（如 PNG 转 JPG、JPG 转 WebP）吗？",
        a: "可以。在输出格式中选择 JPG、PNG 或 WebP，即可在压缩体积的同时完成 PNG 转 JPG、JPG 转 WebP、WebP 转 PNG/JPG 互转。如需制作网站 ICO 图标请使用 Favicon 生成器，如需矢量 SVG 转 PNG 请使用 SVG 编辑器。",
      },
      en: {
        q: "Can I use this tool for image format conversion (PNG to JPG, JPG to WebP)?",
        a: "Yes. Pick JPG, PNG, or WebP as the output format to convert between PNG, JPG, and WebP while reducing file size. For ICO icons use our Favicon Generator, and for vector SVG to PNG use our SVG Editor.",
      },
    },
    "color-adjust": {
      zh: {
        q: "如何用图片调色实现黑白滤镜或复古胶片色调？",
        a: "将饱和度拉至最低即可获得纯净黑白照片，配合对比度与曝光微调层次；想调出复古胶片暖调，可适度提高色温、微降饱和度并轻调高光阴影。本工具专注可控参数调色，不提供会损失细节的破坏性花哨特效。",
      },
      en: {
        q: "Can I create black-and-white or vintage film filter looks here?",
        a: "Yes. Lower saturation all the way for clean black-and-white tones and refine contrast, or warm up color temperature with slightly reduced saturation and softer highlights for a subtle vintage film look.",
      },
    },
    "annotate-image": {
      zh: {
        q: "可以用图片标注工具给图片加字、制作简易表情包吗？",
        a: "可以。选择「文字」工具即可在画面任意位置添加自定义字号、颜色与加粗的配文，用来制作带字表情包或梗图。如果需要更复杂的动态 GIF 表情包制作，建议使用专门的视频/GIF 剪辑软件。",
      },
      en: {
        q: "Can I add bold text captions to make simple memes?",
        a: "Yes. Select the Text tool to place custom bold captions in any color and size on screenshots or photos for quick static memes. Animated GIF memes require a dedicated GIF editor.",
      },
    },
    "rounded-border": {
      zh: {
        q: "支持制作极简相框或拍立得留白边框吗？",
        a: "支持。通过设置外留白宽度、纯白或深色底色、自定义边框线与柔和阴影，可快速制作极简画廊相框或拍立得风格留白卡片。本工具主打干净可控的几何留白，不含花哨卡通贴纸相框模板。",
      },
      en: {
        q: "Can I make minimalist photo frames or Polaroid-style borders?",
        a: "Yes. Combine outer padding, white or dark canvas backgrounds, clean border strokes, and subtle drop shadows to frame photos cleanly. Decorative sticker templates are intentionally omitted to keep layouts timeless.",
      },
    },
  };
  const extraFaq = migrationFaqMap[entry.slug]?.[lang];
  if (extraFaq) {
    faqItems.push({ question: extraFaq.q, answer: extraFaq.a });
  }

  return (
    <div className="relative w-full flex-1 flex flex-col min-h-0 bg-bg-base overflow-hidden">
      <JsonLd
        id="json-ld-webapp"
        data={buildWebApplicationJsonLd({
          lang,
          path: `/${entry.slug}`,
          name: seoTitle,
          description: seoDesc,
        })}
      />
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: lang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          { name: h1Text, url: `${SITE_URL}${lp(`/${entry.slug}`)}` },
        ])}
      />
      {faqItems.length > 0 && (
        <JsonLd id="json-ld-faq" data={buildFaqJsonLd(faqItems)} />
      )}

      {/* Lightweight semantic SSR SEO outline (single H1, zero SVG/class bloat) */}
      <article className="sr-only">
        <nav aria-label="Breadcrumb">
          <Link href={lp("")} prefetch={false}>
            {lang === "zh" ? "首页" : "Home"}
          </Link>
          <span> / </span>
          <span>{h1Text}</span>
        </nav>

        <h1>{h1Text}</h1>
        <p>{seoDesc}</p>

        {article?.introTitle && (
          <section>
            <h2>{article.introTitle}</h2>
            {article.introDesc && <p>{article.introDesc}</p>}
            {article.principle && <p>{article.principle}</p>}
          </section>
        )}

        {article?.howToUse && Array.isArray(article.steps) && article.steps.length > 0 && (
          <section>
            <h2>{article.howToUse}</h2>
            {article.steps.map((step, idx) => (
              <div key={idx}>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </section>
        )}

        {article?.whatIs && Array.isArray(article.features) && article.features.length > 0 && (
          <section>
            <h2>{article.whatIs}</h2>
            {article.features.map((feature, idx) => (
              <div key={idx}>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            ))}
          </section>
        )}

        {relatedTools.length > 0 && (
          <section>
            <h2>{lang === "zh" ? "相关图片处理工具" : "Related Image Tools"}</h2>
            <ul>
              {relatedTools.map((rel) => (
                <li key={rel.slug}>
                  <Link href={lp(`/${rel.slug}`)} prefetch={false}>
                    {toolNames[rel.toolKey]}
                  </Link>
                  <span> - {toolDescs[rel.toolKey]}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      <div className="pk-studio relative w-full flex-1 flex flex-col min-h-0 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
