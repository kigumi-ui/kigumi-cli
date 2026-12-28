#!/usr/bin/env tsx
/* eslint-disable no-console */
/**
 * Vue Template Generator
 *
 * Generates Vue SFC templates for all components in the registry.
 * Creates TypeScript and JavaScript variants, plus CSS. No test file: the
 * function harnesses prove the TypeScript Templates (issue #80).
 *
 * Key design decisions:
 * - No named slot bridging: users apply slot="name" directly on children (WA-idiomatic)
 * - v-model via defineModel() for form controls (value) and toggleable components (open/checked)
 * - Separate onMounted/onBeforeUnmount hooks (not nested). Cleanup runs before
 *   unmount because Vue nulls template refs first: an onUnmounted hook reads
 *   `elementRef.value === null` and never removes the listeners (issue #76)
 */

import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getAllComponents,
  type ComponentDefinition,
} from '../src/utils/registry.js';
import { toCamelCase, toPascalCase } from '../src/utils/naming.js';
import { COMPONENT_METADATA } from '../src/utils/component-metadata.js';
import { componentMethods } from '../src/utils/registry/deprecated-methods.js';
import {
  formatCustomTypeImports,
  formatEventTypeImports,
  formatParameters,
  handlerArgument,
  listenedEvent,
  isSetAsProperty,
  propertyProps,
  dateAttributeHelper,
  dateProps,
  propertyPropType,
  listenerGuard,
  OWN_TARGET_GUARD,
  enumeratedProps,
  generateCssTemplate,
  keywordPairLiteral,
  restorePropertyHelper,
  onceReadyStatement,
  whenReadyHelper,
  writeFormatted,
  methodJsdocLines,
  propJsdocLines,
} from './generator-utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');
const TEMPLATES_DIR = path.join(PROJECT_ROOT, 'templates', 'vue');

// Components that support v-model on `value` (form controls with wa-input or input event)
const VALUE_MODEL_COMPONENTS = new Set([
  'input',
  'textarea',
  'select',
  'combobox',
  'number-input',
  'otp-input',
  'tag-input',
  'slider',
  'rating',
  'rich-text-editor',
  'radio-group',
  'color-picker',
]);

// Components that support v-model on `checked`
const CHECKED_MODEL_COMPONENTS = new Set(['checkbox', 'switch']);

// Components that support v-model:open
const OPEN_MODEL_COMPONENTS = new Set([
  'dialog',
  'drawer',
  'details',
  'dropdown',
  'lightbox',
  'popover',
  'tooltip',
]);

// The input event name for value model sync (most use 'input', some use 'wa-input')
function getValueInputEvent(componentKey: string): string {
  const metadata = COMPONENT_METADATA[componentKey];
  if (!metadata) return 'input';
  const eventNames = metadata.events.map((e) => e.name);
  // Prefer 'input' (native), fallback to 'wa-input', then 'change'
  if (eventNames.includes('input')) return 'input';
  if (eventNames.includes('wa-input')) return 'wa-input';
  if (eventNames.includes('change')) return 'change';
  return 'input';
}

/**
 * Convert TypeScript type to Vue prop type
 */
function convertToVuePropType(tsType: string): string {
  switch (tsType.toLowerCase()) {
    case 'string':
      return 'String';
    case 'number':
      return 'Number';
    case 'boolean':
      return 'Boolean';
    case 'array':
      return 'Array';
    case 'object':
      return 'Object';
    case 'function':
      return 'Function';
    default:
      return 'String';
  }
}

/**
 * Convert event name to PascalCase handler name
 */
function pascalCase(str: string): string {
  return toPascalCase(str);
}

/**
 * Determine the value type for a component's model
 */
function getModelValueType(
  componentKey: string,
  component: ComponentDefinition
): string {
  if (CHECKED_MODEL_COMPONENTS.has(componentKey)) return 'boolean';
  const valueProp = component.props.find((p) => p.name === 'value');
  if (valueProp) {
    if (valueProp.type === 'number') return 'number';
    return 'string';
  }
  return 'string';
}

