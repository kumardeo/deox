---
"pjax-navigate": patch
---

fix: escape attribute values put into CSS selectors, so a `"` or `\` in a `data-pjax-persist` id or a stylesheet or font `href` no longer makes a navigation throw, and escape the `scope` in `transitionCSS()`, so it can't break or inject CSS and is a valid `view-transition-name` when no `name` is given

feat: export `cssesc` and `CssescOptions` from `pjax-navigate/transitions` (also on `PJAX.transitions` in the IIFE build), to escape values for your own CSS selectors
