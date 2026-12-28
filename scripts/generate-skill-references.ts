#!/usr/bin/env tsx
/* eslint-disable no-console */
/**
 * Generate Agent Skill Reference Files
 *
 * Generates compact API surface files for agent skills by combining:
 * - LOCAL_REGISTRY (props, names, descriptions, tier)
 * - custom-elements.json (events, slots, CSS parts, CSS custom properties)
 * - Template verification (event handler names verified against .tsx files)
 *
 * Output:
 * - .claude/skills/shared/react-api-surface.md
 * - .claude/skills/shared/vue-api-surface.md
 * - .claude/skills/shared/angular-api-surface.md
 */

import { PROPERTY_WATCHER } from './parse-custom-elements.js';
import { mkdir, writeFile, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import { LOCAL_REGISTRY } from '../src/utils/registry.js';
import type {
  ComponentDefinition,
  ComponentProp,
} from '../src/utils/registry/types.js';
import {
  currentValues,
  deprecatedValueEntries,
} from '../src/utils/registry/deprecated-values.js';
import {
  toKebabCase,
  toPascalCase,
  stripWaPrefix,
} from '../src/utils/naming.js';
import { ANGULAR_DIRECT_CHILDREN } from './angular-direct-children.js';
import { resolveCem, assessCemCompleteness } from './find-cem.js';
import { isEntryPoint } from './is-entry-point.js';

const PROJECT_ROOT = process.cwd();

// ---------------------------------------------------------------------------
// Types for custom-elements.json
// ---------------------------------------------------------------------------

interface CEEvent {
  name: string;
  description?: string;
  reactName?: string;
  eventName?: string;
  type?: { text?: string };
}

interface CESlot {
  name: string;
  description?: string;
}

interface CECssPart {
  name: string;
  description?: string;
  deprecated?: boolean | string;
}

interface CECssProperty {
  name: string;
  description?: string;
  default?: string;
}

interface CEMember {
  kind: string;
  name: string;
  description?: string;
  privacy?: string;
  parameters?: Array<{ name: string; type?: { text?: string } }>;
}

interface CEDeclaration {
  kind?: string;
  tagName?: string;
  name?: string;
  events?: CEEvent[];
  slots?: CESlot[];
  cssParts?: CECssPart[];
  cssProperties?: CECssProperty[];
  members?: CEMember[];
}

interface CEModule {
  declarations?: CEDeclaration[];
}

interface CustomElementsJSON {
  modules: CEModule[];
}

/** Enriched metadata extracted from custom-elements.json */
interface ComponentCEMetadata {
  events: CEEvent[];
  slots: CESlot[];
  cssParts: CECssPart[];
  cssProperties: CECssProperty[];
  methods: Array<{
    name: string;
    description: string;
    parameters: string;
  }>;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Convert kebab-case to PascalCase
 */
/**
 * Derive a React handler name from a WA event name.
 * Always derives from the raw event name: strip "wa-" prefix, camelCase, prepend "on".
 * Never uses reactName from custom-elements.json (it says "onWaHide" but templates use "onHide").
 */
function deriveReactName(eventName: string): string {
  return `on${toPascalCase(stripWaPrefix(eventName))}`;
}

/**
 * Determine if a member is a public method we should document.
 */
function isPublicMethod(member: CEMember): boolean {
  if (member.kind !== 'method') return false;
  if (member.privacy === 'private') return false;
  if (!member.description) return false;
  if (!member.name) return false;
  // Skip internal/lifecycle methods
  if (member.name.startsWith('_')) return false;
  const internalMethods = new Set([
    'formResetCallback',
    'formDisabledCallback',
    'formStateRestoreCallback',
    'setValue',
    'getForm',
    'checkValidity',
    'reportValidity',
    'setValidity',
    'setCustomStates',
    'setCustomValidity',
    'updateValidity',
    'resetValidity',
  ]);
  if (internalMethods.has(member.name)) return false;
  if (PROPERTY_WATCHER.test(member.name)) return false;
  return true;
}

/**
 * Escape pipe characters that would break markdown tables.
 */
function escapeTableCell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\n/g, ' ').trim();
}

/**
 * Format method parameters for display.
 */
function formatMethodParams(
  params?: Array<{ name: string; type?: { text?: string } }>
): string {
  if (!params || params.length === 0) return '-';
  return params
    .map((p) => {
      const type = escapeTableCell(p.type?.text || 'unknown');
      return `\`${p.name}: ${type}\``;
    })
    .join(', ');
}

