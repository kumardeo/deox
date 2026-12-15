// View transition CSS like Astro's `transition:name` and `transition:animate` directives.
// Ported from Astro's `renderTransition()` (packages/runtime/src/internal/server/transition.ts)
// and `viewtransitions.css`; the output is identical to Astro's, apart from pjax-navigate's
// attribute, layer and keyframe names (`pjax…` instead of `astro…`).

import { DIRECTION_ATTR, FALLBACK_ATTR, SCOPE_ATTR } from '../constants';
import { cssesc } from '../vendor/cssesc';
import { createBaseCSS } from './base';

export { type CssescOptions, cssesc } from '../vendor/cssesc';

export interface TransitionAnimation {
	/** The name of the keyframes */
	name: string;
	delay?: number | string;
	duration?: number | string;
	easing?: string;
	fillMode?: string;
	direction?: string;
}

export interface TransitionAnimationPair {
	old: TransitionAnimation | TransitionAnimation[];
	new: TransitionAnimation | TransitionAnimation[];
}

export interface TransitionDirectionalAnimations {
	forwards: TransitionAnimationPair;
	backwards: TransitionAnimationPair;
}

export type TransitionAnimationValue =
	| 'initial'
	| 'slide'
	| 'fade'
	| 'none'
	| TransitionDirectionalAnimations;

export interface TransitionCSSOptions {
	/**
	 * Identifies the element on the page: give the element the same value in its
	 * `data-pjax-scope` attribute. Must be unique on the page.
	 */
	scope: string;
	/**
	 * The `view-transition-name`. Elements with the same name on the old and the new page
	 * are animated between each other. Defaults to the scope.
	 */
	name?: string;
	/**
	 * The animation. Defaults to `fade`.
	 */
	animate?: TransitionAnimationValue;
}

interface TransitionNames {
	attributes: { scope: string; direction: string; fallback: string };
	layer: string;
}

const PJAX_NAMES: TransitionNames = {
	attributes: {
		scope: SCOPE_ATTR,
		direction: DIRECTION_ATTR,
		fallback: FALLBACK_ATTR,
	},
	layer: 'pjax',
};

const EASE_IN_OUT_QUART = 'cubic-bezier(0.76, 0, 0.24, 1)';

/**
 * Slides the old page out to the left and the new page in from the right, and the other way
 * around on back navigations. Same timings as Astro's `slide`.
 */
export function slide({
	duration,
}: {
	duration?: string | number;
} = {}): TransitionDirectionalAnimations {
	return {
		forwards: {
			old: [
				{
					name: 'pjaxFadeOut',
					duration: duration ?? '90ms',
					easing: EASE_IN_OUT_QUART,
					fillMode: 'both',
				},
				{
					name: 'pjaxSlideToLeft',
					duration: duration ?? '220ms',
					easing: EASE_IN_OUT_QUART,
					fillMode: 'both',
				},
			],
			new: [
				{
					name: 'pjaxFadeIn',
					duration: duration ?? '210ms',
					easing: EASE_IN_OUT_QUART,
					delay: duration ? undefined : '30ms',
					fillMode: 'both',
				},
				{
					name: 'pjaxSlideFromRight',
					duration: duration ?? '220ms',
					easing: EASE_IN_OUT_QUART,
					fillMode: 'both',
				},
			],
		},
		backwards: {
			old: [{ name: 'pjaxFadeOut' }, { name: 'pjaxSlideToRight' }],
			new: [{ name: 'pjaxFadeIn' }, { name: 'pjaxSlideFromLeft' }],
		},
	};
}

/**
 * Crossfades the old and the new page. Same timings as Astro's `fade`.
 */
export function fade({
	duration,
}: {
	duration?: string | number;
} = {}): TransitionDirectionalAnimations {
	const anim = {
		old: {
			name: 'pjaxFadeOut',
			duration: duration ?? 180,
			easing: EASE_IN_OUT_QUART,
			fillMode: 'both',
		},
		new: {
			name: 'pjaxFadeIn',
			duration: duration ?? 180,
			easing: EASE_IN_OUT_QUART,
			fillMode: 'both',
		},
	} satisfies TransitionAnimationPair;

	return {
		forwards: anim,
		backwards: anim,
	};
}

/**
 * The keyframes used by `fade` and `slide`, and a rule that turns off view transition
 * animations for users who prefer reduced motion. Based on Astro's `viewtransitions.css`.
 * Include it once on every page, or use `pjax-navigate/transitions.css`.
 */
export function baseCSS(): string {
	return createBaseCSS(SCOPE_ATTR);
}

/**
 * Generates the CSS for an element with a view transition, like Astro's `transition:name`
 * and `transition:animate` directives. Put it in a `<style>` element and give the element a
 * `data-pjax-scope` attribute with the same `scope`.
 */
