import { SERVICE_PAGE_SLUGS } from "@/siteConfig";
import type { Locale } from "@/lib/localeRoutes";
import { polishDeep } from "@/lib/typography";
import {
  blogPosts as blogPostsRaw,
  companyStats as companyStatsRaw,
  faqs as faqsRaw,
  projects as projectsRaw,
  services as servicesRaw,
  testimonials as testimonialsRaw,
} from "./siteContent";
import {
  blogPostsEn,
  companyStatsEn,
  faqsEn,
  projectsEn,
  servicesEn,
  testimonialsEn,
} from "./siteContentEn";

/* Polskie treści z twardymi spacjami (jednoliterowe spójniki, półpauzy) – liczone raz przy starcie. */
const services = polishDeep(servicesRaw);
const projects = polishDeep(projectsRaw);
const testimonials = polishDeep(testimonialsRaw);
const faqs = polishDeep(faqsRaw);
const blogPosts = polishDeep(blogPostsRaw);
const companyStats = polishDeep(companyStatsRaw);

export function getCompanyStats(locale: Locale) {
  return locale === "en" ? companyStatsEn : companyStats;
}

export function getServices(locale: Locale) {
  return (locale === "en" ? servicesEn : services).map(service =>
    SERVICE_PAGE_SLUGS.some(slug => slug === service.slug)
      ? { ...service, coverImage: "/concepts/" + service.slug + ".webp" }
      : service
  );
}

export function getServiceBySlugLocalized(locale: Locale, slug: string) {
  return getServices(locale).find((service) => service.slug === slug);
}

export function getFeaturedServicesLocalized(locale: Locale) {
  return getServices(locale).filter((service) => service.featured);
}

export function getProjects(locale: Locale) {
  return locale === "en" ? projectsEn : projects;
}

export function getHomepageProjectsLocalized(locale: Locale) {
  return getProjects(locale).slice(0, 6);
}

export function getProjectBySlugLocalized(locale: Locale, slug: string) {
  return getProjects(locale).find((project) => project.slug === slug);
}

export function getRelatedProjectsLocalized(locale: Locale, projectSlugs: string[]) {
  return getProjects(locale).filter((project) => projectSlugs.includes(project.slug));
}

export function getTestimonials(locale: Locale) {
  return locale === "en" ? testimonialsEn : testimonials;
}

export function getFaqs(locale: Locale) {
  return locale === "en" ? faqsEn : faqs;
}

export function getBlogPosts(locale: Locale) {
  return locale === "en" ? blogPostsEn : blogPosts;
}

export function getBlogPostBySlugLocalized(locale: Locale, slug: string) {
  return getBlogPosts(locale).find((post) => post.slug === slug);
}
