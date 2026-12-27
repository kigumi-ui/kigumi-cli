#!/usr/bin/env tsx
/* eslint-disable no-console */
/**
 * Custom Elements Parser
 *
 * Parses Web Awesome's custom-elements.json and generates component metadata
 * for use in template generators.
 *
 * Outputs:
 * - src/utils/component-metadata.ts — runtime component metadata (attributes, events, slots, methods, JavaScript-only fields)
 * - scripts/css-metadata.ts — build-time CSS parts / custom-properties data
 */

import { spawn } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createEventTypeResolver,
  readEventCatalog,
  type EventTypeResolver,
} from './event-types.js';
import { manifestKeys, resolveCem, type CemTier } from './find-cem.js';
import { isEntryPoint } from './is-entry-point.js';
import { toPascalCase, stripWaPrefix } from '../src/utils/naming.js';
import { LOCAL_REGISTRY } from '../src/utils/registry.js';
import type {
  ComponentMetadata,
  CSSPart,
  CSSCustomProperty,
  ComponentCSSMetadata,
  MethodParameter,
} from '../src/utils/metadata-types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');

export interface CemParameter {
  name?: string;
  type?: { text?: string };
  default?: string;
  optional?: boolean;
}

/** One CSS part as the CEM declares it. */
interface CemCssPart {
  name?: string;
  description?: string;
  deprecated?: boolean | string;
}

export interface CustomElementDeclaration {
  kind?: string;
  name?: string;
  tagName?: string;
  members?: Array<{
    kind?: string;
    name?: string;
    description?: string;
    privacy?: string;
    static?: boolean;
    readonly?: boolean;
    attribute?: string;
    type?: { text?: string };
    parameters?: CemParameter[];
    return?: { type?: { text?: string } };
  }>;
  attributes?: Array<{
    name?: string;
    type?: { text?: string };
  }>;
  events?: Array<{
    name?: string;
    description?: string;
    reactName?: string;
    eventName?: string;
    type?: { text?: string };
  }>;
  slots?: Array<{
    name?: string;
    description?: string;
  }>;
  cssParts?: CemCssPart[];
  cssProperties?: Array<{
    name?: string;
    description?: string;
    default?: string;
  }>;
}

export interface CustomElementsJSON {
  modules: Array<{
    declarations?: Array<CustomElementDeclaration>;
  }>;
}

interface ParsedOutput {
  components: Record<string, ComponentMetadata>;
  cssMetadata: Record<string, ComponentCSSMetadata>;
}

interface ParsedManifest extends ParsedOutput {
  /** Keys of the components only the Pro package has; empty on a free run. */
  proOnly: ReadonlySet<string>;
}

/**
 * CEM occasionally uses a destructuring pattern as the literal parameter
 * `name` (e.g. `{ includeDisabled = true }` for `wa-tree-item.getChildrenItems`
 * in WA 3.5.0+). That string is valid as a function signature but a SyntaxError
 * as a call argument, which our generators emit at index `args = p.name`.
 * Normalize anything that isn't a bare JS identifier to `options` (or
 * `options{i}` for non-leading positions); the `type` field still carries the
 * destructured shape so wrapper signatures stay accurate.
 *
 * Exported for unit testing.
 */
export function sanitizeParamName(rawName: string, index: number): string {
  if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(rawName)) return rawName;
  return index === 0 ? 'options' : `options${index}`;
}

/**
 * The type a wrapper declares for a CEM method parameter. The CEM leaves
 * `type` out when the source only gives the parameter a default
 * (`alpha = 100` in wa-color-picker's `getHexString`), so a literal default
 * stands in for it. Anything else is `unknown`, never `any`: generated
 * wrappers ship into consumer projects, whose lint rejects `any` (issue #136).
 *
 * Exported for unit testing.
 */
