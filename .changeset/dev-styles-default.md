---
"pjax-navigate": patch
---

feat: `styles` now defaults to `false`, and client-only style collection is skipped for form submissions

In dev mode, collecting client-only styles loads the next page in a hidden iframe, which doubled every navigation and repeated form submissions as a plain GET request. Set `styles: true` to opt back in.
