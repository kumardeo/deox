---
"pjax-navigate": patch
---

Sync with Astro's `ClientRouter` (main):

- Record scroll positions when a history entry is left (kept in `sessionStorage`), instead of writing `history.state` on every scroll; use the browser's native scroll restoration on full reloads and cross-document returns
- Avoid an unhandled `AbortError` rejection when skipping a running view transition
- Keep nested `data-pjax-persist` elements inside their matched persisted parent
- Fix prefetch crashing when `navigator.connection` is `null` (e.g. Samsung Internet)
- Fix `prefetch: true` not prefetching all links on hover
- Prefetch links that are added to the page dynamically
- Swallow network errors of fallback `fetch` prefetches
