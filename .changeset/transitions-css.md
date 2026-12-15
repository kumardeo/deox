---
"pjax-navigate": patch
---

feat: add `pjax-navigate/transitions` and `pjax-navigate/transitions.css`, which generate view transition CSS like Astro's `transition:name` and `transition:animate` directives, including the `fade` and `slide` animations and reduced-motion handling. A minified IIFE build at `dist/transitions.iife.js` exposes them on `PJAX.transitions`
