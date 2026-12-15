// Warnings for invalid hand-written attributes, only shown in dev mode.

import {
	FALLBACK_META,
	HISTORY_ATTR,
	PERSIST_ATTR,
	PREFETCH_ATTR,
	PREFETCH_STRATEGY_HOVER,
	PREFETCH_STRATEGY_LOAD,
	PREFETCH_STRATEGY_TAP,
	PREFETCH_STRATEGY_VIEWPORT,
	SCOPE_ATTR,
} from '../constants';

const PREFETCH_VALUES = new Set([
	'',
	'false',
	PREFETCH_STRATEGY_TAP,
	PREFETCH_STRATEGY_HOVER,
	PREFETCH_STRATEGY_VIEWPORT,
	PREFETCH_STRATEGY_LOAD,
]);

const warned = new Set<string>();

/**
 * Warns once for each `key`, so a mistake repeated on every page or on every navigation
 * is only reported once.
 */
export function warnOnce(
	key: string,
	message: string,
	...data: unknown[]
): void {
	if (!warned.has(key)) {
		warned.add(key);
		console.warn('[pjax-navigate]', message, ...data);
	}
}

/**
 * Checks the attributes written on the current page, after every page load.
 */
export function checkPageAttributes(): void {
	const fallbackMeta = document.querySelector(`meta[name="${FALLBACK_META}"]`);
	if (fallbackMeta) {
		const value = fallbackMeta.getAttribute('content');
		if (value !== 'animate' && value !== 'swap' && value !== 'none') {
			warnOnce(
				`fallback:${value}`,
				`Unknown ${FALLBACK_META} value ${value === null ? '(no content attribute)' : `"${value}"`}, so "animate" is used. Use "animate", "swap" or "none".`,
				fallbackMeta,
			);
		}
	}

	for (const el of document.querySelectorAll(`[${PREFETCH_ATTR}]`)) {
		const value = el.getAttribute(PREFETCH_ATTR) as string;
		if (!PREFETCH_VALUES.has(value)) {
			warnOnce(
				`prefetch:${value}`,
				`Unknown ${PREFETCH_ATTR} value "${value}", so the link is never prefetched. Use an empty value, "false", "tap", "hover", "viewport" or "load".`,
				el,
			);
		}
	}

	for (const el of document.querySelectorAll(`[${HISTORY_ATTR}]`)) {
		const value = el.getAttribute(HISTORY_ATTR) as string;
		if (value !== 'replace') {
			warnOnce(
				`history:${value}`,
				`Unknown ${HISTORY_ATTR} value "${value}", so the navigation pushes a new history entry. The only value is "replace".`,
				el,
			);
		}
	}

	const persistIds = new Set<string>();
	for (const el of document.querySelectorAll(`[${PERSIST_ATTR}]`)) {
		const id = el.getAttribute(PERSIST_ATTR) as string;
		if (id === '') {
			if (!document.head.contains(el)) {
				warnOnce(
					`persist-empty:${location.pathname}`,
					`An empty ${PERSIST_ATTR} is only supported on <head> elements and is ignored here. Give the element an id to keep it across navigations.`,
					el,
				);
			}
		} else if (persistIds.has(id)) {
			warnOnce(
				`persist-duplicate:${id}`,
				`More than one element has ${PERSIST_ATTR}="${id}", so only the first one is kept across navigations. Persist ids must be unique on the page.`,
				el,
			);
		} else {
			persistIds.add(id);
		}
	}

	const scopes = new Set<string>();
	for (const el of document.querySelectorAll(`[${SCOPE_ATTR}]`)) {
		const scope = el.getAttribute(SCOPE_ATTR) as string;
		if (scopes.has(scope)) {
			warnOnce(
				`scope-duplicate:${scope}`,
				`More than one element has ${SCOPE_ATTR}="${scope}". Scopes must be unique on the page, or the browser skips the view transition.`,
				el,
			);
		} else {
			scopes.add(scope);
		}
	}
}

/**
 * Warns that view transition animations are turned off on this device by
 * `pjax-navigate/transitions.css`, so missing animations are not mistaken for a bug.
 */
export function warnReducedMotion(): void {
	if (window.matchMedia('(prefers-reduced-motion)').matches) {
		console.warn(
			'[pjax-navigate]',
			'This device has the prefers-reduced-motion setting enabled. View transition animations are disabled if the page includes pjax-navigate/transitions.css.',
		);
	}
}
