// Expected values for the e2e tests, read from the message files so no test
// hard codes UI copy. `getDictionary` can't be reused here: its module imports
// "server-only", which throws outside a React server environment.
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