export function transitionCSS(options: TransitionCSSOptions): string {
	return generateTransitionCSS(options, PJAX_NAMES);
}

// Takes the attribute and layer names separately, so the output can be compared with
// Astro's by passing Astro's names.
function generateTransitionCSS(
	{ scope, name: transitionName, animate }: TransitionCSSOptions,
	names: TransitionNames,
): string {
	if (typeof (transitionName ?? '') !== 'string') {
		throw new Error(`Invalid transition name {${transitionName}}`);
	}
	// Default to `fade` (similar to `initial`, but snappier)
	let animationName = animate;
	if (!animationName) {
		animationName = 'fade';
	}
	// Unlike Astro, which generates the scope, the scope comes from the user here, so it is
	// escaped like the name when it is used as the name.
	const name = cssesc(reEncode(transitionName || scope), {
		isIdentifier: true,
	});
	const sheet = new ViewTransitionStyleSheet(scope, name, names);

	const animations = getAnimations(animationName);
	if (animations) {
		addPairs(animations, sheet);
	} else if (animationName === 'none') {
		sheet.addFallback('old', 'animation: none; mix-blend-mode: normal;');
		sheet.addModern(
			'old',
			'animation: none; opacity: 0; mix-blend-mode: normal;',
		);
		sheet.addAnimationRaw('new', 'animation: none; mix-blend-mode: normal;');
		sheet.addModern('group', 'animation: none');
	}

	return escapeStyleText(sheet.toString());
}

function getAnimations(
	name: TransitionAnimationValue,
): TransitionDirectionalAnimations | undefined {
	if (name === 'fade') {
		return fade();
	}
	if (name === 'slide') {
		return slide();
	}
	if (typeof name === 'object') {
		return name;
	}
}

function addPairs(
	animations:
		| TransitionDirectionalAnimations
		| Record<string, TransitionAnimationPair>,
	stylesheet: ViewTransitionStyleSheet,
): void {
	for (const [direction, images] of Object.entries(animations)) {
		for (const [image, rules] of Object.entries(
			images as TransitionAnimationPair,
		)) {
			stylesheet.addAnimationPair(direction, image, rules);
		}
	}
}

class ViewTransitionStyleSheet {
	private modern: string[] = [];
	private fallback: string[] = [];
	/** The scope as a quoted and escaped CSS string, for attribute selectors. */
	private scope: string;
	private name: string;
	private names: TransitionNames;

	constructor(scope: string, name: string, names: TransitionNames) {
		this.scope = cssesc(scope, { quotes: 'double', wrap: true });
		this.name = name;
		this.names = names;
	}

	toString(): string {
		const { scope, name } = this;
		const [modern, fallback] = [this.modern, this.fallback].map((rules) =>
			rules.join(''),
		);
		return [
			`[${this.names.attributes.scope}=${scope}] { view-transition-name: ${name}; }`,
			this.layer(modern),
			fallback,
		].join('');
	}

	private layer(cssText: string): string {
		return cssText ? `@layer ${this.names.layer} { ${cssText} }` : '';
	}

	private addRule(target: 'modern' | 'fallback', cssText: string): void {
		this[target].push(cssText);
	}

	addAnimationRaw(image: 'old' | 'new' | 'group', animation: string): void {
		this.addModern(image, animation);
		this.addFallback(image, animation);
	}

	addModern(image: 'old' | 'new' | 'group', animation: string): void {
		const { name } = this;
		this.addRule(
			'modern',
			`::view-transition-${image}(${name}) { ${animation} }`,
		);
	}

	addFallback(image: 'old' | 'new' | 'group', animation: string): void {
		const { scope } = this;
		const { fallback: fallbackAttr, scope: scopeAttr } = this.names.attributes;
		this.addRule(
			'fallback',
			// Two selectors here, the second in case there is an animation on the root.
			`[${fallbackAttr}="${image}"] [${scopeAttr}=${scope}],
			[${fallbackAttr}="${image}"][${scopeAttr}=${scope}] { ${animation} }`,
		);
	}

	addAnimationPair(
		direction: 'forwards' | 'backwards' | string,
		image: 'old' | 'new' | string,
		rules: TransitionAnimation | TransitionAnimation[],
	): void {
		const { scope, name } = this;
		const {
			direction: directionAttr,
			fallback: fallbackAttr,
			scope: scopeAttr,
		} = this.names.attributes;
		const animation = stringifyAnimation(rules);
		const prefix =
			direction === 'backwards'
				? `[${directionAttr}=back]`
				: direction === 'forwards'
					? ''
					: // Quote custom direction names so values that are not valid CSS identifiers
						// (e.g. names starting with a digit or containing spaces) still match.
						`[${directionAttr}=${cssesc(direction, { quotes: 'double', wrap: true })}]`;
		this.addRule(
			'modern',
			`${prefix}::view-transition-${image}(${name}) { ${animation} }`,
		);
		this.addRule(
			'fallback',
			`${prefix}[${fallbackAttr}="${image}"] [${scopeAttr}=${scope}],
			${prefix}[${fallbackAttr}="${image}"][${scopeAttr}=${scope}] { ${animation} }`,
		);
	}
}

