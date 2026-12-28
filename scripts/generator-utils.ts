/**
 * Shared helpers for template generators.
 *
 * Both generate-react-templates.ts and generate-vue-templates.ts call into
 * extractCustomTypeImports / formatCustomTypeImports to decide which
 * non-primitive parameter types need an `import type` line. Sibling `Wa*`
 * element types (WaCarouselItem) default-import from their own module;
 * other names named-import from the component's importPath.
 */

import { CSS_METADATA } from './css-metadata.js';
import { toCamelCase, toKebabCase } from '../src/utils/naming.js';
import type { ComponentProp } from '../src/utils/registry/types.js';
import { deprecatedValuesNote } from '../src/utils/registry/deprecated-values.js';
import type {
  CSSCustomProperty,
  CSSPart,
  MethodParameter,
} from '../src/utils/metadata-types.js';
import type { WrapperMethod } from '../src/utils/registry/deprecated-methods.js';

export const DOM_GLOBALS = new Set([
  // Element / event types
  'HTMLElement',
  'HTMLVideoElement',
  'Element',
  'Node',
  'Event',
  'CustomEvent',
  'MouseEvent',
  'KeyboardEvent',
  'FocusEvent',
  'InputEvent',
  'PointerEvent',
  'TouchEvent',
  'WheelEvent',
  'AddEventListenerOptions',
  'EventListenerOptions',
  // DOM observers / scrolling
  'ResizeObserverEntry',
  'IntersectionObserverEntry',
  'MutationRecord',
  'FocusOptions',
  'ScrollBehavior',
  'ScrollIntoViewOptions',
  // Web APIs
  'File',
  'FileList',
  'FormData',
  'Blob',
  'URL',
  'URLSearchParams',
  'Headers',
  'Request',
  'Response',
  'ReadableStream',
  'WritableStream',
  'AbortController',
  'AbortSignal',
  // JS built-ins
  'Array',
  'Object',
  'Map',
  'Set',
  'WeakMap',
  'WeakSet',
  'Date',
  'Promise',
  'Error',
  'RegExp',
  'Record',
  'Symbol',
  'Number',
  'String',
  'Boolean',
]);

/**
 * A method's parameter list as every wrapper declares it: `name?: Type` for a
 * parameter the metadata marks optional, `name: Type` otherwise. React, Vue,
 * Angular and the Pro typecheck shim all write it through here, so the three
 * frameworks agree on which arguments a call may leave out (issue #108).
 */
export function formatParameters(
  parameters: readonly MethodParameter[] | undefined
): string {
  return (parameters ?? [])
    .map((p) => `${p.name}${p.optional ? '?' : ''}: ${p.type}`)
    .join(', ');
}

/** True when a method can be called with no arguments. */
export function callableWithoutArguments(method: {
  parameters?: readonly MethodParameter[];
}): boolean {
  return (method.parameters ?? []).every((p) => p.optional);
}

export function extractCustomTypeImports(
  methods: {
    parameters?: Array<{ name: string; type: string }>;
    returns?: string;
  }[]
): string[] {
  const found = new Set<string>();
  for (const m of methods) {
    const types = [...(m.parameters ?? []).map((p) => p.type), m.returns ?? ''];
    for (const type of types) {
      for (const id of type.match(/\b[A-Z][A-Za-z0-9_]*\b/g) ?? []) {
        if (!DOM_GLOBALS.has(id)) found.add(id);
      }
    }
  }
  return [...found].sort();
}

/**
 * `WaCarouselItem` is a default export from `carousel-item.js`, not a named
 * export of `carousel.js`. Types that match `Wa` + a component PascalCase
 * name are imported from that sibling module; everything else stays a named
 * import from the component's own `importPath` (e.g. `ToastCreateOptions`).
 */
export function formatCustomTypeImports(
  methods: {
    parameters?: Array<{ name: string; type: string }>;
    returns?: string;
  }[],
  selfImportPath: string,
  /** An element type the Template imports already, under this name. */
  importedType?: string
): string {
  const siblingLines: string[] = [];
  const namedFromSelf: string[] = [];

  for (const typeName of extractCustomTypeImports(methods)) {
    if (typeName === importedType) continue;
    const kebab = waElementTypeToKebab(typeName);
    if (kebab) {
      siblingLines.push(
        `import type ${typeName} from '@awesome.me/webawesome/dist/components/${kebab}/${kebab}.js';\n`
      );
    } else {
      namedFromSelf.push(typeName);
    }
  }

  let source = siblingLines.join('');
  if (namedFromSelf.length > 0) {
    source += `import type { ${namedFromSelf.join(', ')} } from '${selfImportPath}';\n`;
  }
  return source;
}

