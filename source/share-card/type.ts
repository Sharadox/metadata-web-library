/**
 * A page and what its share card says: its address after the locale and, in the card's language, its title and
 * description (a site's list of its pages, which `pageShareImage` reads).
 */
export interface ShareCardPage {
  /** The path after the locale, for example "/privacy"; "" is the home page. */
  path: string;
  /** The page's title, in the card's language. Without one, the card is the brand's own (the home page's). */
  title?: string;
  /** The page's description, in the card's language, for the card to show where it fits. */
  description?: string;
}
