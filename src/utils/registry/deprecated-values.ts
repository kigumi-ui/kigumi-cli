/**
 * How a prop's deprecated values are stated in text: one sentence every
 * Template, docs wrapper and `.jsx` typedef writes into the prop's comment,
 * and the reader that takes it back apart, so a test can hold each surface to
 * the registry's `deprecatedValues`.
 */

import type { ComponentProp } from './types.js';

const NOTE_PREFIX = 'Deprecated values, removed in the next major: ';

/**
 * The values of `prop` a consumer should stop passing, in registry order,
 * each with its replacement. Empty when nothing is deprecated.
 */
export function deprecatedValueEntries(
  prop: Pick<ComponentProp, 'values' | 'deprecatedValues'>
): Array<[value: string, replacement: string]> {
  const deprecated = prop.deprecatedValues ?? {};
  return (prop.values ?? [])
    .filter((value) => Object.hasOwn(deprecated, value))
    .map((value) => [value, deprecated[value]]);
}

/** The values a story control, skill or `llms.txt` may offer: the current ones. */
export function currentValues(
  prop: Pick<ComponentProp, 'values' | 'deprecatedValues'>
): string[] {
  const deprecated = prop.deprecatedValues ?? {};
  return (prop.values ?? []).filter(
    (value) => !Object.hasOwn(deprecated, value)
  );
}

/**
 * The sentence naming `prop`'s deprecated values and their replacements:
 * `Deprecated values, removed in the next major: 'medium' (use 'm').`
 * `undefined` when the prop has none.
 */
export function deprecatedValuesNote(
  prop: Pick<ComponentProp, 'values' | 'deprecatedValues'>
): string | undefined {
  const entries = deprecatedValueEntries(prop);
  if (entries.length === 0) return undefined;
  const list = entries
    .map(([value, replacement]) => `'${value}' (use '${replacement}')`)
    .join(', ');
  return `${NOTE_PREFIX}${list}.`;
}

/**
 * The deprecated values a comment or description states, value to
 * replacement, or `null` when it carries no `deprecatedValuesNote()`.
 */
export function readDeprecatedValuesNote(
  text: string
): Record<string, string> | null {
  const start = text.indexOf(NOTE_PREFIX);
  if (start === -1) return null;
  const rest = text.slice(start + NOTE_PREFIX.length);
  const end = rest.indexOf(').');
  const list = end === -1 ? rest : rest.slice(0, end + 1);
  const found: Record<string, string> = {};
  for (const [, value, replacement] of list.matchAll(
    /'([^']+)' \(use '([^']+)'\)/g
  )) {
    found[value] = replacement;
  }
  return found;
}