export function paramType(param: CemParameter): string {
  if (param.type?.text) return param.type.text;
  const fallback = param.default?.trim();
  if (fallback === undefined) return 'unknown';
  if (/^-?\d+(\.\d+)?$/.test(fallback)) return 'number';
  if (/^(['"]).*\1$/.test(fallback)) return 'string';
  if (fallback === 'true' || fallback === 'false') return 'boolean';
  return 'unknown';
}

/**
 * A CEM method's parameters as the wrappers declare them.
 *
 * A parameter is optional when the CEM marks it `optional` or gives it a
 * default, and only if every parameter after it is optional too: TypeScript
 * rejects a required parameter after an optional one. The flag is written
 * only when true, so required parameters read as before (issue #108).
 *
 * Exported for unit testing.
 */
export function methodParameters(params: CemParameter[]): MethodParameter[] {
  const omittable = params.map(
    (p) => p.optional === true || p.default !== undefined
  );
  return params.map((p, i) => ({
    name: sanitizeParamName(p.name || '', i),
    type: paramType(p),
    ...(omittable.slice(i).every(Boolean) ? { optional: true as const } : {}),
  }));
}

/**
 * Pure extractor: given a CEM class declaration, return its CSS metadata or
 * null when the component has neither parts nor custom properties. Exported
 * for unit testing.
 */
export function extractCssMetadata(
  declaration: CustomElementDeclaration
): ComponentCSSMetadata | null {
  const parts: CSSPart[] = (declaration.cssParts || [])
    .filter((p): p is CemCssPart & { name: string } => !!p.name)
    .map((p) => ({
      name: p.name,
      description: p.description || '',
      ...(p.deprecated ? { deprecated: true as const } : {}),
    }));

  const customProperties: CSSCustomProperty[] = (
    declaration.cssProperties || []
  )
    .filter(
      (p): p is { name: string; description?: string; default?: string } =>
        !!p.name
    )
    .map((p) => {
      const entry: CSSCustomProperty = {
        name: p.name,
        description: p.description || '',
      };
      if (p.default !== undefined) entry.default = p.default;
      return entry;
    });

  if (parts.length === 0 && customProperties.length === 0) return null;

  const componentKey = (declaration.tagName || '').replace(/^wa-/, '');
  return {
    parts,
    customProperties,
    docsUrl: `https://webawesome.com/docs/components/${componentKey}`,
  };
}

/**
 * Extract CEM attributes down to the boolean-vs-string distinction the
 * function harness needs to pick a probe value. An attribute with no `type`
 * at all (e.g. `did-ssr`, inherited from `WebAwesomeElement`) stays in the
 * list with `type` omitted rather than being dropped.
 *
 * Exported for unit testing.
 */
export function extractAttributes(
  declaration: CustomElementDeclaration
): ComponentMetadata['attributes'] {
  return (declaration.attributes || [])
    .filter((a): a is { name: string; type?: { text?: string } } => !!a.name)
    .map((a) => {
      if (a.type?.text === undefined) return { name: a.name };
      const type = a.type.text === 'boolean' ? 'boolean' : 'string';
      return { name: a.name, type } as const;
    });
}

/**
 * Public instance fields that carry a description and no attribute: what a
 * consumer can set only from JavaScript. Private, protected and static
 * members are dropped, and so are undescribed ones, which Web Awesome leaves
 * undocumented on purpose (internal element references such as `slider`).
 *
 * Exported for unit testing.
 */
export function extractFields(
  declaration: CustomElementDeclaration
): ComponentMetadata['fields'] {
  return (declaration.members || []).flatMap((member) => {
    if (
      member.kind !== 'field' ||
      !member.name ||
      !member.description ||
      member.attribute !== undefined ||
      member.static ||
      (member.privacy !== undefined && member.privacy !== 'public')
    ) {
      return [];
    }
    return [
      {
        name: member.name,
        description: member.description,
        ...(member.type?.text ? { type: member.type.text } : {}),
        ...(member.readonly ? { readonly: true as const } : {}),
      },
    ];
  });
}

/**
 * Web Awesome Pro components' documentation prose must not be committed.
 *
 * Pro is commercial software: its license permits a seat holder to use it but
 * forbids handing Pro assets to people without a license. Names, types and
 * signatures are the interface this CLI generates against and stay; the prose
 * describing them is Fonticons' authored documentation and is dropped. Pro
 * licensees still get the real descriptions from the package in their editor.
 *
 * Which components are Pro comes from the packages themselves, not a list:
 * every component the Pro manifest describes and the free one does not. A
 * hand-kept list missed the unwrapped data grid, whose prose was committed.
 */

/**
 * Return a copy of the metadata with Pro components' descriptions removed.
 * Free-tier entries pass through untouched: that package is MIT licensed.
 */
function stripProDescriptions(
  metadata: Record<string, ComponentMetadata>,
  proOnly: ReadonlySet<string>
): Record<string, ComponentMetadata> {
  const result: Record<string, ComponentMetadata> = {};

  for (const [key, component] of Object.entries(metadata)) {
    if (!proOnly.has(key)) {
      result[key] = component;
      continue;
    }

    result[key] = {
      ...component,
      events: component.events.map(({ description: _drop, ...rest }) => rest),
      slots: component.slots.map(({ description: _drop, ...rest }) => rest),
      methods: component.methods.map(({ description: _drop, ...rest }) => rest),
      fields: component.fields.map(({ description: _drop, ...rest }) => rest),
    };
  }

  return result;
}

/**
 * The same for one Pro component's CSS metadata, which ends up in the
 * comments of the CSS Templates every user gets (issue #308). Names, defaults
 * and the deprecated flag stay.
 */
function stripProCssDescriptions(
  css: ComponentCSSMetadata
): ComponentCSSMetadata {
  return {
    ...css,
    parts: css.parts.map(({ description: _drop, ...rest }) => rest),
    customProperties: css.customProperties.map(
      ({ description: _drop, ...rest }) => rest
    ),
  };
}

/**
 * Run prettier against the given files via the local binary, resolving when
 * the process exits cleanly. Throws on non-zero exit or spawn error.
 */
function formatWithPrettier(files: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const relative = files.map((f) => path.relative(PROJECT_ROOT, f));
    const child = spawn('pnpm', ['exec', 'prettier', '--write', ...relative], {
      cwd: PROJECT_ROOT,
      stdio: 'inherit',
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`prettier exited with code ${code}`));
    });
  });
}

