// DOM attribute names

/** Set on `<html>` during a navigation: `forward`, `back` or a custom direction. */
export const DIRECTION_ATTR = 'data-pjax-transition';
/** Set on `<html>` during a fallback animation: `old` or `new`. */
export const FALLBACK_ATTR = 'data-pjax-fallback';
/** Keeps an element across navigations, matched by its value. */
export const PERSIST_ATTR = 'data-pjax-persist';
/** Runs a `<script>` again on every navigation. */
export const RERUN_ATTR = 'data-pjax-rerun';
/** Set on a `<script>` that already ran, so it isn't run again. */
export const EXECUTED_ATTR = 'data-pjax-executed';
/** Prefetch strategy for a link, or `false` to opt out. */
export const PREFETCH_ATTR = 'data-pjax-prefetch';
/** Makes a link or form do a full page load. */
export const RELOAD_ATTR = 'data-pjax-reload';
/** `replace` makes a link replace the current history entry. */
export const HISTORY_ATTR = 'data-pjax-history';
/** Connects an element to the CSS from `transitionCSS()`. */
export const SCOPE_ATTR = 'data-pjax-scope';
/** Set by Vite in dev mode on the `<style>` elements it injects. */
export const VITE_DEV_ID_ATTR = 'data-vite-dev-id';

// Meta tag names

export const ENABLED_META = 'pjax:enabled';
export const FALLBACK_META = 'pjax:fallback';

// Event names

export const BEFORE_PREPARATION_EVENT = 'pjax:before-preparation';
export const AFTER_PREPARATION_EVENT = 'pjax:after-preparation';
export const BEFORE_SWAP_EVENT = 'pjax:before-swap';
export const AFTER_SWAP_EVENT = 'pjax:after-swap';
export const PAGE_LOAD_EVENT = 'pjax:page-load';

// Prefetch strategies

export const PREFETCH_STRATEGY_TAP = 'tap';
export const PREFETCH_STRATEGY_HOVER = 'hover';
export const PREFETCH_STRATEGY_VIEWPORT = 'viewport';
export const PREFETCH_STRATEGY_LOAD = 'load';

export type PrefetchStrategy =
	| typeof PREFETCH_STRATEGY_TAP
	| typeof PREFETCH_STRATEGY_HOVER
	| typeof PREFETCH_STRATEGY_VIEWPORT
	| typeof PREFETCH_STRATEGY_LOAD;
