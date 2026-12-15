// Dev mode support for Vite's dev server, from Astro's ClientRouter: Vite's HMR styles,
// Vue's scoped dev styles and client-only styles of the next page.

import { VITE_DEV_ID_ATTR } from '../constants';

// Vite's CSS HMR runtime keeps references to the style nodes it injects, so preserve
// those nodes across ClientRouter head swaps. https://github.com/withastro/astro/pull/17612
let $viteStyleState: {
	styles: Map<string, HTMLStyleElement>;
	observe: () => void;
} | null = null;
function getViteStyleState() {
	if (!$viteStyleState) {
		const styles = new Map<string, HTMLStyleElement>();
		let observer: MutationObserver | undefined;

		const observe = (): void => {
			if (observer) {
				return;
			}
			observer = new MutationObserver((records) => {
				for (const record of records) {
					for (const node of record.addedNodes) {
						if (!(node instanceof HTMLStyleElement)) {
							continue;
						}
						const viteDevId = node.getAttribute(VITE_DEV_ID_ATTR);
						if (!viteDevId) {
							continue;
						}
						const knownStyle = styles.get(viteDevId);
						if (node === knownStyle) {
							continue;
						}

						// ClientRouter appends the fetched style before Vite injects the node
						// registered for HMR. Replace it and track Vite's node instead.
						knownStyle?.remove();
						styles.set(viteDevId, node);
					}
				}
			});
			observer.observe(document.head, { childList: true });
		};

		$viteStyleState = { styles, observe };
	}

	return $viteStyleState;
}

function vueScopedStyleId(style: HTMLStyleElement): string | null {
	const viteDevId = style.getAttribute(VITE_DEV_ID_ATTR);

	if (viteDevId) {
		const url = new URL(viteDevId, location.href);
		if (
			url.searchParams.get('vue') !== null &&
			url.searchParams.get('type') === 'style' &&
			url.searchParams.has('scoped')
		) {
			return viteDevId;
		}
	}

	return null;
}

/** Records a Vite style that is removed from the head, so it can be reused later. */
export function viteHeadElementRemoved(child: Element): void {
	if (child instanceof HTMLStyleElement) {
		const viteDevId = child.getAttribute(VITE_DEV_ID_ATTR);
		if (viteDevId) {
			getViteStyleState()?.styles.set(viteDevId, child);
		}
	}
}

/** Adds a new head element, reusing the style element Vite knows for the same Vite ID. */
export function viteAppendHeadElement(child: Element): boolean {
	const viteDevId =
		child instanceof HTMLStyleElement
			? child.getAttribute(VITE_DEV_ID_ATTR)
			: null;
	const knownStyle = viteDevId
		? getViteStyleState()?.styles.get(viteDevId)
		: undefined;

	if (knownStyle) {
		// Generated styles such as UnoCSS can keep the same Vite ID while their CSS changes
		// between routes, so copy the incoming CSS into the style element Vite uses for HMR.
		// https://github.com/withastro/astro/pull/16242
		// Vue scoped styles are excluded because their content may be transformed in the browser.
		if (!vueScopedStyleId(knownStyle)) {
			knownStyle.textContent = child.textContent;
		}
		document.head.append(knownStyle);
	} else {
		if (viteDevId) {
			getViteStyleState()?.styles.set(viteDevId, child as HTMLStyleElement);
			getViteStyleState()?.observe();
		}
		document.head.append(child);
	}
	return true;
}

// In dev mode, Vite injects <style data-vite-dev-id="..."> elements whose
// textContent may later be transformed (especially Vue's `:deep()` → `[data-v-xxx]`).
// Match these by their stable dev ID so the already-transformed style is preserved
// across ClientRouter soft navigations instead of being replaced by the raw version.
// There are other ids that can't be preserved and need a refresh, like Uno's /__uno.css,
// which keeps the same id, but with different contents.
// To avoid enumerating all exceptions, we only apply the auto-persist logic to elements
// that look like Vue's dev styles.
export function vuePersistedHeadElement(
	el: Element,
	newDoc: Document,
): Element | null | undefined {
	if (el instanceof HTMLStyleElement) {
		const viteDevId = vueScopedStyleId(el);
		if (viteDevId) {
			return newDoc.head.querySelector(
				`style[${VITE_DEV_ID_ATTR}="${CSS.escape(viteDevId)}"]`,
			);
		}
	}
	return undefined;
}

export async function prepareForClientOnlyStyles(
	newDocument: Document,
	toLocation: URL,
	signal: AbortSignal,
): Promise<void> {
	// Load the next page with an empty module loader cache
	const nextPage = document.createElement('iframe');
	// with srcdoc resolving imports does not work on webkit browsers
	nextPage.src = toLocation.href;
	nextPage.style.display = 'none';
	document.body.append(nextPage);

	// silence the iframe's console
	// @ts-expect-error
	nextPage.contentWindow.console = Object.keys(console).reduce<
		Record<string, () => void>
	>((acc, key) => {
		acc[key] = () => {};
		return acc;
	}, {});

	await hydrationDone(nextPage);

	const nextHead = nextPage.contentDocument?.head;
	if (nextHead) {
		// Collect the vite ids of all styles present in the next head
		// Copy required styles to the new document if they are from hydration.
		for (const style of nextHead.querySelectorAll(
			`style[${VITE_DEV_ID_ATTR}]`,
		)) {
			const id = style.getAttribute(VITE_DEV_ID_ATTR);
			if (
				id &&
				!newDocument.head.querySelector(
					`style[${VITE_DEV_ID_ATTR}="${CSS.escape(id)}"]`,
				)
			) {
				newDocument.head.appendChild(style.cloneNode(true));
			}
		}

		// Collect all svelte style ids (prefixed with 'svelte-') present in the next head
		// Copy required styles to the new document id they are from hydration
		for (const style of nextHead.querySelectorAll('style[id^="svelte-"]')) {
			const id = style.getAttribute('id');
			if (
				id &&
				!newDocument.head.querySelector(`style[id="${CSS.escape(id)}"]`)
			) {
				newDocument.head.appendChild(style.cloneNode(true));
			}
		}
	}

	// return a promise that resolves when all document is hydrated
	async function hydrationDone(loadingPage: HTMLIFrameElement): Promise<void> {
		if (!signal.aborted) {
			await new Promise((resolve) =>
				loadingPage.contentWindow?.addEventListener('load', resolve, {
					once: true,
				}),
			);
		}
	}
}