// ---------------------------------------------------------------------------
// Load custom-elements.json
// ---------------------------------------------------------------------------

// CEM resolution is delegated to scripts/find-cem.ts. This module used to
// carry its own copy, which additionally walked up to the main worktree via
// `git rev-parse --git-common-dir`. That made local runs silently richer
// than CI runs: inside the freshness guard's tmp copy there is no `.git`,
// so the lookup threw, the catch swallowed it, and this generator emitted
// 45% smaller output with every Methods and Parts line missing (issue #43).

/**
 * Load custom-elements.json and build a Map<tagName, ComponentCEMetadata>.
 *
 * Throws when no CEM is reachable. The previous behaviour -- warn, return an
 * empty map, carry on -- produced a committed file that looked complete but
 * silently lost every Methods and Parts line, and nothing downstream could tell
 * the difference. Failing here is what makes that impossible.
 */
async function loadCustomElementsMetadata(): Promise<
  Map<string, ComponentCEMetadata>
> {
  const resolution = await resolveCem(PROJECT_ROOT);
  const verdict = assessCemCompleteness(
    resolution,
    Object.keys(LOCAL_REGISTRY).length
  );

  // Same all-or-nothing policy the freshness guard applies, from the same
  // function: "found a manifest" is not "found a complete manifest", and the
  // free package resolves fine while describing only the free components.
  if (!verdict.usable || !resolution.path) {
    throw new Error(
      `Cannot generate the API surface: ${verdict.reason}.\n` +
        'Generating anyway would silently drop the components the manifest ' +
        'does not describe, along with their Methods and Parts lines.\n' +
        'Install the Web Awesome Pro package: pnpm setup:npmrc, then ' +
        'pnpm install in docs/.'
    );
  }

  const jsonPath = resolution.path;
  console.log(
    `  Reading custom-elements.json from: ${jsonPath.replace(PROJECT_ROOT + '/', '')}\n`
  );

  const raw = await readFile(jsonPath, 'utf-8');
  const data: CustomElementsJSON = JSON.parse(raw);
  const metadata = new Map<string, ComponentCEMetadata>();

  for (const module of data.modules) {
    if (!module.declarations) continue;
    for (const decl of module.declarations) {
      if (decl.kind !== 'class' || !decl.tagName) continue;

      const events = (decl.events || []).filter((e) => e.name);
      const slots = (decl.slots || []).filter(
        (s) => s.description !== undefined
      );
      // A deprecated part is not taught: an agent would style through a
      // part the next Web Awesome major removes (issue #295).
      const cssParts = (decl.cssParts || []).filter(
        (p) => p.name && !p.deprecated
      );
      const cssProperties = (decl.cssProperties || []).filter((p) => p.name);

      // Extract public methods
      const methods = (decl.members || []).filter(isPublicMethod).map((m) => ({
        name: m.name,
        description: m.description!,
        parameters: formatMethodParams(m.parameters),
      }));

      metadata.set(decl.tagName, {
        events,
        slots,
        cssParts,
        cssProperties,
        methods,
      });
    }
  }

  return metadata;
}

/** The legend every API surface prints under its title. */
const PROP_FLAGS_NOTE =
  '> Prop flags `required` and `deprecated` mark the prop itself, not a value; e.g. `min(number, deprecated)` means `min` accepts a number and is deprecated. `deprecated values medium->m` names a value that still works but is on its way out, with the one to use instead; never write it in new code.\n> `javascript-only` marks a prop with no HTML attribute: bind it from code, as a function or object, never write it as a string attribute.\n> Parts Web Awesome deprecates are left out.\n\n';

/**
 * Format props as a compact inline list: open(bool=false), label(string, required),
 * min(number, deprecated), size(xs|s|m=m, deprecated values medium->m),
 * valueFormatter(function, javascript-only)
 */
