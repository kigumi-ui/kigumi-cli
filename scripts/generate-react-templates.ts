#!/usr/bin/env tsx
/* eslint-disable no-console */
/**
 * React Template Generator
 *
 * Generates React component templates using forwardRef pattern for all components in the registry.
 * Creates TypeScript variants with proper type safety, event handling, and ref methods.
 */

import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getAllComponents,
  type ComponentDefinition,
} from '../src/utils/registry.js';
import { toPascalCase, toReactEventName } from '../src/utils/naming.js';
import { COMPONENT_METADATA } from '../src/utils/component-metadata.js';
import { componentMethods } from '../src/utils/registry/deprecated-methods.js';
import {
  callableWithoutArguments,
  dateAttributeHelper,
  dateProps,
  formatCustomTypeImports,
  formatEventTypeImports,
  formatParameters,
  enumeratedProps,
  generateCssTemplate,
  handlerArgument,
  listenedEvent,
  isSetAsProperty,
  propertyProps,
  propertyPropType,
  listenerGuard,
  keywordPairLiteral,
  restorePropertyHelper,
  hasStartStatement,
  onceReadyStatement,
  whenReadyHelper,
  writeFormatted,
  methodJsdocLines,
  propJsdocLines,
} from './generator-utils.js';
import { isEntryPoint } from './is-entry-point.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');
const TEMPLATES_DIR = path.join(PROJECT_ROOT, 'templates', 'react');

/**
 * Props that are also set on the element. React 18 writes them as the
 * attribute, which for these components is only the default: once the user
 * has changed the control, a new value from the parent would change nothing
 * (issues #323, #332). In the CEM the attribute's `fieldName` is
 * `defaultValue` or `defaultChecked`.
 */
const SET_ON_ELEMENT: Record<string, 'value' | 'checked'> = {
  checkbox: 'checked',
  'color-picker': 'value',
  'date-input': 'value',
  input: 'value',
  'known-date': 'value',
  'number-input': 'value',
  'otp-input': 'value',
  'radio-group': 'value',
  'rich-text-editor': 'value',
  slider: 'value',
  switch: 'checked',
  'tag-input': 'value',
  textarea: 'value',
  'time-input': 'value',
};

/**
 * Leaves out the props React 18 would switch on by writing `false` as text
 * (`disabled="false"`). It covers every prop, so a native one like `hidden`
 * too, except those whose attribute takes "false" as its value. React 19 gets
 * the props untouched.
 */
const HOST_PROPS_HELPER = `
/**
 * React 18 writes \`false\` as the text "false", which turns \`disabled\` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE =
  /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props: Record<string, unknown>): Record<string, unknown> {
  if (Number.parseInt(version, 10) >= 19) return props;
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name, value]) => value !== false || KEEPS_FALSE.test(name)
    )
  );
}
`;

/**
 * Internal handler variable name, derived from the raw event name.
 * Keeps the 'wa' segment: 'wa-after-hide' -> 'handleWaAfterHide'.
 */
function toHandlerName(eventName: string): string {
  return `handle${toPascalCase(eventName)}`;
}

/**
 * Convert TypeScript type to proper format for props interface
 */
function convertToReactPropType(tsType: string, values?: string[]): string {
  if (values && values.length > 0) {
    return values.map((v) => `'${v}'`).join(' | ');
  }

  switch (tsType.toLowerCase()) {
    case 'string':
      return 'string';
    case 'number':
      return 'number';
    case 'boolean':
      return 'boolean';
    // `unknown`, not `any`: a consumer's lint rejects `any` (issue #136).
    case 'array':
      return 'unknown[]';
    case 'object':
      return 'Record<string, unknown>';
    default:
      return 'string';
  }
}

/**
 * What a ref method returns. The element may not be there yet, so a method
 * with a result can also give `undefined`.
 */
function refReturn(method: { returns?: string }): string {
  if (!method.returns) return 'void';
  return /\| undefined$/.test(method.returns)
    ? method.returns
    : `${method.returns} | undefined`;
}

/**
 * Generate React TypeScript component template
 */
