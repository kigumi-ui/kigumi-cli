#!/usr/bin/env tsx
/* eslint-disable no-console */
/**
 * Angular Template Generator
 *
 * Generates Angular standalone component templates for all components in the registry.
 * TypeScript only (Angular is always TypeScript). Creates .component.ts and
 * .component.css files (real framework source files; no templating layer). No
 * spec file: the function harnesses prove the TypeScript Templates (issue #80).
 *
 * Key design decisions:
 * - Standalone components (Angular 17+ default, no NgModule)
 * - CUSTOM_ELEMENTS_SCHEMA for <wa-*> tag support
 * - ControlValueAccessor for form controls (ngModel + Reactive Forms)
 * - Event @Output names strip wa- prefix (wa-show -> show, wa-after-hide -> afterHide)
 * - :host { display: contents } makes the wrapper DOM-transparent
 * - Selector prefix: k- (e.g., k-button, k-input)
 * - A direct child (angular-direct-children.ts, ADR 0019) also matches its
 *   wa-* tag, and is then the element itself: nothing is rendered around it
 */

import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getAllComponents,
  type ComponentDefinition,
} from '../src/utils/registry.js';
import {
  COMPONENT_METADATA,
  type ComponentMetadata,
} from '../src/utils/component-metadata.js';
import type { MethodParameter } from '../src/utils/metadata-types.js';
import {
  componentMethods,
  type WrapperMethod,
} from '../src/utils/registry/deprecated-methods.js';
import {
  toKebabCase,
  toPascalCase,
  toCamelCase,
  toAngularOutputName,
} from '../src/utils/naming.js';
import {
  formatCustomTypeImports,
  formatEventTypeImports,
  formatParameters,
  generateCssTemplate,
  handlerArgument,
  listenedEvent,
  isSetAsProperty,
  propertyProps,
  dateAttributeHelper,
  dateProps,
  propertyPropType,
  keywordExpression,
  listenerGuard,
  restorePropertyHelper,
  hasStartStatement,
  onceReadyStatement,
  whenReadyHelper,
  writeFormatted,
  methodJsdocLines,
  propJsdocLines,
} from './generator-utils.js';
import {
  ANGULAR_DIRECT_CHILDREN,
  type AngularDirectChild,
} from './angular-direct-children.js';
import { isEntryPoint } from './is-entry-point.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');
const TEMPLATES_DIR = path.join(PROJECT_ROOT, 'templates', 'angular');

// Form controls that need ControlValueAccessor for [(ngModel)] support
const CVA_VALUE_COMPONENTS = new Set([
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
  'file-input',
]);

const CVA_CHECKED_COMPONENTS = new Set(['checkbox', 'switch']);

// Components with imperative methods (show/hide/requestClose)
const OVERLAY_COMPONENTS = new Set([
  'dialog',
  'drawer',
  'dropdown',
  'popover',
  'tooltip',
  'toast',
]);

// Components whose previous Angular wrappers exposed imperative methods that
// WA 3.5.0+ has marked `private` in the CEM. The methods are filtered out by
// `parse-custom-elements.ts`, so the wrappers no longer expose them. Callers
// should use the documented attribute-based API instead. The note below is
// emitted into the class JSDoc so users copying the template into their
// project see it without needing to consult templates/AGENTS.md.
const REMOVED_IMPERATIVE_METHODS: Record<string, string> = {
  dialog:
    'Open and close programmatically by toggling the `open` attribute (e.g. `[open]="isOpen"`). The previous `show()` / `requestClose()` methods are marked private in WA 3.5.0+ and are no longer exposed.',
  drawer:
    'Open and close programmatically by toggling the `open` attribute (e.g. `[open]="isOpen"`). The previous `show()` / `requestClose()` methods are marked private in WA 3.5.0+ and are no longer exposed.',
  markdown:
    'Re-render programmatically by updating the projected source content (slotted children). The previous `getMarked()` / `updateAll()` methods are marked private in WA 3.5.0+ and are no longer exposed.',
};

/** A metadata event plus the @Output() name it gets in this class. */
type EventInfo = ComponentMetadata['events'][number] & { outputName: string };

