import type { PrefetchStrategy } from './constants';

export type { PrefetchStrategy };

export type Fallback = 'none' | 'animate' | 'swap';
export type Direction = 'forward' | 'back';
export type NavigationTypeString = 'push' | 'replace' | 'traverse';

export interface NavigateOptions {
	history?: 'auto' | 'push' | 'replace';
	info?: any;
	state?: any;
	formData?: FormData;
	sourceElement?: Element; // more than HTMLElement, e.g. SVGAElement
}

export interface Navigation {
	controller: AbortController;
}

export interface Transition {
	// The view transitions object (API and simulation)
	viewTransition?: ViewTransition;
	// Simulation: Whether transition was skipped
	transitionSkipped: boolean;
	// Simulation: The resolve function of the finished promise
	viewTransitionFinished?: () => void;
}

export interface SavedFocus {
	activeElement: HTMLElement | null;
	start?: number | null;
	end?: number | null;
}

export interface HistoryState {
	index: number;
	sequence?: string;
	scrollX: number;
	scrollY: number;
}

export interface PrefetchUrlOptions {
	/**
	 * Should prefetch even on data saver mode or slow connection. (default `false`)
	 */
	ignoreSlowConnection?: boolean;
	/**
	 * A string providing a hint to the browser as to how eagerly it should prefetch/prerender link
	 * targets in order to balance performance advantages against resource overheads. (default `immediate`)
	 * Only works if `prerender` is enabled and browser supports Speculation Rules API.
	 * The browser takes this hint into consideration along with its own heuristics, so it may select a link
	 * that the author has hinted as less eager than another, if the less eager candidate is considered a better choice.
	 *
	 * https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/speculationrules#eagerness
	 */
	eagerness?: 'immediate' | 'eager' | 'moderate' | 'conservative';
}

export interface PrefetchConfig {
	/**
	 * Prefetch all links on the page, not only the ones with `data-pjax-prefetch`. (default `true`)
	 */
	all?: boolean;
	/**
	 * The strategy used for links without an explicit `data-pjax-prefetch` value. (default `hover`)
	 */
	strategy?: PrefetchStrategy;
	/**
	 * Prerender pages with the Speculation Rules API instead of only prefetching them,
	 * in browsers that support it. (default `false`)
	 */
	prerender?: boolean;
}

/**
 * What started a navigation request:
 * - `link`: a click on a link (`<a>`, SVG `<a>` or `<area>`)
 * - `form`: a form submission (GET or POST, see `init.method`)
 * - `history`: a back or forward navigation
 * - `api`: a `navigate()` call without a link or form as `sourceElement`
 */
export type NavigationSource = 'link' | 'form' | 'history' | 'api';

export interface PrefetchFetchContext {
	trigger: 'prefetch';
}

export interface NavigationFetchContext {
	trigger: 'navigation';
	source: NavigationSource;
	navigationType: NavigationTypeString;
	direction: Direction | string;
	sourceElement: Element | undefined;
	info: unknown;
}

/**
 * Describes a request made through the `fetch` option.
 * Narrow it with `context.trigger`.
 */
export type FetchContext = PrefetchFetchContext | NavigationFetchContext;

/**
 * Dev mode, created with `dev()` from `pjax-navigate/dev`. Its members are internal and may
 * change in any release.
 */
export interface NavigatorDev {
	/** @internal Called once when the navigator starts. */
	init(): void;
	/** @internal Logs a debug message. */
	debug(phase: string, message: string): void;
	/** @internal Prepares the new document before the swap. Not called for form submissions. */
	prepare(newDocument: Document, to: URL, signal: AbortSignal): Promise<void>;
	/**
	 * @internal Returns the element of the new head that replaces `el`, `null` for none,
	 * or `undefined` to let the navigator decide.
	 */
	persistedHeadElement(
		el: Element,
		newDoc: Document,
	): Element | null | undefined;
	/** @internal Called before an element is removed from the head. */
	headElementRemoved(el: Element): void;
	/** @internal Adds a new element to the head. Returns `false` to let the navigator add it. */
	appendHeadElement(el: Element): boolean;
}

export interface InitializeNavigatorOptions {
	ssr?: boolean;
	/**
	 * Dev mode, created with `dev()` from `pjax-navigate/dev`. Leave it out in production, so
	 * `pjax-navigate/dev` is not bundled.
	 */
	dev?: NavigatorDev;
	prefetch?: boolean | PrefetchConfig;
	fetch?: (
		url: URL,
		init: RequestInit,
		context: FetchContext,
	) => Promise<Response>;
}

export interface NavigatorConfig {
	isBrowser: boolean;
	dev: NavigatorDev | undefined;
	prefetchConfig: PrefetchConfig | null;
	fetchPage: (
		url: string | URL,
		init: RequestInit,
		context: FetchContext,
	) => Promise<Response>;
}
