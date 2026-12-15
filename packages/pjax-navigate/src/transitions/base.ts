// Kept free of imports so that `tsdown.config.ts` can load it to write `dist/transitions.css`.
// The stylesheet is kept minified to keep the JS small: as one string, it is smaller after
// minification and compression than when built from helpers or kept formatted.

/**
 * Astro's `viewtransitions.css`, minified, with `pjax…` keyframe names and the given scope
 * attribute.
 * @internal
 */
export function createBaseCSS(scopeAttr: string): string {
	return (
		'@keyframes pjaxFadeInOut{from{opacity:1}to{opacity:0}}' +
		'@keyframes pjaxFadeIn{from{opacity:0;mix-blend-mode:plus-lighter}to{opacity:1;mix-blend-mode:plus-lighter}}' +
		'@keyframes pjaxFadeOut{from{opacity:1;mix-blend-mode:plus-lighter}to{opacity:0;mix-blend-mode:plus-lighter}}' +
		'@keyframes pjaxSlideFromRight{from{transform:translateX(100%)}}' +
		'@keyframes pjaxSlideFromLeft{from{transform:translateX(-100%)}}' +
		'@keyframes pjaxSlideToRight{to{transform:translateX(100%)}}' +
		'@keyframes pjaxSlideToLeft{to{transform:translateX(-100%)}}' +
		'@media (prefers-reduced-motion){' +
		'::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}' +
		`[${scopeAttr}]{animation:none!important}` +
		'}'
	);
}
