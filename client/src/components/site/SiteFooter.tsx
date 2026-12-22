import { Facebook, Instagram, Linkedin, ArrowUp, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { useLocale } from "@/contexts/LocaleContext";
import { getServices } from "@/data/localizedSiteContent";
import "./site-footer.css";
import { SERVICE_PAGE_SLUGS, SHOP_ENABLED } from "@/siteConfig";

type FooterLink = {
  href: string;
  label: string;
  /** Link kotwicowy (np. /#kontakt) – zwykłe <a>, żeby działał z każdej podstrony. */
  anchor?: boolean;
};

export function SiteFooter() {
  const { locale, getStaticPath, getServicePath } = useLocale();

  /* Linki do podstron usług na każdej stronie – bez nich te podstrony byłyby dostępne tylko z reklam i mapy strony. */
  const agency = !SHOP_ENABLED;
  const allServices = getServices(locale);
  const serviceLinks = SERVICE_PAGE_SLUGS.map((slug) => allServices.find((service) => service.slug === slug))
    .filter((service): service is NonNullable<typeof service> => Boolean(service))
    .map((service) => ({ href: getServicePath(service.slug), label: service.name }));

  const contactHref = `${getStaticPath("home")}#kontakt`;

  const navigationLinks: FooterLink[] = SHOP_ENABLED
    ? [
        { href: getStaticPath("about"), label: locale === "en" ? "About" : "O nas" },
        { href: getStaticPath("services"), label: locale === "en" ? "Services" : "Usługi" },
        { href: getStaticPath("portfolio"), label: "Portfolio" },
        { href: getStaticPath("reviews"), label: locale === "en" ? "Reviews" : "Opinie" },
        { href: getStaticPath("faq"), label: "FAQ" },
        { href: getStaticPath("blog"), label: "Blog" },
        { href: getStaticPath("order"), label: locale === "en" ? "Order a project" : "Zamów projekt" },
      ]
    : [
        // Tryb wizytówki: bez usług, sklepu i zamówień – zamiast tego link do sekcji kontaktu.
        { href: getStaticPath("about"), label: locale === "en" ? "About" : "O nas" },
        { href: getStaticPath("portfolio"), label: "Portfolio" },
        { href: getStaticPath("reviews"), label: locale === "en" ? "Reviews" : "Opinie" },
        { href: getStaticPath("faq"), label: "FAQ" },
        { href: getStaticPath("blog"), label: "Blog" },
        { href: contactHref, label: locale === "en" ? "Get in touch" : agency ? "Napisz do nas" : "Napisz do mnie", anchor: true },
      ];


  const en = locale === "en";
  const socials = [
    { name: "Instagram", Icon: Instagram, href: "https://instagram.com/dative_design" },
    { name: "Facebook", Icon: Facebook, href: "https://facebook.com/DativeDesign" },
    { name: "LinkedIn", Icon: Linkedin, href: "https://www.linkedin.com/in/damian-wilk-456362271/" },
  ];
  return (
    <footer className="dv-footer">
      <div className="container">
        <div className="dv-footer__main">
          <div className="dv-footer__identity">
            <Link href={getStaticPath("home")}><img src="/logo.png" alt="DatiVe Design" /></Link>
            <p>{en ? "Creative agency" : "Agencja kreatywna"}</p>
            <a href="mailto:kontakt@dativedesign.com">kontakt@dativedesign.com</a>
            <a href="tel:+48796106675">+48 796 106 675</a>
            <div className="dv-footer__social">
              {socials.map(({name, Icon, href}) => (
                <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} title={name}>
                  <Icon size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <nav aria-label={en ? "Agency" : "Agencja"}>
            <h2>{en ? "Agency" : "Agencja"}</h2>
            <ul>
              {navigationLinks.map(({href, label, anchor}) => (
                <li key={href}>{anchor ? <a href={href}>{label}</a> : <Link href={href}>{label}</Link>}</li>
              ))}
            </ul>
          </nav>
          <nav className="dv-footer__services" aria-label={en ? "Services" : "Usługi"}>
            <h2>{en ? "Services" : "Usługi"}</h2>
            <ul>
              {serviceLinks.map(({href, label}) => <li key={href}><Link href={href}>{label}</Link></li>)}
            </ul>
          </nav>
        </div>
        <div className="dv-footer__brands">
          <h2>{en ? "Our brands" : "Nasze marki"}</h2>
          <a href="https://drukbanera.pl/">DrukBanera <ArrowUpRight aria-hidden="true" /></a>
          <a href="https://studio.drukbanera.pl/">Studio by DrukBanera <ArrowUpRight aria-hidden="true" /></a>
          <button type="button" className="dv-footer__top" aria-label={en ? "Back to top" : "Wróć na górę"}
            onClick={() => {
              document.querySelector<HTMLElement>("header a")?.focus({ preventScroll: true });
              window.scrollTo({top:0, behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
            }}><ArrowUp size={21}/></button>
        </div>
        <div className="dv-footer__legal">
          <div>
            <span className="dv-footer__copyright">
              © 2025–{new Date().getFullYear()} DatiVe Design.{" "}
              <span>{en ? "All rights reserved." : "Wszelkie prawa zastrzeżone."}</span>
            </span>
            <address>36-100 Świerczów · NIP 8141705913 · REGON 545711992</address>
          </div>
          <Link href={getStaticPath("privacy")}>{en ? "Privacy policy" : "Polityka prywatności"}</Link>
          <button type="button" onClick={() => window.dispatchEvent(new Event("dative:open-consent"))}>
            {en ? "Cookie settings" : "Ustawienia cookies"}
          </button>
        </div>
      </div>
    </footer>
  );
}