function formatCompactProps(props: readonly ComponentProp[]): string {
  if (props.length === 0) return 'none';
  return props
    .map((p) => {
      const type = p.values
        ? currentValues(p).join('|')
        : p.acceptsDate
          ? 'string|Date'
          : p.alsoAccepts
            ? `string|${p.alsoAccepts === 'list' ? 'array' : 'function'}`
            : p.type;
      const def = p.default ? `=${p.default}` : '';
      const req = p.required ? ', required' : '';
      const dep = p.deprecated ? ', deprecated' : '';
      const stale = deprecatedValueEntries(p);
      const depValues =
        stale.length > 0
          ? `, deprecated values ${stale.map(([v, r]) => `${v}->${r}`).join('|')}`
          : '';
      const js = p.javascriptOnly ? ', javascript-only' : '';
      return `${p.name}(${type}${def}${req}${dep}${depValues}${js})`;
    })
    .join(', ');
}

/** The methods that still work but go in the next major, each with its way out. */
function formatDeprecatedMethods(component: ComponentDefinition): string {
  const methods = component.deprecatedMethods ?? [];
  if (methods.length === 0) return '';
  const list = methods.map((m) => `${m.name}() (${m.deprecated})`).join('; ');
  return `**Deprecated methods, never write in new code:** ${list}\n`;
}

/**
 * Generate a compact React API surface for all components.
 */
function generateCompactReactSurface(
  ceMap: Map<string, ComponentCEMetadata>,
  unimplemented: Set<string> = new Set()
): string {
  let md = `# Kigumi React API Surface\n\n`;
  md += `> Auto-generated from registry + custom-elements.json + templates.\n`;
  md += `> Event handler names derived from templates (wa-hide -> onHide, not onWaHide).\n`;
  md += PROP_FLAGS_NOTE;

  // Transformation quick-ref
  md += `## Transformation Rules\n\n`;
  md += `| HTML | React |\n`;
  md += `|------|-------|\n`;
  md += `| \`class="..."\` | \`className="..."\` |\n`;
  md += `| \`style="max-width: 60ch"\` | \`style={{ maxWidth: '60ch' }}\` |\n`;
  md += `| Kebab-case props (\`with-caret\`) | Keep as-is |\n`;
  md += `| \`slot="header"\` | \`slot="header"\` (preserved) |\n`;
  md += `| Self-closing: \`<wa-icon></wa-icon>\` | \`<Icon />\` |\n`;
  md += `| Native events (change, input) | \`onChange\`, \`onInput\` via \`e.target\` |\n`;
  md += `| Custom events (wa-hide, wa-show) | \`onHide\`, \`onShow\`; typed \`WaHideEvent\` etc., payload in \`e.detail\` |\n\n`;
  md += `---\n\n`;

  // Components
  for (const [, component] of Object.entries(LOCAL_REGISTRY)) {
    const ce = ceMap.get(component.tagName);

    md += `## ${component.name}\n`;
    md += `${component.category} | ${component.tier} | ${component.description}\n`;
    md += `${component.tagName} -> <${component.name}>\n\n`;

    // Props
    md += `**Props:** ${formatCompactProps(component.props)}\n`;

    // Events (React handler names, excluding unimplemented)
    if (ce && ce.events.length > 0) {
      const implementedEvents = ce.events.filter(
        (e) => !unimplemented.has(`${component.tagName}:${e.name}`)
      );
      if (implementedEvents.length > 0) {
        const handlers = implementedEvents
          .map((e) => deriveReactName(e.name))
          .join(', ');
        md += `**Events:** ${handlers}\n`;
      }
    }

    // Slots
    if (ce && ce.slots.length > 0) {
      const slotNames = ce.slots
        .map((s) => (s.name === '' ? 'default' : s.name))
        .join(', ');
      md += `**Slots:** ${slotNames}\n`;
    }

    // Methods
    if (ce && ce.methods.length > 0) {
      const methodNames = ce.methods.map((m) => `${m.name}()`).join(', ');
      md += `**Methods:** ${methodNames}\n`;
    }
    md += formatDeprecatedMethods(component);

    // CSS Parts
    if (ce && ce.cssParts.length > 0) {
      const partNames = ce.cssParts.map((p) => p.name).join(', ');
      md += `**Parts:** ${partNames}\n`;
    }

    // CSS Custom Properties
    if (ce && ce.cssProperties.length > 0) {
      const cssProps = ce.cssProperties
        .map((p) => {
          const def = p.default ? `(${p.default})` : '';
          return `${p.name}${def}`;
        })
        .join(', ');
      md += `**CSS:** ${cssProps}\n`;
    }

    // Dependencies
    if (component.dependencies.length > 0) {
      const deps = component.dependencies
        .map((d) => LOCAL_REGISTRY[d]?.name || toPascalCase(d))
        .join(', ');
      md += `**Requires:** ${deps}\n`;
    }

    md += `\n`;
  }

  return md;
}