// =============================================================================
// Shared helpers for building listener registration/cleanup code
// =============================================================================

interface ListenerEntry {
  event: string;
  handlerName: string;
  // TypeScript handler body (with type casts)
  tsBody: string;
  // JavaScript handler body (no types)
  jsBody: string;
}

/**
 * The element type a model sync reads or writes through: `HTMLElement` plus
 * the one property it touches. Structural rather than the Web Awesome class,
 * because a Pro element's typecheck shim declares no properties, and a
 * number model's element writes `''` when cleared. Never `any`: a consumer's
 * lint rejects it (issue #136).
 */
function modelHost(property: string, type: string): string {
  return `HTMLElement & { ${property}: ${type} }`;
}

/**
 * Build the unified list of event listeners for a component.
 * Merges component events (emit) with model sync events, deduplicating
 * events that serve both purposes (e.g. wa-show emits AND syncs open model).
 */
function buildListenerEntries(
  componentKey: string,
  metadata: { events: Array<{ name: string; eventType: string }> },
  modelType: string,
  hasValueModel: boolean,
  hasCheckedModel: boolean,
  hasOpenModel: boolean
): ListenerEntry[] {
  const entries: ListenerEntry[] = [];
  const readValue = `(e.target as ${modelHost('value', modelType)}).value`;
  const readChecked = `(e.target as ${modelHost('checked', 'boolean')}).checked`;
  const usedEvents = new Set<string>();

  // Determine which events are used by models
  const modelEvents = new Set<string>();
  if (hasValueModel) modelEvents.add(getValueInputEvent(componentKey));
  if (hasCheckedModel) modelEvents.add('change');
  if (hasOpenModel) {
    modelEvents.add('wa-show');
    modelEvents.add('wa-hide');
  }

  // Component events from metadata — merge with model sync where needed
  for (const event of metadata.events) {
    const eventType = event.eventType;
    const handlerName = `handle${pascalCase(event.name)}`;
    usedEvents.add(event.name);

    // Check if this event also drives a model sync
    if (hasValueModel && event.name === getValueInputEvent(componentKey)) {
      entries.push({
        event: event.name,
        handlerName,
        tsBody: `(e: Event) => { ${OWN_TARGET_GUARD} model.value = ${readValue}; emit('${event.name}', ${handlerArgument(eventType)}); }`,
        jsBody: `(e) => { ${OWN_TARGET_GUARD} model.value = e.target.value; emit('${event.name}', e); }`,
      });
    } else if (hasCheckedModel && event.name === 'change') {
      entries.push({
        event: event.name,
        handlerName,
        tsBody: `(e: Event) => { ${OWN_TARGET_GUARD} model.value = ${readChecked}; emit('${event.name}', ${handlerArgument(eventType)}); }`,
        jsBody: `(e) => { ${OWN_TARGET_GUARD} model.value = e.target.checked; emit('${event.name}', e); }`,
      });
    } else if (hasOpenModel && event.name === 'wa-show') {
      entries.push({
        event: event.name,
        handlerName,
        tsBody: `(e: Event) => { ${OWN_TARGET_GUARD} open.value = true; emit('${event.name}', ${handlerArgument(eventType)}); }`,
        jsBody: `(e) => { ${OWN_TARGET_GUARD} open.value = true; emit('${event.name}', e); }`,
      });
    } else if (hasOpenModel && event.name === 'wa-hide') {
      entries.push({
        event: event.name,
        handlerName,
        tsBody: `(e: Event) => { ${OWN_TARGET_GUARD} open.value = false; emit('${event.name}', ${handlerArgument(eventType)}); }`,
        jsBody: `(e) => { ${OWN_TARGET_GUARD} open.value = false; emit('${event.name}', e); }`,
      });
    } else {
      entries.push({
        event: event.name,
        handlerName,
        tsBody: `(e: Event) => { ${listenerGuard(componentKey, event.name)} emit('${event.name}', ${handlerArgument(eventType)}); }`,
        jsBody: `(e) => { ${listenerGuard(componentKey, event.name, false)} emit('${event.name}', e); }`,
      });
    }
  }

  // Model-only events not already covered by component events
  if (hasValueModel) {
    const inputEvent = getValueInputEvent(componentKey);
    if (!usedEvents.has(inputEvent)) {
      entries.push({
        event: inputEvent,
        handlerName: 'handleModelInput',
        tsBody: `(e: Event) => { ${OWN_TARGET_GUARD} model.value = ${readValue}; }`,
        jsBody: `(e) => { ${OWN_TARGET_GUARD} model.value = e.target.value; }`,
      });
    }
  }
  if (hasCheckedModel && !usedEvents.has('change')) {
    entries.push({
      event: 'change',
      handlerName: 'handleModelChange',
      tsBody: `(e: Event) => { ${OWN_TARGET_GUARD} model.value = ${readChecked}; }`,
      jsBody: `(e) => { ${OWN_TARGET_GUARD} model.value = e.target.checked; }`,
    });
  }
  if (hasOpenModel) {
    if (!usedEvents.has('wa-show')) {
      entries.push({
        event: 'wa-show',
        handlerName: 'handleOpenShow',
        tsBody: `(e: Event) => { ${OWN_TARGET_GUARD} open.value = true; }`,
        jsBody: `(e) => { ${OWN_TARGET_GUARD} open.value = true; }`,
      });
    }
    if (!usedEvents.has('wa-hide')) {
      entries.push({
        event: 'wa-hide',
        handlerName: 'handleOpenHide',
        tsBody: `(e: Event) => { ${OWN_TARGET_GUARD} open.value = false; }`,
        jsBody: `(e) => { ${OWN_TARGET_GUARD} open.value = false; }`,
      });
    }
  }

  return entries;
}

