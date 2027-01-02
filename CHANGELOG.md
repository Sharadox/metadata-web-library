# Changelog

What changed in each version of `@sharadox/metadata-web-library`, newest first.

## 0.14.0

branchAddress reads the deployment through web-library's vercelDeployment (VERCEL_TARGET_ENV first, else VERCEL_ENV), so a local test server given a preview build's target and branch, with no Vercel marker, names the branch's address on pages drawn on request, as the build's prerendered pages do (needs web-library 0.15.0). pageShareImage draws the pages under a catch-all segment last in the path (/documentation/[...module]), however deep, its parameter every part left.

## 0.13.1

Uses the newest development builds (web-library 0.12.1-development.75 and the libraries below it), so the Luis Pires Decor sites install one copy of each.

## 0.13.0

Every page has its own share card, the Next.js way: `pageShareImage` (`route`) gives a page segment's `opengraph-image.tsx` everything it exports (size, type, alt text from the page's title, the languages and dynamic pages to draw at build time, the image with the page's title in each language), and Next.js names it in `og:image` and `twitter:image` itself. `pageMetadata` names no image by default any more (its `image` option stays), and on a Vercel preview points `VERCEL_BRANCH_URL` at the branch's own domain, where Next.js names those files. Unreleased, this replaces the first draft of 0.13.0: `shareCardRoute`, `shareCardPath`, `SHARE_CARD_FOLDER`, `shareCardPagePath` and `shareCardRedirects` (one route serving every card under `/source/share-card/`) are gone, and `share-card` keeps only the type `ShareCardPage`.

## 0.12.0

`branch-address`: every address is the deployment's own branch's (`development.<domain>`, `<feature>.development.<domain>`), never a preview's `*.vercel.app`: page metadata (base, authors, canonical, Open Graph and Twitter), the sitemap, robots and security.txt use it, and page metadata names the locale's `opengraph-image` and `twitter-image` files itself by default.

Actions named by their verb: the export path `render-svg` is now `svg-render` (`renderSvg`, `RenderSvg` and `RenderedImage` unchanged); the icon command is `application-icon-build`, and `application-icons` still runs it while sites call it. The deprecated `app-icons` path and command are gone, as 0.9 announced.

A site's static files live in `public/source/` (served at `/source/…`): `application-icon-build` writes the manifest icons and the profile picture as `public/source/application-icon/192x192.png`, `512x512.png` (also the maskable icon, the same picture) and `index.png` (1080 pixels) instead of `public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` and `profile-picture.png`, and `DEFAULT_ICONS` points there. Sites move their files and redirect the old addresses temporarily.

`pageMetadata`'s `image` describes a static share card file (a brand library's 1200×630 card under `/source/`) as fully as the generated ones: its size and, from its extension, its type, for Open Graph and Twitter alike.

## 0.11.2

internationalization-web-library 0.5: Open Graph locales from its regionalTag (`pt_PT`, `en_US`); sites' `<html lang>` and hreflang are the bare locales.

## 0.11.1

Workflows from git-hub-action-library v0.2.2: npm Trusted Publishing only

## 0.11.0

The email card is drawn at three times the size it is shown at (768 by 432, `display` 256 by 144), so it stays sharp in email signatures on phones and high-density screens.

## 0.10.0

`route`: handlers for the files every site serves (llms.txt, LICENSE.md, security.txt, social images, share images), so each site's route file keeps only its segment settings.

## 0.9.0

`app-icons` is renamed `application-icons` (no abbreviations): `applicationIconFiles`, `ApplicationIconError`, `ApplicationIconFile`, `ApplicationIconOptions`, and the `application-icons` command. The old path, names and command stay until the next minor version.

## 0.8.2

No side effects declared (the package ships no stylesheets), so bundlers drop what isn't used.

## 0.8.1

- Workflows from the shared source (#26)
- Workflows from the shared source (#27)
- Latest Sharadox libraries: internationalization-web-library ^0.2.3, web-library ^0.8.0 (#29)

## 0.8.0

The background alone in three shapes: background-landscape.png (was background.png), background-portrait.png 1080×1920 and background-square.png 1080×1080

## 0.7.0

SOCIAL_IMAGES adds background.png (the background alone) and email-card.png (the landscape headline, 256 by 144, corners rounded 12 px); every image says mark and radius; socialImageScale

## 0.6.0

- Social images (0.6.0) (#17)

## 0.5.0

- App icons on a textured background (0.5.0) (#15)

## 0.4.0

- App icons from one master (0.4.0) (#13)

## 0.3.0

- Share card for sub-pages (0.3.0) (#11)

## 0.2.1

- Examples use the · separator (0.2.1) (#9)

## 0.2.0

- Security policy; shared actions 0.1.6 (third-party actions pinned) (#5)
- llms.txt and security.txt builders, home-screen title, shared separator (0.2.0) (#7)

## 0.1.2

- American English; engines follows the Node.js LTS (#3)

## 0.1.1

- Share images keep the default font when none are given (0.1.1) (#1)

## 0.1.0

- Start metadata-web-library (0.1.0)
