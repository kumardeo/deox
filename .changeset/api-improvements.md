---
"pjax-navigate": patch
---

feat: expose more of the API

- `prefetch` option now also accepts an object with `all`, `strategy` and `prerender`
- Export `prefetch()` to prefetch a URL from code
- Export `supportsViewTransitions()`, `transitionEnabledOnThisPage()` and `getFallback()`
- Stop exporting the internal `Navigation` and `Transition` types
- **Breaking:** the `fetch` option is now called as `fetch(url, init, context)`. `init` is a plain `RequestInit`, and `context` describes the request: `{ trigger: "prefetch" }`, or `{ trigger: "navigation", source, navigationType, direction, sourceElement, info }` where `source` is `"link"`, `"form"`, `"history"` or `"api"`. The `trigger` field is no longer part of the second argument, and the `FetchOptions` type is replaced by `FetchContext`
- **Breaking:** rename the `styles` option to `devStyles`, as it only applies in dev mode
- **Breaking:** rename the `NavigatorOptions` type to `InitializeNavigatorOptions`, so it is not confused with `NavigateOptions`
- Export the options type of `prefetch()` as `PrefetchUrlOptions`
