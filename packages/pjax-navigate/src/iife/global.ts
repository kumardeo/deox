const GLOBAL_NAME = 'PJAX';

type PjaxGlobal = Record<string, unknown>;

/**
 * Returns the `PJAX` global, creating it if needed. The IIFE builds add to it, so they work
 * in any load order.
 */
export function getPjaxGlobal(): PjaxGlobal {
	const globalObject = (typeof globalThis !== 'undefined'
		? globalThis
		: typeof window !== 'undefined'
			? window
			: self) as unknown as Record<typeof GLOBAL_NAME, PjaxGlobal | undefined>;

	let pjax = globalObject[GLOBAL_NAME];
	if (!pjax) {
		pjax = {};
		globalObject[GLOBAL_NAME] = pjax;
	}
	return pjax;
}