// Components whose previous Vue wrappers exposed imperative methods that
// WA 3.5.0+ has marked `private` in the CEM. The methods are filtered out
// by `parse-custom-elements.ts`, so the wrappers no longer expose them.
// The note below is emitted into the component's JSDoc so users copying
// the template into their project see it without consulting AGENTS.md.
const REMOVED_IMPERATIVE_METHODS: Record<string, string> = {
  dialog:
    'Open and close programmatically by binding the `open` prop (e.g. `<Dialog v-model:open="isOpen">`). The previous `show()` / `requestClose()` methods are marked private in WA 3.5.0+ and are no longer exposed.',
  drawer:
    'Open and close programmatically by binding the `open` prop (e.g. `<Drawer v-model:open="isOpen">`). The previous `show()` / `requestClose()` methods are marked private in WA 3.5.0+ and are no longer exposed.',
  markdown:
    'Re-render programmatically by updating the projected source content (slotted children). The previous `getMarked()` / `updateAll()` methods are marked private in WA 3.5.0+ and are no longer exposed; `renderMarkdown()` remains available.',
};

function buildJsdocBlock(componentKey: string, description: string): string {
  const apiNote = REMOVED_IMPERATIVE_METHODS[componentKey];
  if (!apiNote) return `/**\n * ${description}\n */`;
  return `/**\n * ${description}\n *\n * @remarks ${apiNote}\n */`;
}

// =============================================================================
// Unified SFC assembler
// =============================================================================

