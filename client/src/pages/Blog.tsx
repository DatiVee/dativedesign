import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { ConceptPage, PageCta, PageHero } from "@/components/concept/ConceptPage";
import { SelectionFrame } from "@/components/concept/SelectionFrame";
import { useLocale } from "@/contexts/LocaleContext";
import { getBlogPosts } from "@/data/localizedSiteContent";
import { usePageMeta } from "@/hooks/usePageMeta";
import { getStaticPageMeta } from "@/seo/pageMeta";

/* Wszystkie wpisy mają tę samą grafikę, więc lista jest czysto typograficzna – bez powtarzanych miniatur. */
export default function Blog() {
  const { locale, getBlogPostPath, getStaticPath } = useLocale();
  const blogPosts = getBlogPosts(locale);
  const formatter = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const meta = getStaticPageMeta("blog", locale);
  usePageMeta(meta.title, meta.description, { locale, path: getStaticPath("blog") });

  const t =
    locale === "en"
      ? {
          title: "Articles about",
          accent: "brands and design.",
          lede: "Practical reads that answer the questions clients ask most – and help you get more out of your brand.",
          latest: "Latest",
          read: "Read article",
        }
      : {
          title: "Artykuły o marce",
          accent: "i projektowaniu.",
          lede: "Praktyczne teksty, które odpowiadają na najczęstsze pytania klientów – i pomagają wycisnąć więcej z marki.",
          latest: "Najnowszy",
          read: "Czytaj artykuł",
        };

  return (
    <ConceptPage>
      <PageHero kicker="Blog" title={t.title} accent={t.accent} lede={t.lede} />

      <section className="c-section c-section--tight">
        <div className="container">
          <ol className="c-postlist">
            {blogPosts.map((post, index) => (
              <li key={post.slug}>
                <Link href={getBlogPostPath(post.slug)} className="c-postrow">
                  <SelectionFrame />
                  <div className="c-postrow__meta">
                    <b>{post.category}</b>
                    <time dateTime={post.publishedAt}>{formatter.format(new Date(post.publishedAt))}</time>
                    <span>{post.readTime}</span>
                    {index === 0 ? <span className="c-postrow__badge">{t.latest}</span> : null}
                  </div>
                  <div className="c-postrow__body">
                    <h2 className="c-h c-h--sub">{post.title}</h2>
                    <p className="c-lede">{post.excerpt}</p>
                  </div>
                  <span className="c-postrow__cta">
                    <span className="sr-only">{t.read}</span>
                    <ArrowUpRight size={22} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <PageCta />
    </ConceptPage>
  );
}
