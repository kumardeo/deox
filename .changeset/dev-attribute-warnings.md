---
"pjax-navigate": patch
---

feat: move dev mode to `pjax-navigate/dev`, so production bundles don't include it. Pass `dev: dev()` instead of `dev: true`, and `dev({ styles: true })` instead of `devStyles: true`. Also available as `dist/dev.iife.js` (`PJAX.dev()`)

**Breaking:** the `dev` option takes the result of `dev()` instead of a boolean, and the `devStyles` option is removed

feat: dev mode warns about invalid hand-written attributes: unknown `data-pjax-prefetch` and `data-pjax-history` values, an unknown or missing `pjax:fallback` value, duplicate `data-pjax-persist` ids, empty `data-pjax-persist` on body elements and duplicate `data-pjax-scope` values

fix: `getFallback()` returns `animate` for an unknown or missing `pjax:fallback` value instead of the raw value

fix: when several elements share a `data-pjax-persist` id, only the first is kept, instead of the navigation failing with a `TypeError` (or, without `moveBefore()`, the others being left inside `<html>`)