/**
 * Parse custom-elements.json and extract component metadata
 */
async function parseCustomElements(): Promise<ParsedManifest> {
  const resolution = await resolveCem(PROJECT_ROOT);

  if (!resolution.found || resolution.path === null) {
    throw new Error(
      'custom-elements.json not found. Make sure @awesome.me/webawesome-pro is installed in docs/node_modules'
    );
  }

  const filePath = resolution.path;

  // Name the tier and component count, not just the path: this generator feeds
  // component-metadata.ts, and a run against the free manifest would quietly
  // emit metadata for the free subset alone.
  console.log(
    `📖 Reading custom-elements.json from: ${path.relative(PROJECT_ROOT, filePath)} ` +
      `(${resolution.tier}, ${resolution.componentCount} components)`
  );

  const data = (await fs.readJson(filePath)) as CustomElementsJSON;
  // The manifest and its event declarations ship side by side in `dist/`.
  const eventTypes = createEventTypeResolver(
    await readEventCatalog(path.join(path.dirname(filePath), 'events'))
  );
  // Only the Pro manifest describes every component; see ManifestCoverage.
  const parsed = buildMetadata(data, eventTypes, {
    complete: resolution.tier === 'pro',
  });
  return { ...parsed, proOnly: await proOnlyKeys(resolution.tier, data) };
}

/**
 * The components only the Pro package has. A free run describes no Pro
 * component, so it strips nothing; a Pro run needs the free manifest beside
 * it, and stops rather than guess which prose may be committed.
 */
