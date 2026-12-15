import { defineConfig, type UserConfig } from 'tsdown';
import pkg from './package.json' with { type: 'json' };
import { SCOPE_ATTR } from './src/constants.ts';
import { createBaseCSS } from './src/transitions/base.ts';

const define = {
	__PJAX_NAVIGATE_VERSION__: JSON.stringify(pkg.version),
};

// Writes `dist/transitions.css` from the same template as `baseCSS()`, so the stylesheet always matches the code.
const transitionsCSS: NonNullable<UserConfig['plugins']> = {
	name: 'pjax-navigate:transitions-css',
	generateBundle() {
		this.emitFile({
			type: 'asset',
			fileName: 'transitions.css',
			source: createBaseCSS(SCOPE_ATTR),
		});
	},
};

// Minified builds for use without a bundler, writing `dist/<name>.iife.js`. One config per
// file, as an IIFE build has a single entry.
function iife(name: string, entry: string): UserConfig {
	return {
		entry: { [name]: entry },
		format: 'iife',
		platform: 'browser',
		target: 'es2018',
		outputOptions: {
			entryFileNames: '[name].iife.js',
			comments: false,
		},
		sourcemap: true,
		unbundle: false,
		deps: {
			alwaysBundle: /./,
		},
		minify: true,
		define,
		ignoreWatch: ['.turbo'],
	};
}

export default defineConfig([
	{
		entry: ['src/index.ts', 'src/transitions/index.ts', 'src/dev/index.ts'],
		format: 'esm',
		platform: 'neutral',
		target: 'es2018',
		sourcemap: true,
		unbundle: true,
		deps: {
			neverBundle: true,
		},
		dts: true,
		clean: true,
		define,
		plugins: [transitionsCSS],
		ignoreWatch: ['.turbo'],
	},
	iife('index', 'src/iife/index.ts'),
	iife('transitions', 'src/iife/transitions.ts'),
	iife('dev', 'src/iife/dev.ts'),
]);