/**
 * Generate a compact Vue API surface for all components.
 */
function generateCompactVueSurface(
  ceMap: Map<string, ComponentCEMetadata>,
  unimplemented: Set<string> = new Set()
): string {
  let md = `# Kigumi Vue API Surface\n\n`;
  md += `> Auto-generated from registry + custom-elements.json + templates.\n`;
  md += `> Vue uses @event-name syntax. Custom events keep the wa- prefix.\n`;
  md += PROP_FLAGS_NOTE;

  // Transformation quick-ref
  md += `## Transformation Rules\n\n`;
  md += `| HTML | Vue |\n`;
  md += `|------|-----|\n`;
  md += `| \`class="..."\` | \`class="..."\` (no change) |\n`;
  md += `| \`style="..."\` | \`style="..."\` or \`:style="{ ... }"\` |\n`;
  md += `| Kebab-case props (\`with-caret\`) | Keep as-is |\n`;
  md += `| \`slot="header"\` | \`slot="header"\` (attribute, NOT \`<template #header>\`) |\n`;
  md += `| Boolean prop (\`open\`) | \`:open="isOpen"\` (dynamic) |\n`;
  md += `| Native events (change, input) | \`@change\`, \`@input\` via \`e.target\` |\n`;
  md += `| Custom events (wa-hide, wa-show) | \`@wa-hide\`, \`@wa-show\`; typed \`WaHideEvent\` etc., payload in \`e.detail\` |\n`;
  md += `| v-model | Supported on form controls (Input, Select, etc.) |\n\n`;
  md += `---\n\n`;

  // Components
  for (const [, component] of Object.entries(LOCAL_REGISTRY)) {
    const ce = ceMap.get(component.tagName);

    md += `## ${component.name}\n`;
    md += `${component.category} | ${component.tier} | ${component.description}\n`;
    md += `${component.tagName} -> <${component.name}>\n\n`;

    // Props
    md += `**Props:** ${formatCompactProps(component.props)}\n`;

    // Events (Vue syntax: @event-name, excluding unimplemented)
    if (ce && ce.events.length > 0) {
      const implementedEvents = ce.events.filter(
        (e) => !unimplemented.has(`${component.tagName}:${e.name}`)
      );
      if (implementedEvents.length > 0) {
        const handlers = implementedEvents.map((e) => `@${e.name}`).join(', ');
        md += `**Events:** ${handlers}\n`;
      }
    }

    // Slots
    if (ce && ce.slots.length > 0) {
      const slotNames = ce.slots
        .map((s) => (s.name === '' ? 'default' : s.name))
        .join(', ');
      md += `**Slots:** ${slotNames}\n`;
    }

    // Methods
    if (ce && ce.methods.length > 0) {
      const methodNames = ce.methods.map((m) => `${m.name}()`).join(', ');
      md += `**Methods:** ${methodNames}\n`;
    }
    md += formatDeprecatedMethods(component);

    // CSS Parts
    if (ce && ce.cssParts.length > 0) {
      const partNames = ce.cssParts.map((p) => p.name).join(', ');
      md += `**Parts:** ${partNames}\n`;
    }

    // CSS Custom Properties
    if (ce && ce.cssProperties.length > 0) {
      const cssProps = ce.cssProperties
        .map((p) => {
          const def = p.default ? `(${p.default})` : '';
          return `${p.name}${def}`;
        })
        .join(', ');
      md += `**CSS:** ${cssProps}\n`;
    }

    // Dependencies
    if (component.dependencies.length > 0) {
      const deps = component.dependencies
        .map((d) => LOCAL_REGISTRY[d]?.name || toPascalCase(d))
        .join(', ');
      md += `**Requires:** ${deps}\n`;
    }

    md += `\n`;
  }

  return md;
}

// ---------------------------------------------------------------------------
// Verification: check generated event names against actual templates
// ---------------------------------------------------------------------------

/**
 * Verify derived event names against actual templates.
 * Returns a set of "tagName:eventName" pairs that are NOT in the template
 * (WA exposes them but the Kigumi wrapper does not implement them).
 */