async function proOnlyKeys(
  tier: CemTier | null,
  pro: CustomElementsJSON
): Promise<Set<string>> {
  if (tier !== 'pro') return new Set();
  const free = await resolveCem(PROJECT_ROOT, { tier: 'free' });
  if (!free.found || free.path === null) {
    throw new Error(
      'The free Web Awesome manifest is missing, so the parser cannot tell ' +
        'which components are Pro-only and whose prose it must drop. Run ' +
        '`pnpm install` at the repository root.'
    );
  }
  const freeKeys = manifestKeys(await fs.readJson(free.path));
  return new Set([...manifestKeys(pro)].filter((key) => !freeKeys.has(key)));
}

/**
 * Return types a wrapper does not pass on. A promise of nothing carries no
 * result, and handing it back would break `useEffect(() => ref.current?.show())`.
 */
const NO_RESULT = new Set(['void', 'Promise<void>']);

/**
 * Types a component's module uses without exporting them, by what they stand
 * for, so a wrapper can name a result (`getVisibleRows(): Row[]`).
 */
const UNEXPORTED_TYPES: Readonly<Record<string, string>> = {
  Row: 'Record<string, unknown>',
};

/**
 * Web Awesome's own property watchers (Data Grid's `handlePageChange()`). They
 * carry a description but are no API: calling one repeats a step the element
 * takes itself.
 */
export const PROPERTY_WATCHER = /^handle[A-Z]/;

/**
 * Component and CSS metadata for every component a manifest declares: the
 * parser without its I/O.
 *
 * Refuses pinned event entries (`EVENT_CLASS_OVERRIDES`,
 * `MANIFEST_EVENT_ARTIFACTS`) that no manifest event consulted. An entry for a
 * component the manifest does not declare is only judged when the manifest is
 * `complete`: the free manifest lacks the Pro components, so there such an
 * entry is untested rather than stale.
 *
 * Exported for unit testing.
 */
export function buildMetadata(
  data: CustomElementsJSON,
  eventTypes: EventTypeResolver,
  { complete }: { complete: boolean }
): ParsedOutput {
  const metadata: Record<string, ComponentMetadata> = {};
  const cssMetadata: Record<string, ComponentCSSMetadata> = {};
  const tags = new Set<string>();

  for (const module of data.modules) {
    if (!module.declarations) continue;

    for (const declaration of module.declarations) {
      if (declaration.kind !== 'class') continue;
      if (!declaration.tagName || !declaration.name) continue;

      const tagName = declaration.tagName;
      const className = declaration.name;
      const componentKey = tagName.replace('wa-', '');
      tags.add(tagName);

      // Extract events
      // Derive reactName from the raw event name (strip wa- prefix, camelCase, prepend on)
      // Never use reactName from custom-elements.json — it says "onWaHide" but templates use "onHide"
      // The type is the class Web Awesome dispatches, never the manifest's
      // `eventName`, and manifest artifacts are dropped: see
      // scripts/event-types.ts.
      const events = eventTypes
        .resolveEvents(
          tagName,
          (declaration.events || []).flatMap((event) =>
            event.name
              ? [
                  {
                    name: event.name,
                    type: event.type,
                    description: event.description,
                  },
                ]
              : []
          )
        )
        .map(({ event, resolved }) => ({
          name: event.name,
          description: event.description || '',
          reactName: `on${toPascalCase(stripWaPrefix(event.name))}`,
          eventType: resolved.type,
          ...(resolved.module ? { eventTypeModule: resolved.module } : {}),
        }));

      // Extract slots
      const slots = (declaration.slots || []).map((slot) => ({
        name: slot.name || '',
        description: slot.description || '',
      }));

      // Extract public instance methods. Filters:
      // - kind === 'method' drops fields and non-methods
      // - privacy !== 'private' drops methods WA marks private (e.g.
      //   wa-dialog/wa-drawer show()/requestClose() in WA 3.5.0+)
      // - !member.static drops class-level methods that don't make sense on
      //   an instance wrapper (e.g. wa-markdown getMarked()/updateAll())
      // - description && name guards against malformed CEM entries
      const methods = (declaration.members || [])
        .filter(
          (member) =>
            member.kind === 'method' &&
            member.privacy !== 'private' &&
            !member.static &&
            member.description &&
            member.name &&
            !PROPERTY_WATCHER.test(member.name)
        )
        .map((method) => {
          const params = methodParameters(method.parameters ?? []);
          const returns = method.return?.type?.text
            ?.replace(/\s+/g, ' ')
            .trim()
            .replace(/\b[A-Z]\w*\b/g, (name) => UNEXPORTED_TYPES[name] ?? name);

          return {
            name: method.name!,
            description: method.description!,
            parameters: params.length > 0 ? params : undefined,
            ...(returns && !NO_RESULT.has(returns) ? { returns } : {}),
          };
        });

      metadata[componentKey] = {
        tagName,
        className,
        attributes: extractAttributes(declaration),
        events,
        slots,
        methods,
        fields: extractFields(declaration),
      };

      // Extract CSS parts and custom properties. Components where CEM
      // provides neither (utility components like wa-animation) are simply
      // absent from the map; template generators handle the missing case.
      const css = extractCssMetadata(declaration);
      if (css) cssMetadata[componentKey] = css;
    }
  }

  const stale = eventTypes.staleEntries({ tags, complete });
  if (stale.overrides.length > 0) {
    throw new Error(
      `EVENT_CLASS_OVERRIDES (scripts/event-types.ts) has entries no manifest ` +
        `event uses: ${stale.overrides.join(', ')}. Delete them.`
    );
  }
  if (stale.artifacts.length > 0) {
    throw new Error(
      `MANIFEST_EVENT_ARTIFACTS (scripts/event-types.ts) has entries no ` +
        `manifest event matches: ${stale.artifacts.join(', ')}. Delete them.`
    );
  }

  return { components: metadata, cssMetadata };
}

