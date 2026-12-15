# pjax-navigate

Framework-agnostic client-side navigation for multi-page apps (MPA), powered by the [View Transitions API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API).

Intercepts same-origin link clicks and form submissions, fetches the next page, and swaps the document in place — giving a server-rendered site SPA-like navigation without a client-side framework. Browsers without View Transitions support get an animated or instant fallback.

> [!NOTE]
> Inspired by and adapted from [Astro](https://astro.build/)'s [`<ClientRouter />`](https://docs.astro.build/en/guides/view-transitions/) (view transitions router), decoupled from Astro so it can be used with any server-rendered HTML.

## Features

- Soft navigation for links (`<a>`, `<area>`, SVG `<a>`) and forms (`GET` and `POST`)
- Native view transitions, with an `animate` / `swap` / `none` fallback for other browsers
- Back / forward support with scroll restoration
- Persistent elements across navigations (state, focus, media playback and `<canvas>` contexts are kept)
- Re-executes new scripts after a swap, with opt-in re-running of already executed ones
- Link prefetching with `tap`, `hover`, `viewport` and `load` strategies
- Lifecycle events to customize loading and swapping
- Announces the new page title to screen readers

## Installation

```shell
npm install pjax-navigate
```

### Script tag

A minified build is also available for use without a bundler. It exposes the API on the global `PJAX`:

```html
<script src="https://cdn.jsdelivr.net/npm/pjax-navigate/dist/index.iife.js"></script>
<script>
  PJAX.initializeNavigator();
</script>
```

Pin a version in production, e.g. `pjax-navigate@x.y.z`, as the URL above always loads the latest release.

## Usage

Opt a page in by adding the `pjax:enabled` meta tag. Navigation only happens between pages that **both** have it; anything else falls back to a regular full page load.

```html
<head>
  <meta name="pjax:enabled" />
</head>
```

Initialize the navigator once on the client:

```ts
import { initializeNavigator } from "pjax-navigate";

initializeNavigator();
```

Navigate programmatically:

```ts
import { navigate } from "pjax-navigate";

await navigate("/about");
await navigate("/search?q=pjax", { history: "replace" });
```

### Options

```ts
initializeNavigator({
  // Treat the environment as server-side (no-op). Defaults to `typeof window === "undefined"`.
  ssr: false,
  // Dev mode, created with `dev()` from `pjax-navigate/dev` (see "Dev mode").
  dev: undefined,
  // Enables link prefetching: `true` or an object (see "Prefetching").
  prefetch: false,
  // Custom fetch used for navigations and prefetching (see "Custom fetch").
  fetch: (url, init, context) => fetch(url, init),
});
```

### Dev mode

Dev mode is a separate module, so production bundles don't include it. It warns about invalid attributes, logs prefetch debug messages, and supports Vite's dev server styles (Vite, Vue, Svelte):

```ts
import { initializeNavigator } from "pjax-navigate";
import { dev } from "pjax-navigate/dev";

initializeNavigator({
  dev: import.meta.env.DEV ? dev() : undefined,
});
```

`dev({ styles: true })` also collects the client-only styles of the next page before swapping, by loading it in a hidden iframe (skipped for form submissions).

With script tags, load `dist/dev.iife.js` after the main build and pass `PJAX.dev()`.

### `navigate(href, options?)`

| Option          | Type                                | Description                                                 |
| --------------- | ----------------------------------- | ----------------------------------------------------------- |
| `history`       | `"auto"` \| `"push"` \| `"replace"` | How to update the history. Defaults to pushing a new entry. |
| `state`         | `any`                               | Extra state stored in the history entry.                    |
| `info`          | `any`                               | Arbitrary data passed to the navigation events.             |
| `formData`      | `FormData`                          | Sends a `POST` request with this body.                      |
| `sourceElement` | `Element`                           | The element that triggered the navigation.                  |

### Custom fetch

The `fetch` option receives the URL, the `RequestInit` to pass on, and a `context` describing the request. Check `context.trigger` first:

| `trigger`      | Other `context` fields                                           |
| -------------- | ---------------------------------------------------------------- |
| `"prefetch"`   | —                                                                |
| `"navigation"` | `source`, `navigationType`, `direction`, `sourceElement`, `info` |

For navigations, `source` says what started it:

- `"link"` — a click on a link
- `"form"` — a form submission (`init.method` is `"POST"` for POST forms)
- `"history"` — a back or forward navigation
- `"api"` — a `navigate()` call without a link or form as `sourceElement`

```ts
initializeNavigator({
  fetch: (url, init, context) => {
    const headers = new Headers(init.headers);
    if (context.trigger === "navigation") {
      headers.set("X-PJAX-Source", context.source);
    }
    return fetch(url, { ...init, headers });
  },
});
```

Most prefetches don't go through `fetch`: they use `<link rel="prefetch">` or, with `prerender`, speculation rules, which the browser requests itself. `fetch` is only called for prefetches in browsers without `<link rel="prefetch">` support, such as Safari.

### Helpers

```ts
import {
  getFallback,
  prefetch,
  supportsViewTransitions,
  transitionEnabledOnThisPage,
  VERSION,
} from "pjax-navigate";

supportsViewTransitions(); // whether the browser supports the View Transitions API
transitionEnabledOnThisPage(); // whether the page has the `pjax:enabled` meta tag
getFallback(); // the page's `pjax:fallback` value: "animate" (default), "swap" or "none"
prefetch("/about"); // prefetch a URL (see "Prefetching")
VERSION; // the package version, e.g. "1.2.3"
```

## Attributes

| Attribute                         | On                | Description                                                                                                      |
| --------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------- |
| `data-pjax-persist="<id>"`        | any element       | Keeps the element (and its state) across navigations when the next page has a matching id.                       |
| `data-pjax-persist`               | `<head>` elements | Always keeps the element in `<head>`, even if the next page doesn't contain it. Ignored on body elements.        |
| `data-pjax-reload`                | links, `<form>`   | Skips soft navigation and lets the browser do a full page load.                                                  |
| `data-pjax-history="replace"`     | links             | Replaces the current history entry instead of pushing a new one.                                                 |
| `data-pjax-rerun`                 | `<script>`        | Re-executes the script on every navigation, even if it already ran.                                              |
| `data-pjax-prefetch="<strategy>"` | `<a>`             | Prefetches the link using `tap`, `hover`, `viewport` or `load`. An empty value uses `hover`; `"false"` opts out. |
| `data-pjax-scope="<scope>"`       | any element       | Connects the element to the CSS generated by `transitionCSS()`. See [Transitions](#transitions).                 |

The navigator also sets these attributes. The ones on `<html>` are useful in your CSS:

| Attribute              | On         | Values                                  | Description                                                |
| ---------------------- | ---------- | --------------------------------------- | ---------------------------------------------------------- |
| `data-pjax-transition` | `<html>`   | `forward` \| `back` \| custom direction | Direction of the current navigation.                       |
| `data-pjax-fallback`   | `<html>`   | `old` \| `new`                          | Phase of the fallback animation (non-supporting browsers). |
| `data-pjax-executed`   | `<script>` | empty                                   | Marks a script that already ran, so it isn't run again.    |

Don't add `data-pjax-executed` yourself: the navigator never runs a script that has it, so the script only runs on full page loads.

`data-pjax-transition` and `data-pjax-fallback` are set during a navigation and removed when it ends. Don't set them yourself: the navigator manages them, and they are never copied from the new page's `<html>`.

`data-pjax-fallback` is always `old` or `new`. `data-pjax-transition` is `forward` or `back`, unless a `pjax:before-preparation` listener sets `event.direction` to a custom string, which you can then target in CSS:

```js
document.addEventListener("pjax:before-preparation", (event) => {
  if (event.sourceElement?.matches("[data-direction=up]")) {
    event.direction = "up";
  }
});
```

```css
html[data-pjax-transition="up"]::view-transition-old(root) {
  animation: slide-up-out 200ms both;
}
```

Any string is safe: it is only set as the attribute value. A direction no CSS rule matches just doesn't animate.

## Fallback

In browsers without the View Transitions API, the behaviour is controlled per page with the `pjax:fallback` meta tag:

```html
<meta name="pjax:fallback" content="animate" />
```

- `animate` (default) — runs animations triggered by `[data-pjax-fallback="old"]` and `[data-pjax-fallback="new"]` on `<html>`, waiting for them to finish before and after the swap.
- `swap` — swaps the page without animations.
- `none` — disables soft navigation; the browser does full page loads.

```css
html[data-pjax-fallback="old"] main {
  animation: fade-out 150ms ease-out both;
}
html[data-pjax-fallback="new"] main {
  animation: fade-in 150ms ease-in both;
}
```

## Transitions

`pjax-navigate/transitions` generates the CSS for animated elements, like Astro's `transition:name` and `transition:animate` directives. The output is the same CSS Astro generates, adapted to this package's attributes, CSS layer and keyframe names (`pjaxFadeIn`, `pjaxSlideToLeft`, …).

Include the base stylesheet once on every page. It contains the keyframes used by `fade` and `slide`, and turns off view transition animations for users who prefer reduced motion:

```ts
import "pjax-navigate/transitions.css";
```

Without a bundler, put the output of `baseCSS()` in a `<style>` element.

The functions below are also available as a minified build, on `PJAX.transitions`. It works with or without the main [script tag](#script-tag), loaded in either order:

```html
<script src="https://cdn.jsdelivr.net/npm/pjax-navigate/dist/transitions.iife.js"></script>
<script>
  const css = PJAX.transitions.transitionCSS({ scope: "hero-1", name: "hero" });
</script>
```

Then generate the CSS for each animated element, usually on the server, and give the element a matching `data-pjax-scope` attribute:

```ts
import { fade, slide, transitionCSS } from "pjax-navigate/transitions";

const css = transitionCSS({
  scope: "hero-1", // unique on the page, same value as the element's attribute
  name: "hero", // the `view-transition-name`, shared with the element on the other page
  animate: "slide",
});
```

```html
<style>
  /* the generated `css` */
</style>
<img data-pjax-scope="hero-1" src="/hero.jpg" alt="" />
```

| `animate`             | Animation                                                                                                                                                                                                                                                   |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"fade"` (default)    | Crossfades the old and new element.                                                                                                                                                                                                                         |
| `"slide"`             | Slides left on forward navigations and right on back navigations.                                                                                                                                                                                           |
| `"initial"`           | The browser's default view transition.                                                                                                                                                                                                                      |
| `"none"`              | No animation.                                                                                                                                                                                                                                               |
| `fade({ duration })`  | `fade` with a custom duration, e.g. `fade({ duration: "0.4s" })`.                                                                                                                                                                                           |
| `slide({ duration })` | `slide` with a custom duration.                                                                                                                                                                                                                             |
| object                | Custom keyframes for `forwards` and `backwards` navigations, with `old` and `new` animations, each with `name` and optional `duration`, `delay`, `easing`, `fillMode` and `direction`. Other keys are used for [custom directions](#attributes), e.g. `up`. |

`name` must be unique on each page; elements with the same `name` on the old and new page are animated from one into the other. Without a `name`, the `scope` is used, so the element only animates on its own page. The generated CSS also animates the fallback in browsers without the View Transitions API. The view transition rules are in the `pjax` CSS layer, so your own CSS overrides them.

## Events

All events are dispatched on `document` and are fully typed through `DocumentEventMap`.

| Event                     | Event type                         | When                                                        |
| ------------------------- | ---------------------------------- | ----------------------------------------------------------- |
| `pjax:before-preparation` | `TransitionBeforePreparationEvent` | Before the next page is fetched. Cancelable.                |
| `pjax:after-preparation`  | `Event`                            | After the next page is fetched and parsed.                  |
| `pjax:before-swap`        | `TransitionBeforeSwapEvent`        | Before the document is swapped, inside the view transition. |
| `pjax:after-swap`         | `Event`                            | Right after the swap, before new scripts run.               |
| `pjax:page-load`          | `Event`                            | After scripts ran, and on the initial page load.            |

Override the loader, e.g. to show a progress bar or change the destination:

```ts
document.addEventListener("pjax:before-preparation", (event) => {
  const originalLoader = event.loader;
  event.loader = async () => {
    showSpinner();
    await originalLoader();
    hideSpinner();
  };
});
```

Customize the swap, e.g. to keep the current theme:

```ts
document.addEventListener("pjax:before-swap", (event) => {
  event.newDocument.documentElement.dataset.theme =
    document.documentElement.dataset.theme;
});
```

Run setup code on every page:

```ts
document.addEventListener("pjax:page-load", () => {
  setupMenu();
});
```

Calling `event.preventDefault()` on `pjax:before-preparation` falls back to a full page load.

## Prefetching

With `prefetch: true`, all `<a>` links are prefetched on `hover`. Use `data-pjax-prefetch` to choose another strategy or `data-pjax-prefetch="false"` to opt out:

```html
<!-- hover -->
<a href="/blog" data-pjax-prefetch>Blog</a>

<!-- viewport -->
<a href="/docs" data-pjax-prefetch="viewport">Docs</a>

<!-- load -->
<a href="/pricing" data-pjax-prefetch="load">Pricing</a>
```

Pass an object instead of `true` to configure prefetching:

```ts
initializeNavigator({
  prefetch: {
    // Prefetch all links, not only the ones with `data-pjax-prefetch`. Defaults to `true`.
    all: true,
    // Strategy for links without an explicit `data-pjax-prefetch` value. Defaults to `"hover"`.
    strategy: "hover",
    // Prerender pages with the Speculation Rules API in browsers that support it. Defaults to `false`.
    prerender: false,
  },
});
```

Prefetch a URL from code, for example before navigating to it:

```ts
import { prefetch } from "pjax-navigate";

prefetch("/about");
// prefetch even on data saver or slow connections
prefetch("/about", { ignoreSlowConnection: true });
// with `prerender`, a hint for how eagerly the browser should prerender
prefetch("/about", { eagerness: "moderate" });
```

`prefetch()` works without the `prefetch` option, but needs `initializeNavigator()` to have been called.

Prefetching is skipped when offline, for cross-origin URLs and for the current page. On data saver or 2G connections, links are only prefetched on `tap`.

## Credits

This package is based on the view transitions router from [Astro](https://github.com/withastro/astro) — licensed under MIT, Copyright (c) 2021–present Astro. See [LICENSE.md](./LICENSE.md).

## License

[MIT](./LICENSE.md)
