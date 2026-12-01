# VH Video Finder 0.7.0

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

## 0.3.0
- Compact advanced search next to the YouTube search bar; uses current query and opens the same sorted explorer. Full filters remain available via the Firefox icon or More filters.
- One shared language preference (English, Spanish or browser language), synchronized across open extension views and YouTube panels via storage events. The underlying YouTube UI/video text is not translated.
- Improved English/Spanish publication-date parsing, including combined metadata, streamed labels and exact dates where provided. Newest/oldest sort uses normalized timestamps, unknown dates always last. Original labels and approximate calendar dates are shown together. Source tabs explicitly retain native YouTube order; use Open sorted results to return to the explorer.
- Regression checks for 4 years vs 8 months, unknown dates, duplicate metadata and language parity. Live Firefox/YouTube validation remains pending.

## 0.4.0
- Quick calendar presets, rolling 2/5 years and manual ranges. Approximate dates are kept only when their estimated age interval overlaps the requested range; unknown dates excluded by default when a date range is active.
- Editable channel blacklist (exact names, handles or channel URLs), hides recognized cards on ordinary YouTube pages and in the explorer. Does not block visiting a channel or watching a video; undetected channel metadata can prevent hiding.
- Likes sorting and CSV/JSON export. Explicit Load likes requests at most 10 public YouTube watch pages per click, without account credentials; no playback or liking actions. Counts are only available if recognized in public page data; missing values stay unknown and sort last. Adds explicit host permission for YouTube only. No API key. Live compatibility not verified.

## 0.5.0
- Redesigned explorer: query and date summary, compact controls, coverage indicators, 40 results per page, local title/channel filter, undo channel block and a new-search shortcut.
- Load more activates the selected source and scrolls once; closing source tabs is explicit and only closes tabs still showing the original search. Collected results remain available until the explorer closes. No automatic scrolling loop or automatic tab closure.
- The former likes request now attempts to read exact publication date, views, duration and likes from public watch-page data, with 10 requests per click and retry for unavailable pages. Results excluded due to unknown dates can also be checked. No new permissions. Public data may be unavailable or change; live Firefox verification remains pending.

Upload dates are explicitly labeled when publication dates are unavailable.

## 0.5.1 — maintenance
- Preserve previously collected results across source reloads, serialize session writes and cleanup, and stop collection when the explorer is gone. Avoid activating a source tab that has navigated away. No extra permissions.
- Preserve case-sensitive channel IDs, normalize handles and URLs, and avoid duplicate blacklist aliases of the same textual key. Retry partially missing public metadata without deleting already recovered fields. Browser integration still requires manual testing.

- Regression tests exercise concurrent row updates, source reloads, navigation and session cleanup using a mocked browser API.

## 0.6.0 — recovery and safety
- Explicitly save up to five local result snapshots (first 500 collected unique videos per snapshot; bounded total storage, no silent eviction). Open them from Saved results after browser restart. Saved copies use original query filters and have no live source tabs. Delete copies individually. Search terms and metadata are stored locally only when saved.
- Cancel public metadata requests; stop on HTTP 429/503, limit individual response size to 5 MB, and preserve higher-quality dates and likes. No extra permissions or runtime dependencies.
- Source focus changes avoid redundant DOM attribute writes. Live Firefox validation remains required.

- Explorer controls and local filter survive page refresh within the active browser session. Saved result snapshots explicitly report truncation. Run `npm test` with Node.js 20+ (no install needed).

## 0.7.0 — visual search
- Grid and list layouts with lazy YouTube thumbnails and duration overlays, shared across the explorer and YouTube source view. Missing images degrade to a neutral placeholder. Thumbnail requests go to YouTube's image CDN (`i.ytimg.com`), with no referrer; no new extension host permissions.
- A single-channel/normal search from the YouTube toolbar opens the source tab with an embedded sorted panel above native results. A separate explorer is still created in the background, and remains the complete multi-channel/metadata/archive interface. Multi-channel searches open the separate explorer. The embedded view only displays collected rows of its current source; scroll native results to collect more. It does not modify native ordering. Toggle via Sorted view here / Hide sorted view. Live Firefox/YouTube integration remains unverified.

## 0.8.0 — integrated controls
- Complete dates/likes, cancel, save collected results, filter titles/channels and include unknown dates directly in YouTube. Metadata requests share the existing per-run lock and source authorization, and only request collected IDs. No automatic fetch loop.
- Pause/resume the persistent blacklist across all extension views and native YouTube cards, without deleting entries. Undo the last inline channel block. Pause persists until resumed. No new permissions. Live browser validation remains pending.
