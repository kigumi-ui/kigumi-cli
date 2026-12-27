/**
 * Component Registry Types
 *
 * Shared type definitions for component metadata and registry structure.
 */

import type { MethodParameter } from '../metadata-types.js';

export interface ComponentProp {
  name: string;
  type: string;
  values?: string[];
  default?: string;
  description?: string;
  required?: boolean;
  /**
   * For a boolean prop Web Awesome reads as an enumerated attribute rather
   * than by presence: the attribute value meaning true and the one meaning
   * false (`spellcheck` is "true"/"false", `autocorrect` is "on"/"off").
   * Templates write `false` as its keyword instead of dropping the attribute,
   * and leave it off only when the prop is unset, so such a prop takes no
   * `default`.
   */
  keywords?: { true: string; false: string };
  /**
   * Marks a prop that is still accepted but should no longer be used, with
   * the message a consumer sees: what to do instead, and when it goes if
   * Kigumi removes it (a `major` changeset). Every TypeScript Template and
   * docs wrapper carries it as a JSDoc `@deprecated` tag, so editors strike
   * the prop through; the `.jsx` typedef, the stories and the skill API
   * surfaces state it in text (issue #129).
   */
  deprecated?: string;
  /**
   * Values of an enumerated prop that are still accepted but should no
   * longer be used, each mapped to the value that replaces it
   * (`{ medium: 'm' }`). The values stay in `values`, so code passing them
   * keeps compiling. Every Template, docs wrapper and skill API surface names
   * them in the prop's comment (`deprecatedValuesNote()`); stories, skills and
   * `llms.txt` offer only the current values. `validate:cem-sync` lets a
   * value marked here leave the CEM without failing.
   */
  deprecatedValues?: Readonly<Record<string, string>>;
  /**
   * Marks a prop Web Awesome reads only as a JavaScript property, with no
   * attribute, such as Slider's `valueFormatter`. `type` then names its
   * kind (`function`, `object`, `array`), while every Template takes the
   * exact type from the Web Awesome package (`WaSlider['valueFormatter']`).
   * Templates set it on the element as a property, also when it changes
   * later or the element registers after the first render, and give the
   * element its own default back when the prop is taken away. Such a prop
   * names a field in the component metadata, never an attribute, and takes
   * no `default` or `values`.
   */
  javascriptOnly?: true;
  /**
   * Marks a `string` prop that also takes a `Date` (Counter's `date`).
   * Templates write a `Date` as its ISO text, so it stays an attribute and a
   * new but equal `Date` changes nothing on the element.
   */
  acceptsDate?: true;
  /**
   * Marks a `string` prop that also takes a list (Rich Text Editor's
   * `text-colors`) or a function (Data Grid's `child-rows`), which no
   * attribute can carry. Templates set it on the element as a property, text
   * included, the way they set a `javascriptOnly` prop, and take its exact
   * type from the Web Awesome package. It keeps its attribute name and takes
   * no `default` or `values`.
   */
  alsoAccepts?: 'list' | 'function';
  /**
   * When a Template may set a `javascriptOnly` prop the element loses or
   * misreads if it is there too early. Data Grid's `sort` and four more sit
   * behind plain accessors instead of reactive properties: Lit does not take
   * over a value set before the element registers, which would stay on the
   * element as an own property and hide the accessor for good.
   *
   * - `registered`: as soon as the element exists, before its first render, so
   *   a grid in server mode asks once, with the sorting and filters.
   * - `rendered`: after the first render. Rows (`data`) that are there earlier
   *   get the row height of `size="m"` whatever the size, and overlap in a
   *   larger grid; `selectedKeys` needs the rows.
   */
  onceReady?: 'registered' | 'rendered';
}

/**
 * A public method Web Awesome no longer documents but whose element still
 * has it. The component metadata drops it with the manifest, so the registry
 * keeps it until Kigumi's next major: a method a consumer calls today must
 * not disappear in a minor release. Every generator, the Pro typecheck shim
 * and the function harnesses read it through `componentMethods()`.
 */
export interface DeprecatedMethod {
  name: string;
  parameters?: MethodParameter[];
  /** The message a consumer sees: what to do instead, and when it goes. */
  deprecated: string;
}

export interface ComponentDefinition {
  name: string;
  tagName: string;
  category: string;
  description: string;
  dependencies: string[];
  files: {
    react?: string[];
    vue?: string[];
    angular?: string[];
  };
  props: ComponentProp[];
  deprecatedMethods?: readonly DeprecatedMethod[];
  importPath: string;
  tier: 'free' | 'pro';
}

export interface ComponentRegistry {
  [key: string]: ComponentDefinition;
}