async function verifyEventNamesAgainstTemplates(
  ceMap: Map<string, ComponentCEMetadata>
): Promise<{
  unimplemented: Set<string>;
  warnings: string[];
  verified: number;
}> {
  const unimplemented = new Set<string>();
  const warnings: string[] = [];
  let verified = 0;
  const templatesDir = join(PROJECT_ROOT, 'templates', 'react');

  for (const [, component] of Object.entries(LOCAL_REGISTRY)) {
    const ce = ceMap.get(component.tagName);
    if (!ce || ce.events.length === 0) continue;

    const templatePath = join(
      templatesDir,
      component.name,
      `${component.name}.tsx`
    );
    if (!existsSync(templatePath)) continue;

    const templateContent = await readFile(templatePath, 'utf-8');

    for (const event of ce.events) {
      const reactName = deriveReactName(event.name);
      if (
        !templateContent.includes(`${reactName}?:`) &&
        !templateContent.includes(`${reactName}:`)
      ) {
        unimplemented.add(`${component.tagName}:${event.name}`);
        warnings.push(
          `${component.name}: '${event.name}' (${reactName}) not exposed by wrapper`
        );
      } else {
        verified++;
      }
    }
  }

  return { unimplemented, warnings, verified };
}

// ---------------------------------------------------------------------------
// Angular: verify @Output() names + detect ControlValueAccessor
// ---------------------------------------------------------------------------

/**
 * Extract Angular @Output() names from templates and map CE events to them.
 * Returns Map<tagName, Map<ceEventName, angularOutputName>>.
 */
async function extractAngularOutputMap(): Promise<
  Map<string, Map<string, string>>
> {
  const result = new Map<string, Map<string, string>>();
  const templatesDir = join(PROJECT_ROOT, 'templates', 'angular');

  for (const [, component] of Object.entries(LOCAL_REGISTRY)) {
    const kebab = toKebabCase(component.name);
    const templatePath = join(
      templatesDir,
      component.name,
      `${kebab}.component.ts`
    );

    if (!existsSync(templatePath)) continue;

    const content = await readFile(templatePath, 'utf-8');

    // Extract all @Output() names
    const outputMatches = [...content.matchAll(/@Output\(\)\s+(\w+)/g)];
    const outputNames = new Set(outputMatches.map((m) => m[1]));

    if (outputNames.size === 0) continue;

    // Map addEventListener calls to @Output names:
    // el.addEventListener('wa-show', ... this.showEvent.emit
    // el.addEventListener('focusout', ... this.blurEvent.emit
    const listenerMatches = [
      ...content.matchAll(
        /addEventListener\(\s*'([^']+)'\s*,\s*\(?.*?\)?\s*(?:=>|{)\s*(?:{\s*)?this\.(\w+)\.emit/gs
      ),
    ];

    const eventMap = new Map<string, string>();
    for (const m of listenerMatches) {
      const ceEvent = m[1]; // e.g. 'wa-show', 'blur'
      const outputName = m[2]; // e.g. 'showEvent', 'blurEvent'
      if (outputNames.has(outputName)) {
        eventMap.set(ceEvent, outputName);
      }
    }

    // Also try to match outputs not captured by addEventListener regex
    // by deriving the base name and checking if it or suffixed form exists
    // (handles cases where the regex didn't match due to formatting)
    for (const outputName of outputNames) {
      // Skip if already mapped
      const alreadyMapped = [...eventMap.values()].includes(outputName);
      if (alreadyMapped) continue;

      // Try to find the CE event that maps to this output
      const baseName = outputName.replace(/Event$/, '');
      const possibleCeEvents = [
        baseName,
        `wa-${baseName.replace(/([A-Z])/g, '-$1').toLowerCase()}`,
      ];

      for (const ceEvent of possibleCeEvents) {
        if (!eventMap.has(ceEvent)) {
          eventMap.set(ceEvent, outputName);
          break;
        }
      }
    }

    if (eventMap.size > 0) {
      result.set(component.tagName, eventMap);
    }
  }

  return result;
}

/**
 * Detect which components implement ControlValueAccessor.
 */