interface MethodInfo extends WrapperMethod {
  parameters: MethodParameter[];
}

/**
 * Get events for a component from metadata. `taken` holds the class's method
 * and @Input() names, which an @Output() name must not reuse.
 */
function getEvents(
  componentKey: string,
  taken: ReadonlySet<string>
): EventInfo[] {
  const metadata = COMPONENT_METADATA[componentKey];
  if (!metadata?.events) return [];

  return metadata.events.map((e) => ({
    ...e,
    outputName: toAngularOutputName(e.name, taken),
  }));
}

/**
 * Get methods for a component from metadata and the registry's deprecated ones
 */
function getMethods(
  component: ComponentDefinition,
  componentKey: string
): MethodInfo[] {
  return componentMethods(COMPONENT_METADATA[componentKey], component).map(
    (m) => ({
      ...m,
      parameters: (m.parameters ?? []).map((p) => ({
        ...p,
        type: p.type || 'unknown',
      })),
    })
  );
}

/**
 * Marks a form control touched when focus leaves it. No target guard: focus in
 * a RadioGroup sits on its radios, which are children of the element.
 */
const TOUCHED_LISTENER = [
  '    const handleBlurTouch = (e: FocusEvent) => {',
  '      if (!el.contains(e.relatedTarget as Node | null)) this.onTouchedCallback();',
  '    };',
  "    el.addEventListener('focusout', handleBlurTouch);",
  "    this.cleanups.push(() => el.removeEventListener('focusout', handleBlurTouch));",
];

/** How a direct child's class JSDoc tells a consumer which tag to write. */
function directChildRemark(
  { parent, oldTag }: AngularDirectChild,
  tagName: string,
  kebabName: string
): string {
  const usage = `Inside \`<k-${parent}>\`, write \`<${tagName}>\` with this component imported.`;
  if (oldTag === 'none') return usage;
  return oldTag === 'standalone'
    ? `${usage} \`<k-${kebabName}>\` is for one on its own.`
    : `${usage} The \`<k-${kebabName}>\` tag is deprecated, because its parent does not recognise it, and is removed in the next major.`;
}

/**
 * Generate the Angular component TypeScript template
 */