type AnimationBuilder = {
	toString(): string;
	[key: string]: string[] | ((k: string) => string);
};

// Keep animation values within their declaration while preserving valid CSS functions and strings.
const CSS_VALUE_DELIMITERS = /[;{}]/g;

function escapeCSSValue(value: string | number): string {
	return value
		.toString()
		.replace(
			CSS_VALUE_DELIMITERS,
			(character) => `\\${character.charCodeAt(0).toString(16).toUpperCase()} `,
		);
}

function addAnimationProperty(
	builder: AnimationBuilder,
	prop: string,
	value: string | number,
): void {
	const escapedValue = escapeCSSValue(value);
	const arr = builder[prop];
	if (Array.isArray(arr)) {
		arr.push(escapedValue);
	} else {
		builder[prop] = [escapedValue];
	}
}

function animationBuilder(): AnimationBuilder {
	return {
		toString() {
			let out = '';
			for (const k in this) {
				const value = this[k];
				if (Array.isArray(value)) {
					out += `\n\t${k}: ${value.join(', ')};`;
				}
			}
			return out;
		},
	};
}

function stringifyAnimation(
	anim: TransitionAnimation | TransitionAnimation[],
): string {
	if (Array.isArray(anim)) {
		return stringifyAnimations(anim);
	}
	return stringifyAnimations([anim]);
}

function stringifyAnimations(anims: TransitionAnimation[]): string {
	const builder = animationBuilder();

	for (const anim of anims) {
		if (anim.duration) {
			addAnimationProperty(
				builder,
				'animation-duration',
				toTimeValue(anim.duration),
			);
		}
		if (anim.easing) {
			addAnimationProperty(builder, 'animation-timing-function', anim.easing);
		}
		if (anim.direction) {
			addAnimationProperty(builder, 'animation-direction', anim.direction);
		}
		if (anim.delay) {
			addAnimationProperty(builder, 'animation-delay', anim.delay);
		}
		if (anim.fillMode) {
			addAnimationProperty(builder, 'animation-fill-mode', anim.fillMode);
		}
		addAnimationProperty(builder, 'animation-name', anim.name);
	}

	return builder.toString();
}

function toTimeValue(num: number | string): string {
	return typeof num === 'number' ? `${num}ms` : num;
}

// The CSS is meant to be put in a `<style>` element, so `</style>` must not end it early.
function escapeStyleText(value: string): string {
	return value.replace(/</g, '\\3C ');
}

// Chrome (121) accepts custom-idents for view-transition-names as generated by cssesc,
// but it just ignores them during view transitions if they contain escaped 7-bit ASCII characters
// like \<space> or \. A special case are digits and minus at the beginning of the string,
// which cssesc also encodes as \xx
const reEncodeValidChars: string[] =
	'0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
		.split('')
		.reduce((v, c) => {
			v[c.charCodeAt(0)] = c;
			return v;
		}, [] as string[]);
const reEncodeInValidStart: string[] = '-0123456789_'
	.split('')
	.reduce((v, c) => {
		v[c.charCodeAt(0)] = c;
		return v;
	}, [] as string[]);

function reEncode(s: string): string {
	let result = '';
	let codepoint: number | undefined;
	// we work on codepoints that might use more than 16bit, not character codes.
	// so the index will often step by 1 as usual or by 2 if the codepoint is greater than 0xFFFF
	for (let i = 0; i < s.length; i += (codepoint ?? 0) > 0xffff ? 2 : 1) {
		codepoint = s.codePointAt(i);
		if (codepoint !== undefined) {
			// A character in the range \x00 - \x7f that is not one of the reEncodeValidChars is
			// replaced with its hex value escaped by an underscore. The underscore itself (code 95)
			// is encoded as two underscores to avoid collisions between original and encoded strings.
			// All other values are just copied over
			result +=
				codepoint < 0x80
					? codepoint === 95
						? '__'
						: (reEncodeValidChars[codepoint] ??
							`_${codepoint.toString(16).padStart(2, '0')}`)
					: String.fromCodePoint(codepoint);
		}
	}
	// Digits and minus sign at the beginning of the string are special, so we simply prepend an underscore
	return reEncodeInValidStart[result.codePointAt(0) ?? 0]
		? `_${result}`
		: result;
}