/**
 * Assemble a Vue SFC for a component in either the TypeScript or the
 * JavaScript dialect.
 *
 * The two dialects share every structural decision — which props are excluded
 * by `defineModel`, which listeners exist, which watchers sync the model, which
 * attributes land on the `<wa-*>` element. They differ only in how those
 * decisions are *rendered*:
 *
 * - the props and emits declaration shape — a `Props` interface plus
 *   `defineProps<T>()` and a typed `defineEmits<{…}>()` in TS, an Options-API
 *   `defineProps({…})` object and a plain event-name array in JS;
 * - type annotations on handler bodies, model declarations, the `hostAttributes`
 *   accumulator, and the element ref (typed as the Web Awesome element);
 * - `modelHost` casts where a model sync reads or writes the element;
 * - the `lang="ts"` script attribute;
 * - the `import type` block for the element and its method parameters (TS only).
 *
 * Every such divergence is expressed as a `typed ? … : …` at its point of use,
 * so the shell around them exists once.
 */
function assembleVueSFC(
  component: ComponentDefinition,
  { typed }: { typed: boolean }
): string {
  const componentKey = component.tagName.replace('wa-', '');
  const metadata = COMPONENT_METADATA[componentKey] || {
    events: [],
    slots: [],
    methods: [],
  };
  const methods = componentMethods(metadata, component);

  const hasValueModel = VALUE_MODEL_COMPONENTS.has(componentKey);
  const hasCheckedModel = CHECKED_MODEL_COMPONENTS.has(componentKey);
  const hasOpenModel = OPEN_MODEL_COMPONENTS.has(componentKey);
  const hasAnyModel = hasValueModel || hasCheckedModel || hasOpenModel;

  // Determine which props to exclude (handled by defineModel)
  const excludedProps = new Set<string>();
  if (hasValueModel) excludedProps.add('value');
  if (hasCheckedModel) excludedProps.add('checked');
  if (hasOpenModel) excludedProps.add('open');

  // 1. Props — a TS interface body, or an Options-API props object
  const filteredProps = component.props.filter(
    (p) => !excludedProps.has(p.name)
  );
  const propsSection = filteredProps
    .map((prop) => {
      // The script reads a prop it sets as a property, and Vue keeps it under
      // its camelCase name; a consumer may write either.
      const name = prop.alsoAccepts ? toCamelCase(prop.name) : prop.name;
      const quotedName = name.includes('-') ? `'${name}'` : name;
      // Vue Templates do not document their props, so only a deprecation
      // is written: a tag-only JSDoc line above the declaration.
      const propIndent = typed ? '  ' : '    ';
      const tag = propJsdocLines(prop, propIndent, { describe: false })
        .map((line) => `${line}\n`)
        .join('');
      if (typed) {
        let type = isSetAsProperty(prop)
          ? propertyPropType(`Wa${component.name}`, prop.name)
          : prop.type;
        if (prop.acceptsDate) type = 'string | Date';
        if (prop.values && prop.values.length > 0) {
          type = prop.values.map((v) => `'${v}'`).join(' | ');
        }
        const optional = prop.required ? '' : '?';
        return `${tag}  ${quotedName}${optional}: ${type};`;
      }
      const type = prop.acceptsDate
        ? '[String, Date]'
        : prop.alsoAccepts
          ? `[String, ${prop.alsoAccepts === 'list' ? 'Array' : 'Function'}]`
          : convertToVuePropType(prop.type);
      const required = prop.required ? 'true' : 'false';
      // No registry default reaches the runtime props: `hostAttributes()`
      // forwards every value that is not `undefined` or `false`, so a default
      // here would be written to the host, where React, Vue TS and Angular
      // leave an unset prop to the element (issue #152). An enumerated
      // boolean still needs `undefined`: Vue would otherwise cast it to
      // `false`, which writes the false keyword.
      const defaultValue = prop.keywords ? ', default: undefined' : '';
      return `${tag}    ${quotedName}: { type: ${type}, required: ${required}${defaultValue} }`;
    })
    .join(typed ? '\n' : ',\n');

  // 2. Emits: a typed call-signature block, or a plain event-name array.
  // A component without events declares none: an empty `defineEmits<{}>()`
  // is `no-empty-object-type` and its `emit` is never called (issue #136).
  const emitsSection = typed
    ? metadata.events
        .map((event) => `  '${event.name}': [event: ${event.eventType}];`)
        .join('\n')
    : `['${metadata.events.map((e) => e.name).join("', '")}']`;

  // 3. Build unified listener entries
  const modelType = getModelValueType(componentKey, component);
  const listeners = buildListenerEntries(
    componentKey,
    metadata,
    modelType,
    hasValueModel,
    hasCheckedModel,
    hasOpenModel
  );

  // 4. Exposed Methods: typed params, or bare params. The element ref is
  // typed as the Web Awesome element, so each call type-checks against it.
  const exposedMethods =
    methods.length > 0
      ? methods
          .map((method) => {
            const ref = 'elementRef.value';
            const tag = methodJsdocLines(method, '  ', { describe: false })
              .map((line) => `${line}\n`)
              .join('');
            if (method.parameters && method.parameters.length > 0) {
              const params = typed
                ? formatParameters(method.parameters)
                : method.parameters.map((p) => p.name).join(', ');
              const args = method.parameters.map((p) => p.name).join(', ');
              return `${tag}  ${method.name}: (${params}) => ${ref}?.${method.name}?.(${args})`;
            }
            return `${tag}  ${method.name}: () => ${ref}?.${method.name}?.()`;
          })
          .join(',\n')
      : '';

  const exposeContent =
    methods.length > 0
      ? `${exposedMethods},\n  element: elementRef`
      : '  element: elementRef';

  // Props set as properties (Slider's `valueFormatter`) skip `hostAttributes()`:
  // Vue would write a function as an attribute until the element registers.
  // They are set on the element on mount and whenever they change, and a
  // prop taken away gives the element its own default back.
  const asProperties = propertyProps(filteredProps);
  const asPropertiesHelper =
    (asProperties.length > 0 ? restorePropertyHelper(typed) : '') +
    (asProperties.some((p) => p.onceReady) ? whenReadyHelper(typed) : '');
  const asPropertiesBlock =
    asProperties.length > 0
      ? `
onMounted(() => {
  const el = elementRef.value;
  if (!el) return;
${asProperties
  .map((p) => {
    const value = `props.${p.property}`;
    return p.onceReady
      ? `  whenReady(el, '${p.onceReady}', () => { if (${value} !== undefined) { ${onceReadyStatement(p, value, true, typed)} } });`
      : `  if (${value} !== undefined) el.${p.property} = ${value};`;
  })
  .join('\n')}
});
${asProperties
  .map((p) =>
    p.onceReady
      ? `
watch(
  () => props.${p.property},
  () => {
    const el = elementRef.value;
    if (!el) return;
    whenReady(el, '${p.onceReady}', () => {
      if (props.${p.property} === undefined) restoreProperty(el, '${p.property}');
      else { ${onceReadyStatement(p, `props.${p.property}`, false, typed)} }
    });
  }
);`
      : `
watch(
  () => props.${p.property},
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, '${p.property}');
    else el.${p.property} = value;
  }
);`
  )
  .join('\n')}
`
      : '';

  // Props that take a `Date` (Counter's `date`) are written as text.
  const dates = dateProps(filteredProps);
  const datesHelper = dates.length > 0 ? dateAttributeHelper(typed) : '';
  const datesAssignment = dates
    .map(
      (p) =>
        `\n  if (props.${p.name} !== undefined) result.${p.name} = dateAttribute(props.${p.name});`
    )
    .join('');

  // Build imports
  const vueImports: string[] = ['ref', 'onMounted', 'useAttrs'];
  if (listeners.length > 0) vueImports.push('onBeforeUnmount');
  if (hasAnyModel || asProperties.length > 0) vueImports.push('watch');

  // Build defineModel declarations
  const modelDeclarations: string[] = [];
  if (hasValueModel) {
    const typeArg = typed ? `<${modelType}>` : '';
    modelDeclarations.push(`const model = defineModel${typeArg}();`);
  }
  if (hasCheckedModel) {
    modelDeclarations.push(
      `const model = defineModel${typed ? '<boolean>' : ''}({ default: false });`
    );
  }
  if (hasOpenModel) {
    modelDeclarations.push(
      `const open = defineModel${typed ? '<boolean>' : ''}('open', { default: false });`
    );
  }

  // Build model sync watchers (model → element). The TS variant casts the ref
  // to the one property the watcher syncs, see `modelHost`. `value` is
  // `unknown` there: the watcher compares and assigns it, and a cleared
  // model writes `''` whatever the element's value type.
  const elAccess = (property: string, type: string) =>
    typed
      ? `elementRef.value as (${modelHost(property, type)}) | null`
      : 'elementRef.value';
  const modelWatchers: string[] = [];
  if (hasValueModel) {
    modelWatchers.push(`watch(model, (val) => {
  const el = ${elAccess('value', 'unknown')};
  if (el && el.value !== val) el.value = val ?? '';
});`);
  }
  if (hasCheckedModel) {
    modelWatchers.push(`watch(model, (val) => {
  const el = ${elAccess('checked', 'boolean')};
  if (el && el.checked !== val) el.checked = val ?? false;
});`);
  }
  if (hasOpenModel) {
    // Drive open-state via the `open` attribute, not via show()/hide() method
    // calls. WA's wa-dialog/wa-drawer mark show()/requestClose() as
    // privacy: 'private' in 3.5.0+; calling them through optional chaining
    // was a no-op while the actual open/close happened via Lit's attribute
    // reflection on `:open="open"`. For wa-tooltip/wa-popover/wa-details/
    // wa-dropdown (where show()/hide() remain public) the attribute path is
    // equivalent: setting the property triggers the same internal show/hide
    // sequence. One uniform code path, no dead branches.
    modelWatchers.push(`watch(open, (newOpen) => {
  const el = ${elAccess('open', 'boolean')};
  if (el && el.open !== newOpen) el.open = newOpen;
});`);
  }

  // Generate handler declarations + addEventListener calls (only when listeners exist)
  const handlerDeclarations =
    listeners.length > 0
      ? listeners
          .map(
            (l) => `const ${l.handlerName} = ${typed ? l.tsBody : l.jsBody};`
          )
          .join('\n')
      : '';
  const addListenerCalls = listeners
    .map(
      (l) =>
        `  el.addEventListener('${listenedEvent(l.event)}', ${l.handlerName});`
    )
    .join('\n');
  const removeListenerCalls = listeners
    .map(
      (l) =>
        `  el.removeEventListener('${listenedEvent(l.event)}', ${l.handlerName});`
    )
    .join('\n');

  // Build template attributes
  const templateAttrs: string[] = [
    '    ref="elementRef"',
    '    v-bind="hostAttributes()"',
    '    :class="$attrs.class"',
  ];
  // Boolean models go through `|| undefined` for the same reason props do:
  // `false` would render `checked="false"` / `open="false"`, which Web
  // Awesome reads as present, i.e. true, until the element upgrades.
  if (hasValueModel) templateAttrs.push('    :value="model"');
  if (hasCheckedModel) templateAttrs.push('    :checked="model || undefined"');
  if (hasOpenModel) templateAttrs.push('    :open="open || undefined"');

  // Build lifecycle blocks (only when there are listeners)
  const lifecycleBlock =
    listeners.length > 0
      ? `
${handlerDeclarations}

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

${addListenerCalls}
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

${removeListenerCalls}
});
`
      : '';

  const loadBlock = `
onMounted(() => {
  ensureLoaded();
});
`;

  // Component-specific type imports for non-primitive parameter types (TS only).
  // Sibling `Wa*` element types default-import from their own module; other
  // names named-import from this component's importPath. Handler types that
  // are Web Awesome event classes import from dist/events.
  const typeImport = typed
    ? `import type Wa${component.name} from '${component.importPath}';
${formatCustomTypeImports(
  // `defineExpose` infers what a method returns, so only parameters are named.
  methods.map(({ parameters }) => ({ parameters })),
  component.importPath
)}${formatEventTypeImports(metadata.events)}`
    : '';

  // Enumerated booleans (`spellcheck`, `autocorrect`): `false` is written as
  // its keyword, so the TS variant opts them out of Vue's Boolean casting
  // with an explicit `undefined` default, as the JS variant does per prop.
  const enumerated = enumeratedProps(filteredProps);
  const typedDefineProps =
    enumerated.length > 0
      ? `withDefaults(defineProps<${component.name}Props>(), {
${enumerated.map((p) => `  ${p.name}: undefined,`).join('\n')}
})`
      : `defineProps<${component.name}Props>()`;

  // The props block: a TS interface plus a type-argument defineProps, or an
  // Options-API defineProps object. A component without props calls no
  // `defineProps`, since there is nothing to declare, but the TS variant keeps
  // exporting its Props type for consumers who import it. It is `object`, not
  // the old `interface XProps {}`: that is `no-empty-object-type` (issue #136),
  // and `object` accepts the same `extends` and assignments. Vue's compiler
  // rejects empty types such as `object` or `Record<string, never>` as a
  // `defineProps` type argument, so the export cannot be passed to it.
  const hasProps = filteredProps.length > 0;
  const propsBlock = !hasProps
    ? typed
      ? `export type ${component.name}Props = object;

`
      : ''
    : typed
      ? `export interface ${component.name}Props {
${propsSection}
}

const props = ${typedDefineProps};

`
      : `const props = defineProps({
${propsSection}
});

`;

  // Keyword table and branch for enumerated booleans, emitted only where a
  // component has one. The `^` prefix makes Vue write an attribute even once
  // the upgraded element has a property of that name.
  const enumeratedTable =
    enumerated.length > 0
      ? `// Web Awesome reads these as enumerated attributes, not by presence:
// \`false\` is written as its keyword rather than dropped.
const ENUMERATED_ATTRIBUTES${typed ? ': Record<string, { true: string; false: string }>' : ''} = {
${enumerated.map((p) => `  ${p.name}: ${keywordPairLiteral(p.keywords)},`).join('\n')}
};

`
      : '';
  const enumeratedBranch =
    enumerated.length > 0
      ? `
    const keywords = ENUMERATED_ATTRIBUTES[key];
    if (keywords && value !== undefined) {
      result[\`^\${key}\`] = value ? keywords.true : keywords.false;
      continue;
    }`
      : '';

  // Props go back to kebab-case attributes; nothing to do without props.
  const asPropertiesSkip =
    asProperties.length > 0
      ? `
    if (JAVASCRIPT_ONLY.has(key)) continue;`
      : '';
  const asPropertiesTable =
    asProperties.length > 0
      ? `// Set on the element as properties below, never written as attributes.
const JAVASCRIPT_ONLY = new Set([${asProperties.map((p) => `'${p.property}'`).join(', ')}]);

`
      : '';
  const propsLoop = hasProps
    ? `
  for (const [key, value] of Object.entries(${typed ? 'props as Record<string, unknown>' : 'props'})) {${asPropertiesSkip}${enumeratedBranch}
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => \`-\${c.toLowerCase()}\`)] = value;
  }${datesAssignment}`
    : '';

  // The host-attribute builder: identical logic, annotated in the TS variant.
  const hostAttributesBlock = typed
    ? `const attrs = useAttrs();

function hostAttributes(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') continue;
    if (value === false && !/^(aria|data)-/.test(key)) continue;
    result[key] = value;
  }${propsLoop}
  return result;
}`
    : `const attrs = useAttrs();

function hostAttributes() {
  const result = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') continue;
    if (value === false && !/^(aria|data)-/.test(key)) continue;
    result[key] = value;
  }${propsLoop}
  return result;
}`;

  const emitBlock =
    metadata.events.length === 0
      ? ''
      : typed
        ? `const emit = defineEmits<{
${emitsSection}
}>();

`
        : `const emit = defineEmits(${emitsSection});

`;

  // Assemble the template
  return `<script setup${typed ? ' lang="ts"' : ''}>
import { ${vueImports.join(', ')} } from 'vue';
${typeImport}import './${component.name}.css';

let loadPromise${typed ? ': Promise<unknown> | null' : ''} = null;
function ensureLoaded() {
  return (loadPromise ??= import('${component.importPath}'));
}
${asPropertiesHelper}${datesHelper}
${buildJsdocBlock(componentKey, component.description)}
${propsBlock}defineOptions({ inheritAttrs: false });

${enumeratedTable}${asPropertiesTable}// Forward props and fallthrough attributes to the web component yourself,
// rather than through Vue's default fallthrough:
// - Web Awesome reads attribute presence as truthy, so \`false\` must never
//   reach <wa-*>. Vue materializes every absent optional Boolean prop as
//   \`false\`, and would render a fallthrough \`false\` as the string "false".
//   \`aria-*\` / \`data-*\` keep \`false\`, where "false" is a real value.
// - Vue camelizes declared prop keys (\`with-caret\` -> \`withCaret\`). Before
//   the element upgrades, that key lands as the attribute \`withcaret\`, which
//   Web Awesome never reads, so props go back to their kebab-case names.
// A plain function, not \`computed\`: \`attrs\` is tracked per property read,
// so a computed over an empty \`attrs\` would never see a later attribute.
${hostAttributesBlock}

${emitBlock}${modelDeclarations.length > 0 ? modelDeclarations.join('\n') + '\n\n' : ''}const elementRef = ref${typed ? `<Wa${component.name} | null>` : ''}(null);
${modelWatchers.length > 0 ? '\n' + modelWatchers.join('\n\n') + '\n' : ''}${loadBlock}${asPropertiesBlock}${lifecycleBlock}
defineExpose({
${exposeContent},
});
</script>

<template>
  <${component.tagName}
${templateAttrs.join('\n')}
  >
    <slot />
  </${component.tagName}>
</template>
`;
}

