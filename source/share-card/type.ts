/** A page that has its own share card: its address after the locale, and what the card says. */
export interface ShareCardPage {
  /** The path after the locale, for example "/privacy"; "" is the home page. */
  path: string;
  /** The page's title, in the card's language. Without one, the card is the brand's own (the home page's). */
  title?: string;
  /** The page's description, in the card's language, for the card to show where it fits. */
  description?: string;
}

/** A site's languages, as `defineLocales` gives them. */
export interface ShareCardLocales {
  staticParams(): { locale: string }[];
}

/** A temporary redirect, as `next.config`'s `redirects()` takes it. */
export interface ShareCardRedirect {
  source: string;
  destination: string;
  permanent: false;
}
