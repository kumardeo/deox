import type { InitializeNavigatorOptions, NavigatorConfig } from './types';

let config: NavigatorConfig | undefined;

export function setConfig(options: InitializeNavigatorOptions = {}): void {
	const {
		ssr = typeof window === 'undefined',
		dev = false,
		prefetch = false,
		devStyles = false,
		fetch: customFetch,
	} = options;

	config = {
		isBrowser: ssr === false,
		isDev: dev === true,
		collectDevStyles: devStyles,
		prefetchConfig:
			prefetch === true ? {} : typeof prefetch === 'object' ? prefetch : null,
		fetchPage: async (url, init, context) => {
			if (typeof customFetch === 'function') {
				return customFetch(
					url instanceof URL ? url : new URL(url, location.href),
					init,
					context,
				);
			}
			return fetch(url, init);
		},
	};
}

export function getConfig(): NavigatorConfig {
	if (!config) {
		throw new Error(
			'[pjax-navigate] The navigator config was accessed before initialization. Make sure initializeNavigator() has been called before using any navigator API.',
		);
	}
	return config;
}

export function hasConfig(): boolean {
	return !!config;
}
