// Expected values for the e2e tests, read from the message files so no test
// hard codes UI copy. `getDictionary` can't be reused here: its module imports
// "server-only", which throws outside a React server environment.
import {
  getCaseStudySlugs,
  getFeaturedProjects,
  getProjectBySlug,
  type Project,
} from "@/content/projects";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import en from "@/i18n/messages/en.json";
import es from "@/i18n/messages/es.json";

const messages = { en, es } satisfies Record<Locale, Dictionary>;

export function getHome(locale: Locale) {
  const { hero } = messages[locale];
  return {
    projectsCta: hero.projectsCta,
    cvCta: hero.cvCta,
    cvHref: hero.cvHref,
  };
}

export function getHeader(locale: Locale) {
  const { header, localeToggle, themeToggle } = messages[locale];
  return {
    openMenu: header.openMenu,
    switchToEnglish: localeToggle.switchToEnglish,
    switchToSpanish: localeToggle.switchToSpanish,
    // Each label names the theme a click switches to.
    themeLight: themeToggle.light,
    themeDark: themeToggle.dark,
  };
}

export function getContact(locale: Locale) {
  const { form } = messages[locale].contact;
  return {
    submit: form.submitIdle,
    success: form.success,
    defaultError: form.defaultError,
    validation: form.validation,
  };
}

// The first featured project with a case study. Featured guarantees its card
// is on the home, so the test can open it from there. Only `es` is tested.
export function getCaseStudy() {
  const projects = es.projects.items as Project[];
  const [slug] = getCaseStudySlugs(getFeaturedProjects(projects));
  const project = slug ? getProjectBySlug(projects, slug) : undefined;
  if (!project) {
    throw new Error("es.json has no featured project with a case study");
  }
  return {
    slug: project.slug,
    title: project.title,
    // Same accessible name the project card builds for its link.
    cardLinkName: `${project.title} — ${es.projectCard.caseStudyCta}`,
    navLabel: es.caseStudy.nav.ariaLabel,
  };
}
