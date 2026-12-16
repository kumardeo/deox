# pjax-navigate

## 0.0.7

### Patch Changes

- [#70](https://github.com/kumardeo/deox/pull/70) [`47aa6fc`](https://github.com/kumardeo/deox/commit/47aa6fc8a93d745175a3346f7a77dc60b9a8e4ef) Thanks [@kumardeo](https://github.com/kumardeo)! - Rename the `data-pjax-transition` attribute on `<html>` to `data-pjax-direction`, since it holds the navigation's direction (`forward`, `back` or a custom one). Update CSS that selects `html[data-pjax-transition=...]`, and regenerate CSS made with an older `transitionCSS()`.

## 0.0.6

### Patch Changes

- [#68](https://github.com/kumardeo/deox/pull/68) [`9839c2e`](https://github.com/kumardeo/deox/commit/9839c2e780ff3dec3b1cb6be58c83e7dcee84adb) Thanks [@kumardeo](https://github.com/kumardeo)! - fix: when `initializeNavigator()` is called before the page is parsed, e.g. from a classic `<script>` in `<head>` with the IIFE build, wait for `DOMContentLoaded` before setting up, as a module script would. Before, setting up prefetching threw because `<body>` did not exist yet, and scripts in `<body>` were not marked as executed, so they ran again on the next navigation
  
  fix: prefetching links with the `hover` strategy on keyboard focus kept working only until the first navigation, as the focus listeners were on the replaced `<body>`

## 0.0.5

### Patch Changes

- [#62](https://github.com/kumardeo/deox/pull/62) [`7e390bd`](https://github.com/kumardeo/deox/commit/7e390bde054a855296e1452f7f28b5a57c6614ab) Thanks [@kumardeo](https://github.com/kumardeo)! - feat: expose more of the API
  
  - `prefetch` option now also accepts an object with `all`, `strategy` and `prerender`
  - Export `prefetch()` to prefetch a URL from code
  - Export `supportsViewTransitions()`, `transitionEnabledOnThisPage()` and `getFallback()`
  - Stop exporting the internal `Navigation` and `Transition` types
  - **Breaking:** the `fetch` option is now called as `fetch(url, init, context)`. `init` is a plain `RequestInit`, and `context` describes the request: `{ trigger: "prefetch" }`, or `{ trigger: "navigation", source, navigationType, direction, sourceElement, info }` where `source` is `"link"`, `"form"`, `"history"` or `"api"`. The `trigger` field is no longer part of the second argument, and the `FetchOptions` type is replaced by `FetchContext`
  - **Breaking:** rename the `styles` option to `devStyles`, as it only applies in dev mode
  - **Breaking:** rename the `NavigatorOptions` type to `InitializeNavigatorOptions`, so it is not confused with `NavigateOptions`
  - Export the options type of `prefetch()` as `PrefetchUrlOptions`

- [#67](https://github.com/kumardeo/deox/pull/67) [`df316c7`](https://github.com/kumardeo/deox/commit/df316c702a03cab17ca17014817f39177af839eb) Thanks [@kumardeo](https://github.com/kumardeo)! - feat: move dev mode to `pjax-navigate/dev`, so production bundles don't include it. Pass `dev: dev()` instead of `dev: true`, and `dev({ styles: true })` instead of `devStyles: true`. Also available as `dist/dev.iife.js` (`PJAX.dev()`)
  
  **Breaking:** the `dev` option takes the result of `dev()` instead of a boolean, and the `devStyles` option is removed
  
  feat: dev mode warns about invalid hand-written attributes: unknown `data-pjax-prefetch` and `data-pjax-history` values, an unknown or missing `pjax:fallback` value, duplicate `data-pjax-persist` ids, empty `data-pjax-persist` on body elements and duplicate `data-pjax-scope` values
  
  fix: `getFallback()` returns `animate` for an unknown or missing `pjax:fallback` value instead of the raw value
  
  fix: when several elements share a `data-pjax-persist` id, only the first is kept, instead of the navigation failing with a `TypeError` (or, without `moveBefore()`, the others being left inside `<html>`)

- [#61](https://github.com/kumardeo/deox/pull/61) [`d82c58c`](https://github.com/kumardeo/deox/commit/d82c58c69bcea5440b87fd593e46aa1e3be2123d) Thanks [@kumardeo](https://github.com/kumardeo)! - feat: `styles` now defaults to `false`, and client-only style collection is skipped for form submissions
  
  In dev mode, collecting client-only styles loads the next page in a hidden iframe, which doubled every navigation and repeated form submissions as a plain GET request. Set `styles: true` to opt back in.

- [#66](https://github.com/kumardeo/deox/pull/66) [`30380ec`](https://github.com/kumardeo/deox/commit/30380ec69a6c8dbff26328b59f3b82a9398b6262) Thanks [@kumardeo](https://github.com/kumardeo)! - fix: escape attribute values put into CSS selectors, so a `"` or `\` in a `data-pjax-persist` id or a stylesheet or font `href` no longer makes a navigation throw, and escape the `scope` in `transitionCSS()`, so it can't break or inject CSS and is a valid `view-transition-name` when no `name` is given
  
  feat: export `cssesc` and `CssescOptions` from `pjax-navigate/transitions` (also on `PJAX.transitions` in the IIFE build), to escape values for your own CSS selectors

- [#64](https://github.com/kumardeo/deox/pull/64) [`594a4ea`](https://github.com/kumardeo/deox/commit/594a4ea1ce4141929afd3b0349c278c3fca99a61) Thanks [@kumardeo](https://github.com/kumardeo)! - feat: export `VERSION`, the package version, also available as `PJAX.VERSION` in the IIFE build

- [#61](https://github.com/kumardeo/deox/pull/61) [`d82c58c`](https://github.com/kumardeo/deox/commit/d82c58c69bcea5440b87fd593e46aa1e3be2123d) Thanks [@kumardeo](https://github.com/kumardeo)! - fix: fire the initial `pjax:page-load` when the navigator is initialized after the window `load` event

- [#64](https://github.com/kumardeo/deox/pull/64) [`594a4ea`](https://github.com/kumardeo/deox/commit/594a4ea1ce4141929afd3b0349c278c3fca99a61) Thanks [@kumardeo](https://github.com/kumardeo)! - fix: don't jump to a saved scroll position when the navigator is initialized after the browser restored it or the user scrolled, e.g. when it is loaded lazily

- [#61](https://github.com/kumardeo/deox/pull/61) [`d82c58c`](https://github.com/kumardeo/deox/commit/d82c58c69bcea5440b87fd593e46aa1e3be2123d) Thanks [@kumardeo](https://github.com/kumardeo)! - fix: keep prefetching dynamically added links after the first navigation

- [#61](https://github.com/kumardeo/deox/pull/61) [`d82c58c`](https://github.com/kumardeo/deox/commit/d82c58c69bcea5440b87fd593e46aa1e3be2123d) Thanks [@kumardeo](https://github.com/kumardeo)! - fix: wait for inline module scripts to run before firing `pjax:page-load`

- [#63](https://github.com/kumardeo/deox/pull/63) [`c37ab18`](https://github.com/kumardeo/deox/commit/c37ab186b82e1d1f9c1288246e64ad96d44476f7) Thanks [@kumardeo](https://github.com/kumardeo)! - feat: ship a minified IIFE build at `dist/index.iife.js`, exposing the API on the global `PJAX` for use without a bundler

- [#59](https://github.com/kumardeo/deox/pull/59) [`10cb733`](https://github.com/kumardeo/deox/commit/10cb7331adb1d10270d71044c7526f840efc63e7) Thanks [@kumardeo](https://github.com/kumardeo)! - Sync with Astro's `ClientRouter` (main):
  
  - Record scroll positions when a history entry is left (kept in `sessionStorage`), instead of writing `history.state` on every scroll; use the browser's native scroll restoration on full reloads and cross-document returns
  - Avoid an unhandled `AbortError` rejection when skipping a running view transition
  - Keep nested `data-pjax-persist` elements inside their matched persisted parent
  - Fix prefetch crashing when `navigator.connection` is `null` (e.g. Samsung Internet)
  - Fix `prefetch: true` not prefetching all links on hover
  - Prefetch links that are added to the page dynamically
  - Swallow network errors of fallback `fetch` prefetches

- [#65](https://github.com/kumardeo/deox/pull/65) [`6765cb3`](https://github.com/kumardeo/deox/commit/6765cb3de8ca8802607e8da7340a634e1aa14eec) Thanks [@kumardeo](https://github.com/kumardeo)! - feat: add `pjax-navigate/transitions` and `pjax-navigate/transitions.css`, which generate view transition CSS like Astro's `transition:name` and `transition:animate` directives, including the `fade` and `slide` animations and reduced-motion handling. A minified IIFE build at `dist/transitions.iife.js` exposes them on `PJAX.transitions`

## 0.0.4

### Patch Changes

- [#57](https://github.com/kumardeo/deox/pull/57) [`7c04981`](https://github.com/kumardeo/deox/commit/7c04981b430ffa54eee68836a1b379707ba6a4e7) Thanks [@kumardeo](https://github.com/kumardeo)! - feat: always keep head elements with empty `data-pjax-persist` attribute

## 0.0.3

### Patch Changes

- [#55](https://github.com/kumardeo/deox/pull/55) [`f88fbb0`](https://github.com/kumardeo/deox/commit/f88fbb0b9f2dc0b6d2cc73e4cc1745c1500fdaeb) Thanks [@kumardeo](https://github.com/kumardeo)! - fix: improve Vite CSS HMR in Dev mode
