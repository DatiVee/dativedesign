import type { BlogPost, Project, Service } from "@/data/siteContent";
import type { Locale } from "@/lib/localeRoutes";
import { SHOP_ENABLED } from "@/siteConfig";

/*
 * Jedno źródło tytułów i opisów stron.
 * Korzystają z niego strony (usePageMeta – zmiana w przeglądarce) i skrypt scripts/prerender.ts,
 * który przy budowaniu zapisuje osobny HTML dla każdej podstrony z właściwym <title>, opisem,
 * canonical i hreflang. Dzięki temu wyszukiwarka i podglądy linków (Facebook, Messenger)
 * widzą poprawne dane bez uruchamiania JavaScriptu.
 * Ten plik nie może używać window ani Reacta – działa też w Node podczas budowania.
 */

export type PageMeta = {
  title: string;
  description: string;
};

export type StaticMetaKey = "home" | "about" | "portfolio" | "reviews" | "faq" | "blog" | "privacy";

export const STATIC_PAGE_META: Record<StaticMetaKey, Record<Locale, PageMeta>> = {
  home: {
    pl: {
      title: "DatiVe Design | Agencja kreatywna",
      description:
        "DatiVe Design to agencja kreatywna, do której należą DrukBanera i Studio by DrukBanera. Projektujemy logo, identyfikacje wizualne, etykiety i materiały reklamowe.",
    },
    en: {
      title: "DatiVe Design | Creative agency",
      description:
        "DatiVe Design is a creative agency behind DrukBanera and Studio by DrukBanera. We design logos, visual identities, labels and advertising materials.",
    },
  },
  about: {
    pl: {
      title: "O nas | DatiVe Design",
      description:
        "Poznaj DatiVe Design, proces pracy, podejście do projektów i powody, dla których klienci wybierają bezpośrednią współpracę bez pośredników.",
    },
    en: {
      title: "About | DatiVe Design",
      description:
        "Meet DatiVe Design, learn about the process, the design approach and why clients choose direct collaboration without middlemen.",
    },
  },
  portfolio: {
    pl: {
      title: "Portfolio | DatiVe Design",
      description:
        "Portfolio DatiVe Design: branding, wizytówki, social media i banery – realizacje z opisem celu i efektu.",
    },
    en: {
      title: "Portfolio | DatiVe Design",
      description:
        "DatiVe Design portfolio: branding, business cards, social media and banners – case studies with the goal and the result.",
    },
  },
  reviews: {
    pl: {
      title: "Opinie klientów | DatiVe Design",
      description:
        "Poznaj opinie klientów DatiVe Design po współpracy przy brandingu, logo, druku, social media i materiałach reklamowych.",
    },
    en: {
      title: "Client reviews | DatiVe Design",
      description:
        "Read client feedback after working with DatiVe Design on branding, logo design, print, social media and promotional graphics.",
    },
  },
  faq: {
    pl: {
      title: "FAQ | DatiVe Design",
      description: SHOP_ENABLED
        ? "Najczęstsze pytania o współpracę z DatiVe Design: czas realizacji, poprawki, płatności, prawa autorskie, pliki końcowe i proces po zakupie."
        : "Najczęstsze pytania o współpracę z DatiVe Design: czas realizacji, poprawki, prawa autorskie, pliki końcowe i przebieg współpracy.",
    },
    en: {
      title: "FAQ | DatiVe Design",
      description: SHOP_ENABLED
        ? "Frequently asked questions about working with DatiVe Design: delivery time, revisions, payments, rights, files and the post-purchase process."
        : "Frequently asked questions about working with DatiVe Design: delivery time, revisions, rights, final files and how the collaboration works.",
    },
  },
  blog: {
    pl: {
      title: "Blog | DatiVe Design",
      description:
        "Blog DatiVe Design: praktyczne artykuły o logo, brandingu, identyfikacji wizualnej, wizytówkach i przygotowaniu firmy do projektu graficznego.",
    },
    en: {
      title: "Blog | DatiVe Design",
      description:
        "The DatiVe Design blog: practical articles about logo design, branding, visual identity, business cards and preparing your company for a design project.",
    },
  },
  privacy: {
    pl: {
      title: "Polityka prywatności | DatiVe Design",
      description:
        "Jak DatiVe Design przetwarza dane osobowe i używa plików cookies: administrator, cele, odbiorcy, okres przechowywania i Twoje prawa.",
    },
    en: {
      title: "Privacy policy | DatiVe Design",
      description:
        "How DatiVe Design processes personal data and uses cookies: controller, purposes, recipients, retention and your rights.",
    },
  },
};

export function getStaticPageMeta(key: StaticMetaKey, locale: Locale): PageMeta {
  return STATIC_PAGE_META[key][locale];
}

/** Podstrona usługi w trybie wizytówki (ServiceLanding). */
export function getServicePageMeta(service: Service, locale: Locale): PageMeta {
  const suffix = locale === "en" ? "graphic design studio" : "Rzeszów, Kolbuszowa i cała Polska";
  return {
    title: `${service.name} – ${suffix} | DatiVe Design`,
    description: service.shortDescription,
  };
}

export function getProjectPageMeta(project: Project): PageMeta {
  return {
    title: `${project.title} | Portfolio DatiVe Design`,
    description: project.summary,
  };
}

export function getBlogPostPageMeta(post: BlogPost): PageMeta {
  return {
    title: `${post.title} | Blog DatiVe Design`,
    description: post.excerpt,
  };
}
