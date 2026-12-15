import { defineConfig } from 'tsdown';
import pkg from './package.json' with { type: 'json' };

const define = {
	__PJAX_NAVIGATE_VERSION__: JSON.stringify(pkg.version),
};

export default defineConfig([
	{
		entry: ['src/index.ts'],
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
		ignoreWatch: ['.turbo'],
	},
	{
		entry: {
			'pjax-navigate': 'src/iife.ts',
		},
		format: 'iife',
		platform: 'browser',
		target: 'es2018',
		outputOptions: { entryFileNames: '[name].min.js' },
		sourcemap: true,
		unbundle: false,
		deps: {
			alwaysBundle: /./,
		},
		minify: true,
		define,
		ignoreWatch: ['.turbo'],
	},
]);