async function detectCVAComponents(): Promise<Set<string>> {
  const cvaComponents = new Set<string>();
  const templatesDir = join(PROJECT_ROOT, 'templates', 'angular');

  for (const [, component] of Object.entries(LOCAL_REGISTRY)) {
    const kebab = toKebabCase(component.name);
    const templatePath = join(
      templatesDir,
      component.name,
      `${kebab}.component.ts`
    );

    try {
      const content = await readFile(templatePath, 'utf-8');
      if (content.includes('NG_VALUE_ACCESSOR')) {
        cvaComponents.add(component.tagName);
      }
    } catch {
      continue;
    }
  }

  return cvaComponents;
}

/** The tag to write in an Angular template, and where (ADR 0019). */
function angularSelector(tagName: string): string {
  const slug = stripWaPrefix(tagName);
  const child = ANGULAR_DIRECT_CHILDREN[slug];
  if (!child) return `k-${slug}`;
  const inParent = `${tagName} inside k-${child.parent}`;
  if (child.oldTag === 'none') return inParent;
  return child.oldTag === 'standalone'
    ? `k-${slug}, or ${inParent}`
    : `${inParent}; k-${slug} is deprecated`;
}

/**
 * Generate a compact Angular API surface for all components.
 */
function generateCompactAngularSurface(
  ceMap: Map<string, ComponentCEMetadata>,
  angularOutputMap: Map<string, Map<string, string>>,
  cvaComponents: Set<string>
): string {
  let md = `# Kigumi Angular API Surface\n\n`;
  md += `> Auto-generated from registry + custom-elements.json + Angular templates.\n`;
  md += `> Angular events use (outputName) syntax. Collision suffixes: blur->blurEvent, focus->focusEvent, show->showEvent, input->inputEvent.\n`;
  md += PROP_FLAGS_NOTE;

  // Transformation quick-ref
  md += `## Transformation Rules\n\n`;
  md += `| HTML | Angular |\n`;
  md += `|------|--------|\n`;
  md += `| \`<wa-button>\` | \`<k-button>\` |\n`;
  md += `| \`<wa-tab>\` in a \`<wa-tab-group>\` | \`<wa-tab>\`, with \`TabComponent\` imported (a direct child keeps its \`wa-*\` tag; its selector below says so) |\n`;
  md += `| \`class="..."\` | \`class="..."\` (no change) |\n`;
  md += `| \`variant="primary"\` | \`[variant]="'brand'"\` |\n`;
  md += `| \`disabled\` | \`[disabled]="true"\` |\n`;
  md += `| \`style="--wa-x: y"\` | \`style="--wa-x: y"\` (no change) |\n`;
  md += `| \`slot="header"\` | \`slot="header"\` (preserved) |\n`;
  md += `| Event: \`wa-hide\` | \`(hide)="handler()"\` |\n`;
  md += `| Event: \`blur\` | \`(blurEvent)="handler()"\` (collision suffix) |\n`;
  md += `| Form value | \`[(ngModel)]="value"\` (requires FormsModule) |\n\n`;
  md += `---\n\n`;

  // Components
  for (const [, component] of Object.entries(LOCAL_REGISTRY)) {
    const ce = ceMap.get(component.tagName);
    const selector = angularSelector(component.tagName);

    md += `## ${component.name}\n`;
    md += `${component.category} | ${component.tier} | ${component.description}\n`;
    md += `${component.tagName} -> <${component.name}> (selector: ${selector})\n\n`;

    // Props
    md += `**Props:** ${formatCompactProps(component.props)}\n`;

    // Events (Angular output names from template extraction)
    const componentOutputs = angularOutputMap.get(component.tagName);
    if (componentOutputs && componentOutputs.size > 0) {
      const outputs = [...componentOutputs.values()]
        .map((name) => `(${name})`)
        .join(', ');
      md += `**Outputs:** ${outputs}\n`;
    }

    // Slots
    if (ce && ce.slots.length > 0) {
      const slotNames = ce.slots
        .map((s) => (s.name === '' ? 'default' : s.name))
        .join(', ');
      md += `**Slots:** ${slotNames}\n`;
    }

    // Methods
    if (ce && ce.methods.length > 0) {
      const methodNames = ce.methods.map((m) => `${m.name}()`).join(', ');
      md += `**Methods:** ${methodNames}\n`;
    }
    md += formatDeprecatedMethods(component);

    // CSS Parts
    if (ce && ce.cssParts.length > 0) {
      const partNames = ce.cssParts.map((p) => p.name).join(', ');
      md += `**Parts:** ${partNames}\n`;
    }

    // CSS Custom Properties
    if (ce && ce.cssProperties.length > 0) {
      const cssProps = ce.cssProperties
        .map((p) => {
          const def = p.default ? `(${p.default})` : '';
          return `${p.name}${def}`;
        })
        .join(', ');
      md += `**CSS:** ${cssProps}\n`;
    }

    // CVA indicator
    if (cvaComponents.has(component.tagName)) {
      md += `**Form:** ControlValueAccessor -- \`[(ngModel)]="value"\` (FormsModule) or \`[formControl]="ctrl"\` (ReactiveFormsModule)\n`;
    }

    // Dependencies
    if (component.dependencies.length > 0) {
      const deps = component.dependencies
        .map((d) => LOCAL_REGISTRY[d]?.name || toPascalCase(d))
        .join(', ');
      md += `**Requires:** ${deps}\n`;
    }

    md += `\n`;
  }

  return md;
}