function waElementTypeToKebab(typeName: string): string | null {
  if (!/^Wa[A-Z]/.test(typeName)) return null;
  return toKebabCase(typeName.slice(2));
}

import fs from 'fs-extra';
import prettier from 'prettier';

/**
 * Format generator output with prettier before writing.
 *
 * The template generators emit raw concatenated strings. The lint-staged
 * pre-commit hook reformats `.ts` / `.tsx` / `.vue` / `.css` files via
 * `prettier --write`, but only on staged files at commit time. Formatting
 * inside the generator keeps `pnpm generate:*` output identical to what
 * lint-staged would produce, so generators can be re-run without showing
 * whitespace-only diffs and downstream snapshot fixtures stay stable.
 *
 * Resolves prettier config via `prettier.resolveConfig(filePath)` so a
 * future `.prettierrc.json` is honored without changes here. Defaults
 * to no config (prettier defaults) when none is found, matching the
 * current repo state.
 */
export async function formatWithPrettier(
  filePath: string,
  content: string
): Promise<string> {
  const config = (await prettier.resolveConfig(filePath)) ?? {};
  return prettier.format(content, { ...config, filepath: filePath });
}

/**
 * Convenience wrapper combining `formatWithPrettier` with `fs.writeFile`.
 * Use everywhere a generator currently calls `fs.writeFile(path, content)`.
 */
export async function writeFormatted(
  filePath: string,
  content: string
): Promise<void> {
  // Prettier settles a long function type with a union result only on its
  // second pass (Data Grid's `getColumnFacets`), and format:check would object.
  const once = await formatWithPrettier(filePath, content);
  await fs.writeFile(filePath, await formatWithPrettier(filePath, once));
}

/**
 * The `import type` lines a Template needs for its events' handler types.
 *
 * The type itself is already resolved in the metadata (`eventType`), by
 * `scripts/event-types.ts`, so all three generators read one answer and none
 * of them decides a type. Framework-specific naming (`onBlur`, `blurEvent`)
 * is a separate concern and stays in each generator.
 *
 * Native events carry no `eventTypeModule`: their types (`FocusEvent`,
 * `Event`) are DOM globals. Each Web Awesome class is imported from its own
 * file, because the `dist/events/events.js` barrel omits some of them (the
 * accordion's). Paths name the free package; the CLI swaps them for Pro.
 *
 * See docs/adr/0005-event-types-come-from-web-awesome-event-classes.md.
 */
export function formatEventTypeImports(
  events: ReadonlyArray<{ eventType: string; eventTypeModule?: string }>
): string {
  const byModule = new Map<string, Set<string>>();
  for (const event of events) {
    if (!event.eventTypeModule) continue;
    const types = byModule.get(event.eventTypeModule) ?? new Set<string>();
    types.add(event.eventType);
    byModule.set(event.eventTypeModule, types);
  }
  return [...byModule]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([module, types]) =>
        `import type { ${[...types].sort().join(', ')} } from '@awesome.me/webawesome/dist/events/${module}.js';\n`
    )
    .join('');
}

/**
 * The expression a generated listener passes on to the consumer's handler.
 * Every listener receives `e: Event`, so a handler typed `Event` gets `e`
 * as-is and any narrower type gets `e as <Type>`: a cast to `Event` would
 * assert nothing, and the ESLint setup is not type-aware enough to flag it.
 */
export function handlerArgument(eventType: string): string {
  return eventType === 'Event' ? 'e' : `e as ${eventType}`;
}

/**
 * The first statement of a handler a Template registers on its element; see
 * `listenerGuard()` for the one exception.
 * Web Awesome's events bubble, so a Dropdown inside a Dialog reaches the
 * Dialog's listener with its own `wa-hide`, and a nested TreeItem reaches its
 * parent's with its own `wa-expand` (#213). Every event a component documents
 * is dispatched on its own element (or retargeted to it from its shadow
 * root), so a Template forwards an event only when that element fired it; a
 * descendant's event is the descendant's to report.
 */
export const OWN_TARGET_GUARD = 'if (e.target !== e.currentTarget) return;';

/**
 * Controls that move focus onto their own options, which are children of the
 * element: Select when its list opens, Combobox when an option is clicked.
 */
const FOCUSES_OPTIONS: ReadonlySet<string> = new Set(['select', 'combobox']);

