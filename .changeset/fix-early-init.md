---
"pjax-navigate": patch
---

fix: when `initializeNavigator()` is called before the page is parsed, e.g. from a classic `<script>` in `<head>` with the IIFE build, wait for `DOMContentLoaded` before setting up, as a module script would. Before, setting up prefetching threw because `<body>` did not exist yet, and scripts in `<body>` were not marked as executed, so they ran again on the next navigation

fix: prefetching links with the `hover` strategy on keyboard focus kept working only until the first navigation, as the focus listeners were on the replaced `<body>`