/**
 * Generate TypeScript source file.
 */
function generateTypeScriptSource(
  metadata: Record<string, ComponentMetadata>,
  proOnly: ReadonlySet<string>
): string {
  const withoutProProse = stripProDescriptions(metadata, proOnly);
  return `// Auto-generated by scripts/parse-custom-elements.ts
// DO NOT EDIT MANUALLY
//
// This file contains metadata extracted from Web Awesome's custom-elements.json
// Run \`pnpm generate:metadata\` to regenerate
//
// Descriptions are present for Free-tier components only. Web Awesome Pro is
// commercial software whose license forbids distributing Pro assets to people
// without a license, so its documentation prose is not committed here. Names,
// types and signatures are kept: they are the interface this CLI generates
// against. Pro licensees see the real descriptions from the package itself.

import type { ComponentMetadata } from './metadata-types.js';

export type { ComponentMetadata };

export const COMPONENT_METADATA: Record<string, ComponentMetadata> = ${JSON.stringify(withoutProProse, null, 2)};
`;
}

/**
 * Generate scripts/css-metadata.ts source file.
 *
 * Consumed by scripts/generate-{angular,react,vue}-templates.ts to emit CSS
 * parts / custom-property comment blocks into the generated CSS templates.
 * Keys are the WA tag name stripped of the `wa-` prefix (kebab-case, matching
 * how consumers look it up).
 */
function generateCssMetadataSource(
  cssMetadata: Record<string, ComponentCSSMetadata>,
  proOnly: ReadonlySet<string>
): string {
  // Only a wrapped component's Template reads this, so a Pro component Kigumi
  // does not wrap is left out.
  const sortedKeys = Object.keys(cssMetadata)
    .filter((key) => !proOnly.has(key) || key in LOCAL_REGISTRY)
    .sort();
  const sorted: Record<string, ComponentCSSMetadata> = {};
  for (const key of sortedKeys) {
    sorted[key] = proOnly.has(key)
      ? stripProCssDescriptions(cssMetadata[key])
      : cssMetadata[key];
  }

  return `// Auto-generated by scripts/parse-custom-elements.ts
// DO NOT EDIT MANUALLY — run \`pnpm generate:metadata\` to regenerate.
//
// Build-time data consumed by generate-{angular,react,vue}-templates.ts to
// emit CSS parts / custom-property comments into the generated CSS templates.
// Not used at runtime. Data is derived from Web Awesome's custom-elements.json
// (cssParts + cssProperties fields per component declaration). Descriptions
// are present for Free-tier components only: Web Awesome Pro's license forbids
// handing its documentation to people without a license.

import type {
  CSSPart,
  CSSCustomProperty,
  ComponentCSSMetadata,
} from '../src/utils/metadata-types.js';

export type { CSSPart, CSSCustomProperty, ComponentCSSMetadata };

export const CSS_METADATA: Record<string, ComponentCSSMetadata> = ${JSON.stringify(sorted, null, 2)};
`;
}

