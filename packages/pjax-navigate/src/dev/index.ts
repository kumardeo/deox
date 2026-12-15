// `pjax-navigate/dev`: dev mode, kept out of the main module so production bundles don't
// include it.

import { PAGE_LOAD_EVENT } from '../constants';
import type { NavigatorDev } from '../types';
import {
	prepareForClientOnlyStyles,
	viteAppendHeadElement,
	viteHeadElementRemoved,
	vuePersistedHeadElement,
} from './styles';
import { checkPageAttributes, warnReducedMotion } from './warnings';

export type { NavigatorDev } from '../types';

export interface DevOptions {
	/**
	 * Collects the client-only styles of the next page before swapping, by loading it in a
	 * hidden iframe. Skipped for form submissions. Defaults to `false`.
	 */
	styles?: boolean;
}

/**
 * Creates dev mode for `initializeNavigator({ dev })`: warnings about invalid attributes,
 * debug logs, and support for Vite's dev server styles (Vite, Vue, Svelte).
 *
 * ```ts
 * initializeNavigator({ dev: import.meta.env.DEV ? dev() : undefined });
 * ```
 */
export function dev(options: DevOptions = {}): NavigatorDev {
	const { styles = false } = options;

	return {
		init() {
			warnReducedMotion();
			document.addEventListener(PAGE_LOAD_EVENT, checkPageAttributes);
		},
		debug(phase, message) {
			console.debug(
				`[pjax-navigate:${phase}]`,
				message,
				`${performance.now().toFixed(2)}ms`,
			);
		},
		async prepare(newDocument, to, signal) {
			if (styles) {
				await prepareForClientOnlyStyles(newDocument, to, signal);
			}
		},
		persistedHeadElement: vuePersistedHeadElement,
		headElementRemoved: viteHeadElementRemoved,
		appendHeadElement: viteAppendHeadElement,
	};
}