// =============================================================================
// TypeScript Template
// =============================================================================

export function generateVueTypescriptTemplate(
  component: ComponentDefinition
): string {
  return assembleVueSFC(component, { typed: true });
}

// =============================================================================
// JavaScript Template
// =============================================================================

export function generateVueJavascriptTemplate(
  component: ComponentDefinition
): string {
  return assembleVueSFC(component, { typed: false });
}

// =============================================================================
// CSS and File Generation
// =============================================================================

export function generateCSSTemplate(componentName: string): string {
  return generateCssTemplate(componentName, {
    selector: `.${componentName}`,
    body: '  /* Add your custom styles here */',
  });
}

export async function generateComponentTemplates(
  component: ComponentDefinition
): Promise<void> {
  const componentDir = path.join(TEMPLATES_DIR, component.name);
  await fs.ensureDir(componentDir);

  const vueTs = generateVueTypescriptTemplate(component);
  await writeFormatted(path.join(componentDir, `${component.name}.vue`), vueTs);

  const vueJs = generateVueJavascriptTemplate(component);
  await writeFormatted(
    path.join(componentDir, `${component.name}.js.vue`),
    vueJs
  );

  const css = generateCSSTemplate(component.name);
  await writeFormatted(path.join(componentDir, `${component.name}.css`), css);

  console.log(`  ✓ Generated templates for ${component.name}`);
}

async function main() {
  console.log('🔨 Generating Vue templates for all components...\n');

  const allComponents = getAllComponents();
  const componentList = Object.values(allComponents);

  await fs.ensureDir(TEMPLATES_DIR);

  for (const component of componentList) {
    await generateComponentTemplates(component);
  }

  console.log(
    `\n✅ Generated Vue templates for ${componentList.length} components`
  );
}

if (process.argv[1] === __filename) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