/**
 * The guard for one event of one component: `OWN_TARGET_GUARD`, except for the
 * `focus` and `blur` of a control whose options take focus. There the target
 * does not say whether the user came or left, so the handler drops a move that
 * stays inside the element and keeps one that leaves from an option (#341).
 */
export function listenerGuard(
  componentKey: string,
  eventName: string,
  typed = true
): string {
  if (
    !FOCUSES_OPTIONS.has(componentKey) ||
    (eventName !== 'focus' && eventName !== 'blur')
  ) {
    return OWN_TARGET_GUARD;
  }
  return typed
    ? 'if ((e.currentTarget as Node).contains((e as FocusEvent).relatedTarget as Node | null)) return;'
    : 'if (e.currentTarget.contains(e.relatedTarget)) return;';
}

/**
 * The DOM event a Template listens for to report a component's event. For
 * `focus` and `blur` that is `focusin` and `focusout`, which the browser fires
 * on the element once whenever focus enters or leaves it. The component's own
 * `focus` and `blur` do not: Color Picker keeps the `blur` of its hex field to
 * itself, Slider and Rich Text Editor dispatch both a second time (#337).
 */
export function listenedEvent(eventName: string): string {
  if (eventName === 'focus') return 'focusin';
  if (eventName === 'blur') return 'focusout';
  return eventName;
}

/**
 * What follows a CSS part's or custom property's name in the header comment:
 * its description, or for a Pro component, whose metadata has none, only
 * whether it is deprecated.
 */
function cssNote(member: CSSPart | CSSCustomProperty): string {
  if (member.description) return `: ${member.description}`;
  return 'deprecated' in member ? ' (deprecated)' : '';
}

/**
 * Emit a component's CSS template.
 *
 * The header comment (documentation link, custom properties, CSS parts) is
 * identical across all three frameworks. Only the selector block genuinely
 * differs: Angular scopes styles to the host element and sets
 * `display: contents` so the wrapper does not introduce a box, while React and
 * Vue scope to a class named after the component and leave the body empty.
 *
 * This lived three times over. The Angular copy had drifted: it hardcoded the
 * documentation URL rather than reading `docsUrl` from the metadata, so a
 * component needing a non-standard link was silently given the derived one.
 * See issue #30.
 */
export function generateCssTemplate(
  componentName: string,
  options: { selector: string; body: string }
): string {
  const kebabName = toKebabCase(componentName);
  const metadata = CSS_METADATA[kebabName];
  const docsUrl =
    metadata?.docsUrl || `https://webawesome.com/docs/components/${kebabName}`;

  let content = `/**
 * ${componentName} Component Styles
 * Documentation: ${docsUrl}
 *
`;

  if (metadata?.customProperties && metadata.customProperties.length > 0) {
    content += ` * CSS Custom Properties:\n`;
    metadata.customProperties.forEach((prop) => {
      const suffix = prop.default ? ` (default: ${prop.default})` : '';
      content += ` * - ${prop.name}${cssNote(prop)}${suffix}\n`;
    });
  } else {
    content += ` * CSS Custom Properties:\n * (No custom properties defined for this component)\n`;
  }

  content += ` *\n`;

  if (metadata?.parts && metadata.parts.length > 0) {
    content += ` * CSS Parts:\n`;
    metadata.parts.forEach((part) => {
      content += ` * - ${part.name}${cssNote(part)}\n`;
    });
  }

  content += ` */\n${options.selector} {\n${options.body}\n}\n`;

  return content;
}

/**
 * The attribute values an enumerated boolean is written as: `spellcheck` is
 * `{ true: 'true', false: 'false' }`, `autocorrect` `{ true: 'on', false: 'off' }`.
 */
export type KeywordPair = NonNullable<ComponentProp['keywords']>;

/** A registry prop Web Awesome reads by keyword, with its pair narrowed. */
export interface EnumeratedProp {
  name: string;
  keywords: KeywordPair;
}

/**
 * The props of a component Web Awesome reads as enumerated attributes rather
 * than by presence (templates/AGENTS.md rule 11), in registry order.
 *
 * All three generators write these, each in its framework's own way (an
 * Angular binding, a Vue `hostAttributes()` branch, a React effect). What they
 * share lives here: which props qualify, and how a pair and the pick between
 * its two keywords are spelled. Every Template spells a pair with the
 * registry's named shape, never as a positional `[on, off]` tuple, so a
 * transposed pair cannot compile into the wrong keyword.
 */
