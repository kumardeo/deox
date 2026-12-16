---
"pjax-navigate": patch
---

Rename the `data-pjax-transition` attribute on `<html>` to `data-pjax-direction`, since it holds the navigation's direction (`forward`, `back` or a custom one). Update CSS that selects `html[data-pjax-transition=...]`, and regenerate CSS made with an older `transitionCSS()`.