// ---------------------------------------------------------------------------
// Formatting and writing utilities
// ---------------------------------------------------------------------------

/**
 * Write file, creating parent directories as needed
 */
async function writeOutput(filePath: string, content: string): Promise<void> {
  await mkdir(join(filePath, '..'), { recursive: true });
  await writeFile(filePath, content, 'utf-8');
}

// ---------------------------------------------------------------------------
// Main execution
// ---------------------------------------------------------------------------

const SHARED_DIR = join(PROJECT_ROOT, '.claude', 'skills', 'shared');

async function main() {
  console.log('Generating compact Agent Skill API surface files...\n');

  // Load custom-elements.json metadata
  const ceMap = await loadCustomElementsMetadata();
  console.log(
    `  Loaded metadata for ${ceMap.size} components from custom-elements.json`
  );
  console.log(
    `  Registry has ${Object.keys(LOCAL_REGISTRY).length} components\n`
  );

  // Verify event names against templates (always runs)
  console.log('  Verifying event names against templates...');
  const { unimplemented, warnings, verified } =
    await verifyEventNamesAgainstTemplates(ceMap);
  if (warnings.length > 0) {
    console.log(
      `  ${warnings.length} events not exposed by wrappers (excluded from output):`
    );
    warnings.forEach((w) => console.log(`    - ${w}`));
  }
  console.log(`  ${verified} event handler names verified against templates\n`);

  // Generate compact API surface files
  await mkdir(SHARED_DIR, { recursive: true });

  const reactSurface = generateCompactReactSurface(ceMap, unimplemented);
  const reactPath = join(SHARED_DIR, 'react-api-surface.md');
  await writeOutput(reactPath, reactSurface);
  console.log(
    `  [React] ${reactPath.replace(PROJECT_ROOT + '/', '')} (${reactSurface.split('\n').length} lines)`
  );

  const vueSurface = generateCompactVueSurface(ceMap, unimplemented);
  const vuePath = join(SHARED_DIR, 'vue-api-surface.md');
  await writeOutput(vuePath, vueSurface);
  console.log(
    `  [Vue]   ${vuePath.replace(PROJECT_ROOT + '/', '')} (${vueSurface.split('\n').length} lines)`
  );

  // Angular: extract @Output() names from templates + detect CVA
  console.log('\n  Extracting Angular @Output() names from templates...');
  const angularOutputMap = await extractAngularOutputMap();
  const cvaComponents = await detectCVAComponents();
  console.log(
    `  ${angularOutputMap.size} components with mapped outputs, ${cvaComponents.size} with ControlValueAccessor`
  );

  const angularSurface = generateCompactAngularSurface(
    ceMap,
    angularOutputMap,
    cvaComponents
  );
  const angularPath = join(SHARED_DIR, 'angular-api-surface.md');
  await writeOutput(angularPath, angularSurface);
  console.log(
    `  [Angular] ${angularPath.replace(PROJECT_ROOT + '/', '')} (${angularSurface.split('\n').length} lines)`
  );

  console.log('\nDone.\n');
}

// `catch(console.error)` printed the failure and still exited 0, so a caller
// could only tell this generator had failed by reading its log. That is the
// same shape as issue #43: visible to a human, invisible to CI.
// Guarded so tests can import `formatCompactProps` without regenerating the
// skill references as a side effect (issue #129).
if (isEntryPoint(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}

// Test-only seam, see tests/AGENTS.md "Internals Exported for Test Coverage".
export { formatCompactProps };