export function enumeratedProps(
  props: readonly ComponentProp[]
): EnumeratedProp[] {
  return props.flatMap(({ name, keywords }) =>
    keywords ? [{ name, keywords }] : []
  );
}

/** A pair as the object literal Templates emit: `{ true: 'on', false: 'off' }`. */
export function keywordPairLiteral(keywords: KeywordPair): string {
  return `{ true: '${keywords.true}', false: '${keywords.false}' }`;
}

/**
 * The expression that picks a pair's keyword for the boolean expression
 * `value`: `autocorrect ? 'on' : 'off'`.
 */
export function keywordExpression(
  value: string,
  keywords: KeywordPair
): string {
  return `${value} ? '${keywords.true}' : '${keywords.false}'`;
}

/**
 * The JSDoc lines a Template writes above one prop declaration, at `indent`
 * (issue #129). Without a deprecation this is the one-line
 * `/** description *\/` the React and Angular generators already wrote,
 * unchanged. A prop with `deprecatedValues` gets `deprecatedValuesNote()` as
 * a paragraph of its own (issue #153), and a prop whose registry entry is
 * `deprecated` a block ending in a `@deprecated <message>` tag, which is what
 * makes a consumer's editor strike the prop through.
 *
 * `describe: false` is for a Template that does not document its props
 * (Vue): the description is left out, so a prop with neither kind of
 * deprecation gets no comment.
 *
 * Throws on a `*\/` in any text: it would close the comment early and leave
 * the rest of the message as code.
 */
export function propJsdocLines(
  prop: Pick<
    ComponentProp,
    'description' | 'deprecated' | 'values' | 'deprecatedValues'
  >,
  indent: string,
  { describe = true }: { describe?: boolean } = {}
): string[] {
  const description = describe ? prop.description : undefined;
  const note = deprecatedValuesNote(prop);
  const { deprecated } = prop;
  for (const text of [description, note, deprecated]) {
    if (text?.includes('*/')) {
      throw new Error(`Prop JSDoc text cannot contain "*/": ${text}`);
    }
  }
  const paragraphs = [description, note].filter(
    (text): text is string => !!text
  );
  if (deprecated) paragraphs.push(`@deprecated ${deprecated}`);
  if (paragraphs.length === 0) return [];
  if (paragraphs.length === 1) return [`${indent}/** ${paragraphs[0]} */`];
  return [
    `${indent}/**`,
    ...paragraphs.flatMap((text, i) => [
      ...(i > 0 ? [`${indent} *`] : []),
      `${indent} * ${text}`,
    ]),
    `${indent} */`,
  ];
}

/**
 * The JSDoc lines a Template writes above one method: its description where
 * the Template documents methods (React), and the `@deprecated` tag of a
 * method the registry keeps in `deprecatedMethods`.
 */
export function methodJsdocLines(
  method: Pick<WrapperMethod, 'description' | 'deprecated'>,
  indent: string,
  options: { describe?: boolean } = {}
): string[] {
  return propJsdocLines(method, indent, options);
}

/** Whether a Template sets this prop as a property, see `propertyProps`. */
export function isSetAsProperty(prop: ComponentProp): boolean {
  return Boolean(prop.javascriptOnly || prop.alsoAccepts);
}

/**
 * The registry props a Template sets as JavaScript properties: the ones Web
 * Awesome reads no other way (Slider's `valueFormatter`), and the ones that
 * also take a list or a function, which no attribute can carry (Rich Text
 * Editor's `text-colors`). Templates keep them out of the attribute path, see
 * `restorePropertyHelper`. `property` is the name on the element, which is
 * also the identifier a Template uses.
 */
export function propertyProps(
  props: readonly ComponentProp[]
): (ComponentProp & { property: string })[] {
  return props
    .filter(isSetAsProperty)
    .map((prop) => ({ ...prop, property: toCamelCase(prop.name) }));
}

/**
 * The type a Template declares for a prop it sets as a property: the field's own
 * type on the Web Awesome element, so it follows the package rather than a
 * copy (`WaSlider['valueFormatter']`).
 */
export function propertyPropType(
  elementType: string,
  propName: string
): string {
  return `${elementType}['${toCamelCase(propName)}']`;
}

/**
 * The module-level helpers every Template with a `onceReady` prop carries.
 *
 * `registered` has to come before the element's first render. An element that
 * exists already takes the value at once. For one still loading, the platform
 * resolves `whenDefined()` before it upgrades the elements, so the first
 * continuation runs ahead of Lit's first update; one more `then` would be late.
 */
