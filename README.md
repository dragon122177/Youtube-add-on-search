# VH Video Finder 0.2.0

English | [Español](README.es.md)

Lightweight Firefox 140+ extension. English/Spanish UI with automatic browser-language detection and a persistent manual switch. No API key, external services, extension telemetry or runtime dependencies.

## Install temporarily
Download repository ZIP, extract, open `about:debugging#/runtime/this-firefox`, select Load Temporary Add-on, then `manifest.json`. Pin the extension. Standard Firefox needs Mozilla signing for persistent installation; no signed XPI yet.

## Features
- Keywords, exact phrases, required/excluded words, year/month/date range (same start/end for one day).
- Up to five channels per search; separate source tabs; include/exclude channels and permanent blacklist.
- Separate results explorer with chronological, views and duration ordering; numeric filters, videos/Shorts/live, explicit unknown-value option.
- Forgotten videos preset (2008–2015, at most 1,000 views), 30 saved searches, 30 history entries, CSV/JSON export.
- Focus mode hides recognized shelves only in extension-created source tabs; no recommendations in the explorer.
- Open a source tab and scroll manually to load more results; at most 500 video IDs per source, deduplicated across sources.

## Limits and privacy
YouTube still supplies and may personalize results. Date operators can be ignored; relative dates and abbreviated view counts are approximate. Exact dates are checked only if available. Unknown numeric data is excluded when bounds are active unless explicitly included. Only detected renderers and English/Spanish metadata are supported; live status depends on badges. No exhaustive index, subscriber count filter, global feed suppression or automatic scrolling. Source tabs may need activation to load. Closing original explorer ends collection; results stored in session storage, preferences/history/blacklist locally. No browser history access. YouTube receives search queries.

## Verification
Run `node --test tests/*.test.js`. Manual testing in Firefox against live YouTube (both languages, multiple channels, scrolling, filters, export) and Mozilla signing still pending.