export function generateComponentTS(
  component: ComponentDefinition,
  componentKey: string,
  directChild: AngularDirectChild | undefined = ANGULAR_DIRECT_CHILDREN[
    componentKey
  ]
): string {
  const kebabName = toKebabCase(component.name);
  // Which tags the component matches: `k-*` with the element inside it, the
  // `wa-*` element itself, or both.
  const hasOldTag = directChild?.oldTag !== 'none';
  const hasBothTags = directChild !== undefined && hasOldTag;
  const methods = getMethods(component, componentKey);

  // @Output names may not collide with method or @Input names
  const taken = new Set([
    ...methods.map((m) => m.name),
    ...component.props.map((p) => toCamelCase(p.name)),
  ]);
  const events = getEvents(componentKey, taken);

  const needsCVA =
    CVA_VALUE_COMPONENTS.has(componentKey) ||
    CVA_CHECKED_COMPONENTS.has(componentKey);
  const _isOverlay = OVERLAY_COMPONENTS.has(componentKey);

  // Since 21.2.13 Angular treats any `on*` binding as an event handler and
  // refuses to compile it (NG5002), `[attr.once]` included, so such attributes are written from
  // the class in ngOnChanges instead of bound in the template (issue #77).
  const classWrittenProps = component.props.filter((p) =>
    p.name.toLowerCase().startsWith('on')
  );
  for (const prop of classWrittenProps) {
    if (prop.type !== 'boolean') {
      throw new Error(
        `${component.name}: prop "${prop.name}" starts with "on" but is not a boolean; only boolean on* attributes are written from the class`
      );
    }
  }

  // JavaScript-only props (Slider's `valueFormatter`) have no attribute to
  // bind. ngOnChanges sets them on the element once an input arrives, and
  // gives the element its own default back when one is taken away; an input
  // never bound leaves the element alone.
  const asProperties = propertyProps(component.props);
  const needsOnChanges =
    classWrittenProps.length > 0 || asProperties.length > 0;

  if (directChild && (needsCVA || needsOnChanges)) {
    throw new Error(
      `${component.name}: a direct child with a form value, an "on*" prop or a JavaScript-only prop is not supported; its element does not exist yet when Angular sets those`
    );
  }

  // Build imports
  const coreImports = [
    'Component',
    'CUSTOM_ELEMENTS_SCHEMA',
    'ElementRef',
    ...(hasOldTag ? ['ViewChild'] : []),
    ...(hasBothTags ? ['ChangeDetectorRef'] : []),
    'AfterViewInit',
    'inject',
  ];
  if (component.props.length > 0 || needsCVA) coreImports.push('Input');
  if (events.length > 0) coreImports.push('Output', 'EventEmitter');
  if (events.length > 0 || needsCVA) {
    coreImports.push('OnDestroy');
  }
  if (needsOnChanges) coreImports.push('OnChanges');
  if (asProperties.length > 0) coreImports.push('type SimpleChanges');
  if (needsCVA) coreImports.push('forwardRef');

  const lines: string[] = [];

  lines.push(`import { ${coreImports.join(', ')} } from '@angular/core';`);

  if (hasBothTags) {
    lines.push(`import { NgTemplateOutlet } from '@angular/common';`);
  }

  if (needsCVA) {
    lines.push(
      `import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';`
    );
  }

  lines.push(`import type WaElement from '${component.importPath}';`);

  const typeImport =
    formatCustomTypeImports(methods, component.importPath) +
    formatEventTypeImports(events);
  if (typeImport) {
    lines.push(typeImport.trimEnd());
  }
  lines.push('');
  lines.push(`let loadPromise: Promise<unknown> | null = null;`);
  lines.push(`function ensureLoaded() {`);
  lines.push(`  return (loadPromise ??= import('${component.importPath}'));`);
  lines.push(`}`);
  if (asProperties.length > 0) {
    lines.push(...restorePropertyHelper(true).trimEnd().split('\n'));
  }
  if (asProperties.some((prop) => prop.onceReady)) {
    lines.push(...whenReadyHelper(true).trimEnd().split('\n'));
  }
  // Props that take a `Date` (Counter's `date`) are written as text.
  const dates = dateProps(component.props);
  if (dates.length > 0) {
    lines.push(...dateAttributeHelper(true).trimEnd().split('\n'));
  }
  lines.push('');

  // Build template string
  const templateAttrs: string[] = ['#element'];
  if (hasBothTags) templateAttrs.push('data-kigumi');

  // Pass props as attributes
  const boundAttrs: { name: string; value: string }[] = [];
  for (const prop of component.props) {
    if (classWrittenProps.includes(prop) || isSetAsProperty(prop)) continue;
    const propName = toCamelCase(prop.name);
    let value = propName;
    if (prop.keywords) {
      // An enumerated attribute: `false` is written as its keyword, not
      // dropped, and only an unset input leaves the element's default.
      value = `${propName} == null ? null : ${keywordExpression(propName, prop.keywords)}`;
    } else if (prop.type === 'boolean') {
      value = `${propName} || null`;
    } else if (prop.acceptsDate) {
      value = `dateAttribute(${propName})`;
    }
    boundAttrs.push({ name: prop.name, value });
  }
  templateAttrs.push(
    ...boundAttrs.map(({ name, value }) => `[attr.${name}]="${value}"`)
  );

  const templateAttrStr = templateAttrs.map((a) => `\n        ${a}`).join('');

  // Build @Component decorator
  lines.push('/**');
  lines.push(` * ${component.description || component.name}`);
  lines.push(' *');
  lines.push(` * @see https://webawesome.com/docs/components/${kebabName}`);
  const apiNote = REMOVED_IMPERATIVE_METHODS[componentKey];
  if (apiNote) {
    lines.push(' *');
    lines.push(` * @remarks ${apiNote}`);
  }
  if (directChild) {
    lines.push(' *');
    lines.push(
      ` * @remarks ${directChildRemark(directChild, component.tagName, kebabName)}`
    );
  }
  lines.push(' */');
  lines.push('@Component({');
  if (!directChild) {
    lines.push(`  selector: 'k-${kebabName}',`);
  } else if (hasBothTags) {
    // The component's own template holds the tag it matches, so the selector
    // leaves out that inner element.
    lines.push(
      `  selector: 'k-${kebabName}, ${component.tagName}:not([data-kigumi])',`
    );
  } else {
    lines.push(`  selector: '${component.tagName}',`);
  }
  lines.push('  standalone: true,');
  if (hasBothTags) lines.push('  imports: [NgTemplateOutlet],');
  lines.push('  schemas: [CUSTOM_ELEMENTS_SCHEMA],');
  if (directChild && boundAttrs.length > 0) {
    lines.push('  host: {');
    for (const { name, value } of boundAttrs) {
      const expression = hasBothTags
        ? `hostAttribute('${name}', ${value})`
        : value;
      lines.push(`    '[attr.${name}]': "${expression}",`);
    }
    lines.push('  },');
  }
  lines.push(`  template: \``);
  if (hasBothTags) {
    // One <ng-content>, rendered through an outlet: Angular fills only the
    // last of several.
    lines.push('    <ng-template #content><ng-content /></ng-template>');
    lines.push('    @if (isElement) {');
    lines.push('      <ng-container [ngTemplateOutlet]="content" />');
    lines.push('    } @else {');
    lines.push(`    <${component.tagName}${templateAttrStr}>`);
    lines.push('      <ng-container [ngTemplateOutlet]="content" />');
    lines.push(`    </${component.tagName}>`);
    lines.push('    }');
  } else if (hasOldTag) {
    lines.push(`    <${component.tagName}${templateAttrStr}>`);
    lines.push('      <ng-content />');
    lines.push(`    </${component.tagName}>`);
  } else {
    lines.push('    <ng-content />');
  }
  lines.push('  `,');
  lines.push(`  styleUrl: './${kebabName}.component.css',`);

  if (needsCVA) {
    lines.push('  providers: [');
    lines.push('    {');
    lines.push('      provide: NG_VALUE_ACCESSOR,');
    lines.push(
      `      useExisting: forwardRef(() => ${component.name}Component),`
    );
    lines.push('      multi: true,');
    lines.push('    },');
    lines.push('  ],');
  }

  lines.push('})');

  // Build class
  const interfaces: string[] = ['AfterViewInit'];
  if (events.length > 0 || needsCVA) {
    interfaces.push('OnDestroy');
  }
  if (needsOnChanges) interfaces.push('OnChanges');
  if (needsCVA) interfaces.push('ControlValueAccessor');

  const implementsStr = ` implements ${interfaces.join(', ')}`;

  lines.push(`export class ${component.name}Component${implementsStr} {`);
  if (!hasOldTag) {
    lines.push('  elementRef = inject<ElementRef<WaElement>>(ElementRef);');
  } else if (hasBothTags) {
    lines.push('  private hostRef = inject(ElementRef<HTMLElement>);');
    lines.push('  private changeDetector = inject(ChangeDetectorRef);');
    lines.push(
      `  /** Whether the consumer wrote \`<${component.tagName}>\`, so this host is the element. */`
    );
    lines.push(
      `  protected isElement = this.hostRef.nativeElement.localName === '${component.tagName}';`
    );
    lines.push(
      "  @ViewChild('element') private innerRef?: ElementRef<WaElement>;"
    );
    lines.push(`  /** The \`${component.tagName}\` element, on either tag. */`);
    lines.push('  get elementRef(): ElementRef<WaElement> {');
    lines.push('    if (this.isElement) return this.hostRef;');
    lines.push(
      '    // Read before the first change detection: render the element now'
    );
    lines.push('    if (!this.innerRef) this.changeDetector.detectChanges();');
    lines.push('    return this.innerRef ?? this.hostRef;');
    lines.push('  }');
  } else {
    // `static: true` resolves the host at creation rather than after the first
    // view check. `[formControl]` calls writeValue / setDisabledState before
    // that check, so a non-static query dropped a reactive form's initial value
    // and disabled state (issue #77). `#element` is never conditional.
    lines.push(
      "  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;"
    );
    lines.push('  private hostRef = inject(ElementRef<HTMLElement>);');
  }
  lines.push('');

  // The template reads class members only
  if (dates.length > 0) {
    lines.push('  protected dateAttribute = dateAttribute;');
    lines.push('');
  }

  // @Input() for each prop
  for (const prop of component.props) {
    const propName = toCamelCase(prop.name);

    lines.push(...propJsdocLines(prop, '  '));

    if (isSetAsProperty(prop)) {
      lines.push(
        `  @Input() ${propName}?: ${propertyPropType('WaElement', prop.name)};`
      );
    } else if (prop.values && prop.values.length > 0) {
      const unionType = prop.values.map((v) => `'${v}'`).join(' | ');
      lines.push(`  @Input() ${propName}?: ${unionType};`);
    } else if (prop.type === 'boolean') {
      lines.push(`  @Input() ${propName}?: boolean;`);
    } else if (prop.type === 'number') {
      lines.push(`  @Input() ${propName}?: number;`);
    } else if (prop.acceptsDate) {
      lines.push(`  @Input() ${propName}?: string | Date;`);
    } else {
      lines.push(`  @Input() ${propName}?: string;`);
    }
  }

  if (component.props.length > 0 && events.length > 0) lines.push('');

  // @Output() for each event
  for (const event of events) {
    lines.push(
      `  @Output() ${event.outputName} = new EventEmitter<${event.eventType}>();`
    );
  }

  // CVA fields
  if (needsCVA) {
    lines.push('');
    lines.push(
      '  private onChangeCallback: (value: unknown) => void = () => {};'
    );
    lines.push('  private onTouchedCallback: () => void = () => {};');
  }

  // Event cleanup array
  if (events.length > 0 || needsCVA) {
    lines.push('');
    lines.push('  private cleanups: (() => void)[] = [];');
  }

  // ngOnChanges -- writes the on* attributes a template binding cannot. The
  // static #element query has resolved by the first ngOnChanges.
  if (needsOnChanges) {
    lines.push('');
    lines.push(
      asProperties.length > 0
        ? '  ngOnChanges(changes: SimpleChanges): void {'
        : '  ngOnChanges(): void {'
    );
    if (classWrittenProps.length > 0) {
      lines.push(
        '    // Angular refuses `on*` template bindings as event handlers, so these'
      );
      lines.push('    // attributes are written here instead.');
    }
    lines.push('    const el = this.elementRef.nativeElement;');
    for (const prop of classWrittenProps) {
      const propName = toCamelCase(prop.name);
      lines.push(`    el.toggleAttribute('${prop.name}', !!this.${propName});`);
    }
    if (asProperties.length > 0) {
      lines.push(
        component.props.some((prop) => prop.alsoAccepts)
          ? '    // Set as properties: no attribute carries every value.'
          : '    // Only JavaScript can set these: no attribute carries them.'
      );
    }
    for (const prop of asProperties) {
      const propName = toCamelCase(prop.name);
      lines.push(`    const ${propName}Change = changes['${propName}'];`);
      lines.push(`    if (${propName}Change) {`);
      if (prop.onceReady) {
        const value = `this.${propName}`;
        const later = onceReadyStatement(prop, value, false, true);
        lines.push(
          `      whenReady(el, '${prop.onceReady}', () => {`,
          `        if (${value} !== undefined) {`,
          hasStartStatement(prop)
            ? `          if (${propName}Change.firstChange) { ${onceReadyStatement(prop, value, true, true)} } else { ${later} }`
            : `          ${later}`,
          `        } else if (!${propName}Change.firstChange) restoreProperty(el, '${propName}');`,
          '      });',
          '    }'
        );
        continue;
      }
      lines.push(
        `      if (this.${propName} !== undefined) el.${propName} = this.${propName};`
      );
      lines.push(
        `      else if (!${propName}Change.firstChange) restoreProperty(el, '${propName}');`
      );
      lines.push('    }');
    }
    lines.push('  }');
  }

  if (hasBothTags && boundAttrs.length > 0) {
    lines.push('');
    lines.push(
      `  /** On \`<k-${kebabName}>\`, what the consumer wrote there stays as it is. */`
    );
    lines.push(
      '  protected hostAttribute(name: string, value: unknown): unknown {'
    );
    lines.push(
      '    return this.isElement ? value : this.hostRef.nativeElement.getAttribute(name);'
    );
    lines.push('  }');
  }

  // ngAfterViewInit -- always present: it loads the element and, on a k-* tag,
  // forwards host attributes
  lines.push('');
  lines.push('  ngAfterViewInit(): void {');
  lines.push('    ensureLoaded();');
  if (hasOldTag || events.length > 0) {
    lines.push('    const el = this.elementRef.nativeElement;');
    lines.push('');
  }
  if (hasBothTags) lines.push('    if (!this.isElement) {');
  if (hasOldTag) {
    lines.push('    // Forward host attributes to inner wa-* element');
    lines.push('    const host = this.hostRef.nativeElement;');
    lines.push("    const hostStyle = host.getAttribute('style');");
    lines.push('    if (hostStyle) {');
    lines.push("      el.setAttribute('style', hostStyle);");
    lines.push("      host.removeAttribute('style');");
    lines.push('    }');
    lines.push(
      '    // When slotted, override display:contents so ::slotted() margins apply'
    );
    lines.push("    if (host.hasAttribute('slot')) {");
    lines.push("      host.style.display = 'inline';");
    lines.push('    }');
  }
  if (hasBothTags) lines.push('    }');

  if (events.length > 0 || needsCVA) {
    lines.push('');

    const listen = (event: EventInfo) => {
      const handlerName = `handle${toPascalCase(event.outputName)}`;
      lines.push(
        `    const ${handlerName} = (e: Event) => { ${listenerGuard(componentKey, event.name)} this.${event.outputName}.emit(${handlerArgument(event.eventType)}); };`
      );
      lines.push(
        `    el.addEventListener('${listenedEvent(event.name)}', ${handlerName});`
      );
      lines.push(
        `    this.cleanups.push(() => el.removeEventListener('${listenedEvent(event.name)}', ${handlerName}));`
      );
    };
    // On the wa-* tag Angular calls a `(focus)` handler for the DOM event
    // itself, so emitting an output of the same name would call it twice.
    const domNamed = directChild
      ? events.filter((e) => e.outputName === e.name)
      : [];
    events.filter((e) => !domNamed.includes(e)).forEach(listen);
    if (hasBothTags && domNamed.length > 0) {
      lines.push(
        `    // On <${component.tagName}> Angular already calls these handlers for the DOM event`
      );
      lines.push('    if (!this.isElement) {');
      domNamed.forEach(listen);
      lines.push('    }');
    }

    // CVA: listen for value changes on the event the component emits when a
    // user edits it: `input` where the CEM declares one, else `change`.
    // wa-rating only dispatches change, so listening on input never updated
    // the form (issue #77).
    if (CVA_VALUE_COMPONENTS.has(componentKey)) {
      const valueEvent = events.some((e) => e.name === 'input')
        ? 'input'
        : 'change';
      lines.push('');
      lines.push(
        '    const handleValueChange = () => this.onChangeCallback((el as unknown as { value: unknown }).value);'
      );
      lines.push(
        `    el.addEventListener('${valueEvent}', handleValueChange);`
      );
      lines.push(
        `    this.cleanups.push(() => el.removeEventListener('${valueEvent}', handleValueChange));`
      );
      lines.push(...TOUCHED_LISTENER);
    } else if (CVA_CHECKED_COMPONENTS.has(componentKey)) {
      lines.push('');
      lines.push(
        '    const handleCheckedChange = () => this.onChangeCallback((el as unknown as { checked: boolean }).checked);'
      );
      lines.push("    el.addEventListener('change', handleCheckedChange);");
      lines.push(
        "    this.cleanups.push(() => el.removeEventListener('change', handleCheckedChange));"
      );
      lines.push(...TOUCHED_LISTENER);
    }
  }

  lines.push('  }');

  // ngOnDestroy
  if (events.length > 0 || needsCVA) {
    lines.push('');
    lines.push('  ngOnDestroy(): void {');
    lines.push('    this.cleanups.forEach((fn) => fn());');
    lines.push('  }');
  }

  // CVA methods
  if (needsCVA) {
    lines.push('');
    lines.push('  writeValue(value: unknown): void {');
    if (CVA_CHECKED_COMPONENTS.has(componentKey)) {
      lines.push('    if (this.elementRef?.nativeElement) {');
      lines.push(
        '      (this.elementRef.nativeElement as unknown as { checked: boolean }).checked = !!value;'
      );
      lines.push('    }');
    } else {
      lines.push('    if (this.elementRef?.nativeElement) {');
      lines.push(
        "      (this.elementRef.nativeElement as unknown as { value: unknown }).value = value ?? '';"
      );
      lines.push('    }');
    }
    lines.push('  }');
    lines.push('');
    lines.push('  registerOnChange(fn: (value: unknown) => void): void {');
    lines.push('    this.onChangeCallback = fn;');
    lines.push('  }');
    lines.push('');
    lines.push('  registerOnTouched(fn: () => void): void {');
    lines.push('    this.onTouchedCallback = fn;');
    lines.push('  }');
    lines.push('');
    lines.push('  setDisabledState(isDisabled: boolean): void {');
    lines.push('    if (this.elementRef?.nativeElement) {');
    lines.push(
      '      (this.elementRef.nativeElement as unknown as { disabled: boolean }).disabled = isDisabled;'
    );
    lines.push('    }');
    lines.push('  }');
  }

  // Public methods (for overlay components and others). A parameter is
  // optional exactly where the metadata says a call may leave it out, the
  // same rule React and Vue follow (formatParameters, issue #108).
  if (methods.length > 0) {
    lines.push('');
    for (const method of methods) {
      const signature = formatParameters(method.parameters);
      const argNames = method.parameters.map((p) => p.name).join(', ');
      const argTypes = signature;
      lines.push(...methodJsdocLines(method, '  ', { describe: false }));
      const returns = method.returns ?? 'void';
      lines.push(`  ${method.name}(${signature}): ${returns} {`);
      lines.push(
        `    ${method.returns ? 'return ' : ''}(this.elementRef.nativeElement as unknown as { ${method.name}: (${argTypes}) => ${returns} }).${method.name}(${argNames});`
      );
      lines.push('  }');
    }
  }

  lines.push('}');
  lines.push('');

  return lines.join('\n');
}