export function whenReadyHelper(typed: boolean): string {
  const signature = typed
    ? "function whenReady(el: HTMLElement, moment: 'registered' | 'rendered', apply: () => void): () => void"
    : 'function whenReady(el, moment, apply)';
  const rendered = typed
    ? '(el as { updateComplete?: Promise<unknown> }).updateComplete'
    : 'el.updateComplete';
  const differs = typed
    ? 'function differs(a: unknown, b: unknown): boolean'
    : 'function differs(a, b)';
  return `
/**
 * Run \`apply\` once the element is registered, or has rendered as well: it
 * loses or misreads some settings that are there earlier. Returns a function
 * that calls it off.
 */
${signature} {
  if (moment === 'registered' && customElements.get(el.localName)) {
    apply();
    return () => {};
  }
  let wanted = true;
  void customElements.whenDefined(el.localName).then(async () => {
    if (moment === 'rendered') await ${rendered};
    if (wanted) apply();
  });
  return () => {
    wanted = false;
  };
}

/**
 * Whether two lists hold different entries. Handing the element back the state
 * it just reported would make it ask the server again.
 */
${differs} {
  return JSON.stringify(a) !== JSON.stringify(b);
}
`;
}

/** Props whose first value takes another way in, see `onceReadyStatement`. */
export function hasStartStatement(prop: { property: string }): boolean {
  return prop.property === 'filters' || prop.property === 'data';
}

/**
 * The statement that sets a `onceReady` prop. `start` is the first value a
 * wrapper sets.
 *
 * - Filters set through their accessor send the grid back to its first page,
 *   which is right for a change but loses a start `page`. `setState()`, the
 *   grid's own way to restore a view, keeps it.
 * - An empty first `data` list is what the grid starts with, and setting it
 *   would cut a start `page` back to 0 before the rows arrive.
 */
export function onceReadyStatement(
  prop: ComponentProp & { property: string },
  value: string,
  start: boolean,
  typed: boolean
): string {
  const { property } = prop;
  if (property === 'filters' && start) {
    const page = typed ? '(el as unknown as { page: number }).page' : 'el.page';
    return `el.setState?.({ version: 1, filters: ${value}, page: ${page} });`;
  }
  if (property === 'data' && start) {
    return `if (${value}.length > 0) el.data = ${value};`;
  }
  return prop.onceReady === 'registered'
    ? `if (differs(el.${property}, ${value})) el.${property} = ${value};`
    : `el.${property} = ${value};`;
}

/** The registry props that take a `Date` beside text (Counter's `date`). */
export function dateProps(props: readonly ComponentProp[]): ComponentProp[] {
  return props.filter((prop) => prop.acceptsDate);
}

/**
 * The module-level helper every Template with an `acceptsDate` prop carries.
 * The element accepts a `Date` property as well, but a `Date` a consumer
 * builds while rendering is a new object each time, and Counter starts a
 * paused count over whenever its date changes. Equal text changes nothing.
 */
export function dateAttributeHelper(typed: boolean): string {
  const signature = typed
    ? 'function dateAttribute(date: string | Date | undefined): string | undefined'
    : 'function dateAttribute(date)';
  return `
/**
 * Write a date as text: a new \`Date\` for the same moment then leaves the
 * element alone. An invalid one stays readable rather than throwing.
 */
${signature} {
  if (!(date instanceof Date)) return date;
  return Number.isNaN(date.getTime()) ? String(date) : date.toISOString();
}
`;
}

/**
 * The module-level helper every Template with a JavaScript-only prop carries,
 * in TypeScript or JavaScript. A wrapper calls it only after it set the
 * property itself, so an unset prop never touches the element.
 *
 * Before the element registers, the wrapper's value sits on it as an own
 * property, which Lit takes over on upgrade; removing it leaves the
 * element's default to the class. Once registered, the property lives on
 * the prototype, and a new instance holds the element's own default.
 */
export function restorePropertyHelper(typed: boolean): string {
  const signature = typed
    ? 'function restoreProperty<E extends HTMLElement>(el: E, name: keyof E): void'
    : 'function restoreProperty(el, name)';
  const fresh = typed
    ? '(document.createElement(el.localName) as E)[name]'
    : 'document.createElement(el.localName)[name]';
  return `
/**
 * Give a property only JavaScript can set back to the element's own default,
 * after the wrapper set it: before the element registers, the wrapper's value
 * is removed; after that, a new instance holds the default.
 */
${signature} {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = ${fresh};
  }
}
`;
}
