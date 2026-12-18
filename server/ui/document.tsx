/**
 * Document — the persistent HTML shell (navbar + `<Frame name="content">`).
 *
 * Client-side, `run()` (bundled from client/mod.ts) hydrates every clientEntry
 * marker and turns clicks on `<a data-rmx-target="content">` into frame swaps
 * instead of full document navigations.
 *
 * The head is where a shared link becomes a card. The hub's main way of
 * reaching anyone is an author posting a profile or game URL somewhere, so
 * what a crawler finds here is the first thing most people read about
 * game-center. Pages supply their own {@link PageMeta}; the ones nobody shares
 * supply none and get the site's name.
 *
 * The navbar wears the arcade marquee rather than the daisyUI theme. It sits
 * directly above the landing page's cabinet, and a light bar over a dark
 * cabinet reads as two unrelated pages stitched together. The body keeps the
 * visitor's theme: everything below this bar except the landing page is a
 * tool, and tools should follow the preference they set.
 */

import { Frame, type Handle } from "@remix-run/component";

import { NavAuth } from "../../client/nav_auth.tsx";
import { routes } from "../routes.ts";
import {
  absoluteUrl,
  type PageMeta,
  pageTitle,
  SITE_NAME,
} from "./page_meta.ts";
import { shareCardSize } from "./share_card_image.ts";

type DocumentProps = {
  initialSrc: string;
  /** Absolute URL of this page, for `og:url` and `rel=canonical`. */
  canonical: string;
  /** What this page says about itself when shared. */
  meta?: PageMeta;
};

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    const { initialSrc, canonical, meta } = handle.props;
    const title = pageTitle(meta);
    const description = meta?.description;
    // A page's own picture is a game's icon or a player's avatar. Pages that
    // have neither — the landing page above all, which is the URL anyone
    // posts about the hub itself — fall back to the card the hub draws for
    // itself. That is not the placeholder this deliberately does not build:
    // it says game-center, not "this game has no icon".
    const own = meta?.image;
    const image = own ?? absoluteUrl(routes.shareCard.href());

    return (
      <html lang="ja">
        <head>
          <meta charset="UTF-8" />
          <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0, interactive-widget=resizes-content"
          />
          <title>{title}</title>
          {description
            ? <meta name="description" content={description} />
            : null}
          <link rel="canonical" href={canonical} />

          <meta property="og:site_name" content={SITE_NAME} />
          <meta property="og:type" content={meta?.type ?? "website"} />
          <meta property="og:title" content={title} />
          <meta property="og:url" content={canonical} />
          {description
            ? <meta property="og:description" content={description} />
            : null}
          {image ? <meta property="og:image" content={image} /> : null}
          {
            /* The hub's own card is drawn at 1.91:1, which is the shape a
              large card wants. A page's own picture is square — an icon or an
              avatar — and a large card would crop it to a ribbon. */
          }
          {own ? null : (
            <meta
              property="og:image:width"
              content={String(shareCardSize.width)}
            />
          )}
          {own ? null : (
            <meta
              property="og:image:height"
              content={String(shareCardSize.height)}
            />
          )}
          {own ? null : <meta property="og:image:alt" content={SITE_NAME} />}
          <meta
            name="twitter:card"
            content={own ? "summary" : "summary_large_image"}
          />

          {
            /* Installable: the manifest and the theme colour the launcher and
              the OS chrome read. `theme_color` is the marquee, because the
              navbar directly under it is. */
          }
          <link rel="manifest" href={routes.webManifest.href()} />
          <meta name="theme-color" content="#161a35" />
          <link rel="apple-touch-icon" href={routes.appIcon.href()} />
          <link rel="icon" href={routes.appIcon.href()} type="image/svg+xml" />

          <script async type="module" src="/mod.js"></script>
          {
            /* One face, for the cabinet's own lettering. Japanese body text
              stays on the system stack, where it is far more readable. */
          }
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossorigin="anonymous"
          />
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=DotGothic16&display=swap"
          />
          <link rel="stylesheet" href="/style.css" />
        </head>
        <body class="min-h-screen bg-base-100 text-base-content">
          <header class="navbar bg-arcade-shell border-b border-white/10">
            <div class="navbar-start min-w-0 flex-1">
              <a
                class="font-dot btn btn-ghost text-arcade-amber text-lg tracking-[0.08em] sm:text-xl"
                href={routes.home.href()}
                data-rmx-target="content"
              >
                GAME CENTER
              </a>
            </div>
            <div class="navbar-end w-auto shrink-0">
              <NavAuth returnTo={routes.me.href()} />
            </div>
          </header>
          <Frame
            name="content"
            src={initialSrc}
            fallback={
              <main class="mx-auto w-full max-w-3xl p-8">
                <p>Loading…</p>
              </main>
            }
          />
        </body>
      </html>
    );
  };
}