/**
 * Main execution
 */
async function main() {
  console.log('🔨 Parsing Web Awesome custom-elements.json...\n');

  const metadataPath = path.join(
    PROJECT_ROOT,
    'src/utils/component-metadata.ts'
  );
  const cssMetadataPath = path.join(PROJECT_ROOT, 'scripts/css-metadata.ts');
  const docsInstalled = await fs.pathExists(
    path.join(PROJECT_ROOT, 'docs/node_modules')
  );

  if (
    (await fs.pathExists(metadataPath)) &&
    (await fs.pathExists(cssMetadataPath)) &&
    !docsInstalled
  ) {
    console.log(
      '⏭️  Skipping metadata generation (files exist, docs not installed)'
    );
    console.log(
      '   Run `pnpm install` in docs/ to regenerate from custom-elements.json\n'
    );
    return;
  }

  try {
    const {
      components: metadata,
      cssMetadata,
      proOnly,
    } = await parseCustomElements();
    const componentCount = Object.keys(metadata).length;
    const cssCount = Object.keys(cssMetadata).length;

    console.log(`\n✅ Parsed ${componentCount} components`);
    console.log(`   ${cssCount} with CSS parts or custom-properties data\n`);

    // Show sample stats
    const stats = Object.entries(metadata)
      .map(([key, data]) => ({
        name: key,
        events: data.events.length,
        slots: data.slots.length,
        methods: data.methods.length,
      }))
      .sort((a, b) => {
        const totalA = a.events + a.methods + a.slots;
        const totalB = b.events + b.methods + b.slots;
        return totalB - totalA;
      });

    console.log('📊 Top 5 most complex components:');
    stats.slice(0, 5).forEach(({ name, events, slots, methods }) => {
      console.log(
        `   ${name.padEnd(20)} - ${events} events, ${slots} slots, ${methods} methods`
      );
    });

    console.log('\n📊 Simplest components:');
    stats
      .slice(-5)
      .reverse()
      .forEach(({ name, events, slots, methods }) => {
        console.log(
          `   ${name.padEnd(20)} - ${events} events, ${slots} slots, ${methods} methods`
        );
      });

    const metadataSource = generateTypeScriptSource(metadata, proOnly);
    await fs.writeFile(metadataPath, metadataSource, 'utf-8');
    console.log(`\n✅ Generated: ${path.relative(PROJECT_ROOT, metadataPath)}`);
    console.log(
      `   ${metadataSource.split('\n').length} lines, ${(metadataSource.length / 1024).toFixed(1)} KB`
    );

    const cssMetadataSource = generateCssMetadataSource(cssMetadata, proOnly);
    await fs.writeFile(cssMetadataPath, cssMetadataSource, 'utf-8');
    console.log(
      `✅ Generated: ${path.relative(PROJECT_ROOT, cssMetadataPath)}`
    );
    console.log(
      `   ${cssMetadataSource.split('\n').length} lines, ${(cssMetadataSource.length / 1024).toFixed(1)} KB`
    );

    // Format both outputs so regeneration stays idempotent with the committed
    // prettier-formatted versions (JSON.stringify emits raw double-quoted JSON).
    await formatWithPrettier([metadataPath, cssMetadataPath]);
    console.log();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Only run when executed directly, not when imported: two unit tests import
// the pure emitters, and an unguarded call rewrote the committed metadata on
// every `pnpm test` (issue #106).
if (isEntryPoint(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}

export { generateTypeScriptSource, generateCssMetadataSource };
