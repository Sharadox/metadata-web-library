# Changelog

What changed in each version of `@sharadox/metadata-web-library`, newest first.

## 0.12.0

Actions named by their verb: the export path `render-svg` is now `svg-render` (`renderSvg`, `RenderSvg` and `RenderedImage` unchanged); the icon command is `application-icon-build`, and `application-icons` still runs it while sites call it. The deprecated `app-icons` path and command are gone, as 0.10 announced.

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

## 0.8.0

The background alone in three shapes: background-landscape.png (was background.png), background-portrait.png 1080×1920 and background-square.png 1080×1080

## 0.7.0

SOCIAL_IMAGES adds background.png (the background alone) and email-card.png (the landscape headline, 256 by 144, corners rounded 12 px); every image says mark and radius; socialImageScale
