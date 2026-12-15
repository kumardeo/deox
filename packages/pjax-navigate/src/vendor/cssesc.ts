/*!
 * cssesc, vendored as an ES module as in Astro (https://github.com/withastro/astro/pull/15669)
 * https://github.com/mathiasbynens/cssesc/blob/cb894eb42f27c8d3cd793f16afe35b3ab38000a1/cssesc.js
 *
 * Copyright Mathias Bynens <https://mathiasbynens.be/>
 *
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of this software and associated documentation files (the
 * "Software"), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish,
 * distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to
 * the following conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
 * LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
 * OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
 * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

const regexAnySingleEscape = /[ -,./:-@[-^`{-~]/;
const regexSingleEscape = /[ -,./:-@[\]^`{-~]/;
const regexExcessiveSpaces =
	/(^|\\+)?(\\[A-F0-9]{1,6})\x20(?![a-fA-F0-9\x20])/g;

export interface CssescOptions {
	/** Escape every character, not only the ones that need it. Defaults to `false`. */
	escapeEverything: boolean;
	/** Escape the value for use as a CSS identifier instead of a string. Defaults to `false`. */
	isIdentifier: boolean;
	/** The quotes the string will be wrapped in, so those are escaped. Defaults to `single`. */
	quotes: 'single' | 'double';
	/** Wrap the result in `quotes`. Ignored for identifiers. Defaults to `false`. */
	wrap: boolean;
}

/**
 * Escapes a value for use in CSS, as a string or, with `isIdentifier`, as an identifier.
 */
export function cssesc(
	string: string,
	options: Partial<CssescOptions> = {},
): string {
	const opts: CssescOptions = {
		escapeEverything: false,
		isIdentifier: false,
		quotes: 'single',
		wrap: false,
		...options,
	};
	const quote = opts.quotes === 'double' ? '"' : "'";
	const { isIdentifier } = opts;

	const firstChar = string.charAt(0);
	let output = '';
	let counter = 0;
	const length = string.length;
	while (counter < length) {
		const character = string.charAt(counter++);
		let codePoint = character.charCodeAt(0);
		let value: string;
		// If it’s not a printable ASCII character…
		if (codePoint < 0x20 || codePoint > 0x7e) {
			if (codePoint >= 0xd800 && codePoint <= 0xdbff && counter < length) {
				// It’s a high surrogate, and there is a next character.
				const extra = string.charCodeAt(counter++);
				if ((extra & 0xfc00) === 0xdc00) {
					// next character is low surrogate
					codePoint = ((codePoint & 0x3ff) << 10) + (extra & 0x3ff) + 0x10000;
				} else {
					// It’s an unmatched surrogate; only append this code unit, in case
					// the next code unit is the high surrogate of a surrogate pair.
					counter--;
				}
			}
			value = `\\${codePoint.toString(16).toUpperCase()} `;
		} else if (opts.escapeEverything) {
			if (regexAnySingleEscape.test(character)) {
				value = `\\${character}`;
			} else {
				value = `\\${codePoint.toString(16).toUpperCase()} `;
			}
		} else if (/[\t\n\f\r\v]/.test(character)) {
			value = `\\${codePoint.toString(16).toUpperCase()} `;
		} else if (
			character === '\\' ||
			(!isIdentifier &&
				((character === '"' && quote === character) ||
					(character === "'" && quote === character))) ||
			(isIdentifier && regexSingleEscape.test(character))
		) {
			value = `\\${character}`;
		} else {
			value = character;
		}
		output += value;
	}

	if (isIdentifier) {
		if (/^-[-\d]/.test(output)) {
			output = `\\-${output.slice(1)}`;
		} else if (/\d/.test(firstChar)) {
			output = `\\3${firstChar} ${output.slice(1)}`;
		}
	}

	// Remove spaces after `\HEX` escapes that are not followed by a hex digit,
	// since they’re redundant. Note that this is only possible if the escape
	// sequence isn’t preceded by an odd number of backslashes.
	output = output.replace(
		regexExcessiveSpaces,
		($0: string, $1: string | undefined, $2: string) => {
			if ($1 && $1.length % 2) {
				// It’s not safe to remove the space, so don’t.
				return $0;
			}
			// Strip the space.
			return ($1 || '') + $2;
		},
	);

	if (!isIdentifier && opts.wrap) {
		return quote + output + quote;
	}
	return output;
}