/**
 * Generate the Angular component CSS template
 */
export function generateCSS(
  component: ComponentDefinition,
  componentKey: string,
  directChild: AngularDirectChild | undefined = ANGULAR_DIRECT_CHILDREN[
    componentKey
  ]
): string {
  // On its wa-* tag a direct child's host is the element, which needs its box.
  if (directChild?.oldTag === 'none') {
    return generateCssTemplate(component.name, {
      selector: ':host',
      body: '  /* Add your custom styles here */',
    });
  }
  return generateCssTemplate(component.name, {
    selector: directChild ? `:host(k-${toKebabCase(component.name)})` : ':host',
    body: '  display: contents;',
  });
}

/**
 * Write one component's Angular Template: the component and its CSS. The
 * metadata key is the tag without `wa-`, as in the React and Vue generators.
 */
export async function generateComponentTemplates(
  component: ComponentDefinition
): Promise<void> {
  const componentKey = component.tagName.replace('wa-', '');
  const kebabName = toKebabCase(component.name);
  const componentDir = path.join(TEMPLATES_DIR, component.name);

  await fs.ensureDir(componentDir);

  await writeFormatted(
    path.join(componentDir, `${kebabName}.component.ts`),
    generateComponentTS(component, componentKey)
  );
  await writeFormatted(
    path.join(componentDir, `${kebabName}.component.css`),
    generateCSS(component, componentKey)
  );
}

/**
 * Main: generate all Angular templates
 */
async function main() {
  console.log('Generating Angular templates...\n');

  const components = getAllComponents();
  let count = 0;

  for (const component of Object.values(components)) {
    await generateComponentTemplates(component);
    count++;
    console.log(`  ${component.name} -> templates/angular/${component.name}/`);
  }

  console.log(`\nGenerated ${count} Angular component templates.`);
}

if (isEntryPoint(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