export function generateReactTypescriptTemplate(
  component: ComponentDefinition
): string {
  const componentKey = component.tagName.replace('wa-', '');
  const metadata = COMPONENT_METADATA[componentKey] || {
    events: [],
    slots: [],
    methods: [],
  };
  const methods = componentMethods(metadata, component);

  // 1. Props Interface
  const propsFromRegistry = component.props
    .map((prop) => {
      const quotedName = prop.name.includes('-') ? `'${prop.name}'` : prop.name;
      const type = isSetAsProperty(prop)
        ? propertyPropType(`Wa${component.name}`, prop.name)
        : prop.acceptsDate
          ? 'string | Date'
          : convertToReactPropType(prop.type, prop.values);
      const optional = prop.required ? '' : '?';
      const comment = propJsdocLines(prop, '  ')
        .map((line) => `\n${line}`)
        .join('');
      return `${comment}\n  ${quotedName}${optional}: ${type};`;
    })
    .join('\n');

  // 2. Event Props from metadata
  const eventProps = metadata.events
    .map((event) => {
      const reactName = toReactEventName(event.name);
      const eventType = event.eventType;
      const comment = event.description
        ? `\n  /** ${event.description} */`
        : '';
      return `${comment}\n  ${reactName}?: (event: ${eventType}) => void;`;
    })
    .join('\n');

  // Combine all props with HTMLAttributes
  const eventsToOmit = metadata.events
    .map((e) => `'${toReactEventName(e.name)}'`)
    .join(' | ');
  const propsInterfaceExtends = eventsToOmit
    ? `Omit<HTMLAttributes<HTMLElement>, ${eventsToOmit} | 'dir'>`
    : `Omit<HTMLAttributes<HTMLElement>, 'dir'>`;
  // A wrapper that adds nothing to the host attributes is a type alias:
  // `interface X extends Y {}` is `no-empty-object-type` in a consumer's
  // typescript-eslint `recommended` config (issue #136).
  const ownProps = [propsFromRegistry, eventProps].filter(Boolean).join('\n');
  const propsDeclaration = ownProps
    ? `export interface ${component.name}Props extends ${propsInterfaceExtends} {
${ownProps}
}`
    : `export type ${component.name}Props = ${propsInterfaceExtends};`;

  // 3. Ref Interface
  const refMethods = methods
    .map((method) => {
      const comment = methodJsdocLines(method, '  ')
        .map((line) => `\n${line}`)
        .join('');
      if (method.parameters && method.parameters.length > 0) {
        const params = formatParameters(method.parameters);
        return `${comment}\n  ${method.name}: (${params}) => ${refReturn(method)};`;
      } else {
        return `${comment}\n  ${method.name}: () => ${refReturn(method)};`;
      }
    })
    .join('\n');

  const refInterface =
    methods.length > 0
      ? `${refMethods}\n  /** Reference to the underlying HTML element */\n  element: Wa${component.name} | null;`
      : `  /** Reference to the underlying HTML element */\n  element: Wa${component.name} | null;`;

  // 5. useImperativeHandle implementation
  const imperativeHandleMethods = methods
    .map((method) => {
      const methodName = method.name;
      if (method.parameters && method.parameters.length > 0) {
        const params = formatParameters(method.parameters);
        const args = method.parameters.map((p) => p.name).join(', ');
        return `        ${methodName}: (${params}) => {
          if (${component.name.toLowerCase()}Ref.current && typeof ${component.name.toLowerCase()}Ref.current.${methodName} === 'function') {
            ${method.returns ? 'return ' : ''}${component.name.toLowerCase()}Ref.current.${methodName}(${args});
          }${method.returns ? '\n          return undefined;' : ''}
        },`;
      } else {
        return `        ${methodName}: () => {
          if (${component.name.toLowerCase()}Ref.current && typeof ${component.name.toLowerCase()}Ref.current.${methodName} === 'function') {
            ${method.returns ? 'return ' : ''}${component.name.toLowerCase()}Ref.current.${methodName}();
          }${method.returns ? '\n          return undefined;' : ''}
        },`;
      }
    })
    .join('\n');

  const imperativeHandleContent =
    methods.length > 0
      ? `${imperativeHandleMethods}\n        get element() {
          return ${component.name.toLowerCase()}Ref.current;
        },`
      : `        get element() {
          return ${component.name.toLowerCase()}Ref.current;
        },`;

  // 6. Event listeners in useEffect
  const eventHandlers = metadata.events
    .map((event) => {
      const reactName = toReactEventName(event.name);
      const eventType = event.eventType;
      return `      const ${toHandlerName(event.name)} = (e: Event) => {
        ${listenerGuard(componentKey, event.name)}
        if (${reactName}) ${reactName}(${handlerArgument(eventType)});
      };`;
    })
    .join('\n\n');

  const addEventListeners = metadata.events
    .map((event) => {
      const handlerName = toHandlerName(event.name);
      return `      el.addEventListener('${listenedEvent(event.name)}', ${handlerName});`;
    })
    .join('\n');

  const removeEventListeners = metadata.events
    .map((event) => {
      const handlerName = toHandlerName(event.name);
      return `        el.removeEventListener('${listenedEvent(event.name)}', ${handlerName});`;
    })
    .join('\n');

  // 7. Event prop destructuring
  const eventPropNames = metadata.events
    .map((e) => toReactEventName(e.name))
    .join(', ');
  const eventPropsDestructure = eventPropNames ? `, ${eventPropNames}` : '';

  // 8. useEffect dependencies
  const useEffectDeps =
    metadata.events.length > 0
      ? metadata.events.map((e) => toReactEventName(e.name)).join(', ')
      : '';

  // 8b. Enumerated booleans (`spellcheck`, `autocorrect`). React cannot
  // write them: React 19 sets `spellcheck` as a DOM property, whose setter
  // coerces the string "false" to true, and writes other booleans as a bare
  // attribute, which Web Awesome reads as false. So they leave the rest
  // spread and an effect writes the keyword attribute itself.
  const enumerated = enumeratedProps(component.props);
  const refName = `${component.name.toLowerCase()}Ref`;
  const enumeratedDestructure = enumerated.map((p) => `, ${p.name}`).join('');
  const enumeratedHelper =
    enumerated.length > 0
      ? `
/**
 * Write a boolean as the keyword an enumerated attribute expects ("on"/"off",
 * "true"/"false"), or remove the attribute when the prop is unset so the
 * element keeps its own default.
 */
function setEnumeratedAttribute(
  el: Pick<Element, 'setAttribute' | 'removeAttribute'>,
  name: string,
  value: boolean | undefined,
  keywords: { true: string; false: string }
): void {
  if (value === undefined) el.removeAttribute(name);
  else el.setAttribute(name, value ? keywords.true : keywords.false);
}
`
      : '';
  const enumeratedEffect =
    enumerated.length > 0
      ? `
    useEffect(() => {
      const el = ${refName}.current;
      if (!el) return;
${enumerated.map((p) => `      setEnumeratedAttribute(el, '${p.name}', ${p.name}, ${keywordPairLiteral(p.keywords)});`).join('\n')}
    }, [${enumerated.map((p) => p.name).join(', ')}]);
`
      : '';

  // 8c. Props set as properties (Slider's `valueFormatter`). Neither React 18
  // nor 19 can be trusted with them: 18 writes every prop as an attribute,
  // and 19 sets a property only once the element is registered, which
  // happens after mount here. So they leave the rest spread, and one effect
  // per prop sets it on the element and, when the prop goes away, gives the
  // element its own default back. A ref remembers whether the wrapper set it,
  // so an inline function that changes identity every render is only
  // reassigned, never restored in between.
  const asProperties = propertyProps(component.props);
  const asPropertiesDestructure = asProperties
    .map((p) =>
      p.name === p.property ? `, ${p.name}` : `, '${p.name}': ${p.property}`
    )
    .join('');
  const asPropertiesHelper =
    (asProperties.length > 0 ? restorePropertyHelper(true) : '') +
    (asProperties.some((p) => p.onceReady) ? whenReadyHelper(true) : '');
  const asPropertiesEffects = asProperties
    .map(
      (p) => `
    const ${p.property}Set = useRef(false);
    useEffect(() => {
      const el = ${refName}.current;
      if (!el) return;
${p.onceReady ? `      return whenReady(el, '${p.onceReady}', () => {\n` : ''}      if (${p.property} !== undefined) {
${
  p.onceReady
    ? hasStartStatement(p)
      ? `        if (${p.property}Set.current) { ${onceReadyStatement(p, p.property, false, true)} }
        else { ${onceReadyStatement(p, p.property, true, true)} }`
      : `        ${onceReadyStatement(p, p.property, false, true)}`
    : `        el.${p.property} = ${p.property};`
}
        ${p.property}Set.current = true;
      } else if (${p.property}Set.current) {
        restoreProperty(el, '${p.property}');
        ${p.property}Set.current = false;
      }
${p.onceReady ? '      });\n' : ''}    }, [${p.property}]);
`
    )
    .join('');

  // 8d. Props that take a `Date` (Counter's `date`) are written as text.
  const dates = dateProps(component.props);
  const datesDestructure = dates.map((p) => `, ${p.name}`).join('');
  const datesHelper = dates.length > 0 ? dateAttributeHelper(true) : '';
  const datesSpread = dates
    .map((p) => `, ${p.name}: dateAttribute(${p.name})`)
    .join('');

  // 8e. A controlled `value` or `checked`, see SET_ON_ELEMENT.
  const controlled = component.props.find(
    (p) => p.name === SET_ON_ELEMENT[componentKey]
  );
  const controlledEntry = controlled ? `, ${controlled.name}` : '';
  const controlledEffect = controlled
    ? `
    // React 18 writes \`${controlled.name}\` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = ${refName}.current as (HTMLElement & { ${controlled.name}: ${convertToReactPropType(controlled.type)} }) | null;
      if (el && '${controlled.name}' in el && ${controlled.name} != null && el.${controlled.name} !== ${controlled.name}) el.${controlled.name} = ${controlled.name};
    }, [${controlled.name}]);
`
    : '';

  // 9. Component-specific type imports for non-primitive parameter types.
  // Sibling `Wa*` element types (WaCarouselItem) default-import from their
  // own module; other names named-import from this component's importPath.
  // Handler types that are Web Awesome event classes import from dist/events.
  const typeImport =
    formatCustomTypeImports(
      methods,
      component.importPath,
      `Wa${component.name}`
    ) + formatEventTypeImports(metadata.events);

  // The JSDoc ref example calls a method with no arguments, so it has to be
  // one that allows that; with none, the example is left out. It never
  // teaches a deprecated method.
  const exampleMethod = methods.find(
    (method) => !method.deprecated && callableWithoutArguments(method)
  );

  // Convert "AnimatedImage" → "animated-image" for the WA Free path.
  const kebabName = component.tagName.replace(/^wa-/, '');

  // The first render of an element with `onceReady` props decides what it
  // asks a server for, and React runs plain effects after it: the listeners
  // would miss the request, and it would lack the sorting.
  const early = asProperties.some((p) => p.onceReady);
  const earlyEffects = (source: string): string =>
    early
      ? source
          .replaceAll('    useEffect(', '    useEarlyEffect(')
          .replace(
            'useEffect, version, type HTMLAttributes',
            'useEffect, useLayoutEffect, version, type HTMLAttributes'
          )
          .replace(
            '\nlet loadPromise',
            `
/**
 * Runs before the element's first update, so it misses no request and no start
 * value. On a server, where layout effects do nothing but warn, a plain effect.
 */
const useEarlyEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

let loadPromise`
          )
      : source;

  // Template
  return earlyEffects(`import { forwardRef, useRef, useCallback, useImperativeHandle, useEffect, version, type HTMLAttributes } from 'react';
import clsx from 'clsx';
import type Wa${component.name} from '@awesome.me/webawesome/dist/components/${kebabName}/${kebabName}.js';
${typeImport}import './${component.name}.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??= import('${component.importPath}'));
}
${HOST_PROPS_HELPER}${enumeratedHelper}${asPropertiesHelper}${datesHelper}
/**
 * ${component.description}
 *
 * @example
 * \`\`\`tsx
 * // Basic usage
 * <${component.name} />
 *
 * // With event handlers
 * <${component.name}${metadata.events.length > 0 ? `\n *   ${toReactEventName(metadata.events[0].name)}={(e) => console.log(e)}` : ''} />
 *${
   exampleMethod
     ? `
 * // With ref methods
 * const ref = useRef<${component.name}Ref>(null);
 * <button onClick={() => ref.current?.${exampleMethod.name}()}>Call Method</button>
 * <${component.name} ref={ref} />`
     : ''
 }
 * \`\`\`
 */
${propsDeclaration}

export interface ${component.name}Ref {
${refInterface}
}

export const ${component.name} = forwardRef<${component.name}Ref, ${component.name}Props>(
  ({ children, className${eventPropsDestructure}${enumeratedDestructure}${asPropertiesDestructure}${datesDestructure}${controlledEntry}, ...props }, ref) => {
    const ${component.name.toLowerCase()}Ref = useRef<Wa${component.name} | null>(null);
    const set${component.name}Ref = useCallback((el: Wa${component.name} | null) => {
      ${component.name.toLowerCase()}Ref.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
${imperativeHandleContent}
      }),
      []
    );
${
  metadata.events.length > 0
    ? `
    useEffect(() => {
      ensureLoaded();
      const el = ${component.name.toLowerCase()}Ref.current;
      if (!el) return;

${eventHandlers}

${addEventListeners}

      return () => {
${removeEventListeners}
      };
    }, [${useEffectDeps}]);
`
    : `
    useEffect(() => {
      ensureLoaded();
    }, []);
`
}${controlledEffect}${enumeratedEffect}${asPropertiesEffects}
    return (
      <${component.tagName}
        ref={set${component.name}Ref}
        class={clsx('${component.name}', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props${datesSpread}${controlledEntry} })}
      >
        {children}
      </${component.tagName}>
    );
  }
);

${component.name}.displayName = '${component.name}';
`);
}

/**
 * Generate CSS template
 */
export function generateCSSTemplate(componentName: string): string {
  return generateCssTemplate(componentName, {
    selector: `.${componentName}`,
    body: '  /* Add your custom styles here */',
  });
}

/**
 * Generate all templates for a component.
 *
 * NOTE: This generator only emits the TypeScript variant and its CSS
 * (`<Name>.tsx` / `<Name>.css`). The matching `.jsx` JavaScript variant is
 * **hand-maintained** in `templates/react/<Name>/`; it was never produced by
 * this script (the pre-Handlebars-removal version also only emitted
 * `.tsx.hbs`). If you need to update it, edit the `.jsx` file directly. No
 * test file: the function harnesses prove the TypeScript Templates (issue #80).
 */
export async function generateComponentTemplates(
  component: ComponentDefinition
): Promise<void> {
  const componentDir = path.join(TEMPLATES_DIR, component.name);
  await fs.ensureDir(componentDir);

  // TypeScript component
  const reactTs = generateReactTypescriptTemplate(component);
  await writeFormatted(
    path.join(componentDir, `${component.name}.tsx`),
    reactTs
  );

  const css = generateCSSTemplate(component.name);
  await writeFormatted(path.join(componentDir, `${component.name}.css`), css);

  console.log(`  ✓ Generated templates for ${component.name}`);
}

/**
 * Main execution
 */
async function main() {
  console.log('🔨 Generating React templates for all components...\n');

  const allComponents = getAllComponents();
  const componentList = Object.values(allComponents);

  // Ensure templates/react directory exists
  await fs.ensureDir(TEMPLATES_DIR);

  // Generate templates for all components
  for (const component of componentList) {
    await generateComponentTemplates(component);
  }

  console.log(
    `\n✅ Generated React templates for ${componentList.length} components`
  );
}

if (isEntryPoint(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
