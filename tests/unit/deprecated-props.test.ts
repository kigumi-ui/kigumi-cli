/**
 * Deprecated registry props reach consumers (issue #129).
 *
 * A registry prop marked `deprecated` stays in every Template but carries a
 * JSDoc `@deprecated` tag, which is what makes an editor strike it through.
 * Two things are proven here:
 *
 * 1. A consumer's TypeScript really reports it. Templates generated from a
 *    fixture are handed to the TypeScript language service next to a consumer
 *    that uses the deprecated props, and the service must report its
 *    deprecation diagnostic on exactly those: React through JSX attributes,
 *    and Vue, in both dialects, through the props type Vue's own component
 *    types derive (the `.js.vue` tag sits on a runtime `defineProps` key, so
 *    this is what shows it survives Vue's mapped types). None of this depends
 *    on what the registry currently deprecates, so it keeps proving the
 *    mechanism after the last deprecated prop is removed.
 * 2. Every committed surface states exactly the registry's deprecations, in
 *    both directions: the four TypeScript Templates and the docs wrappers by
 *    JSDoc tag, the `.jsx` typedef and the story argTypes by their text
 *    prefix (see `_helpers/deprecation-readers.ts`).
 * 3. The same for deprecated values (`deprecatedValues`, issue #153): every
 *    Template, `.jsx`, docs wrapper and skill API surface names exactly the
 *    registry's, and no story control offers one.
 * 4. The same for deprecated methods (`deprecatedMethods`): every Template,
 *    `.jsx`, docs wrapper and skill API surface.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { parse as parseSfc } from 'vue/compiler-sfc';
import { describe, expect, it } from 'vitest';
import { generateReactTypescriptTemplate } from '../../scripts/generate-react-templates.js';
import {
  generateVueJavascriptTemplate,
  generateVueTypescriptTemplate,
} from '../../scripts/generate-vue-templates.js';
import { COMPONENT_METADATA } from '../../src/utils/component-metadata.js';
import { LOCAL_REGISTRY } from '../../src/utils/registry.js';
import type { ComponentDefinition } from '../../src/utils/registry.js';
import { toCamelCase, toKebabCase } from '../../src/utils/naming.js';
import {
  readJsxPropDescriptions,
  readJsxTypedefDeprecations,
  readPropComments,
  readPropDeprecations,
  readSkillSurfaceDeprecatedMethods,
  readSkillSurfaceProps,
  readStoryDeprecations,
  readStoryOptions,
} from './_helpers/deprecation-readers.js';
import {
  currentValues,
  readDeprecatedValuesNote,
} from '../../src/utils/registry/deprecated-values.js';
import { DEPRECATED_PROPS } from './_helpers/deprecated-props-fixture.js';

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..'
);

/** TypeScript's suggestion diagnostic: "'{0}' is deprecated." */
const DEPRECATED_DIAGNOSTIC = 6385;

const PROBE_FIXTURE: ComponentDefinition = {
  name: 'Badge',
  tagName: 'wa-badge',
  category: 'Display',
  description: 'Deprecation probe',
  dependencies: [],
  files: { react: ['components/Badge.tsx'], vue: ['components/Badge.vue'] },
  props: [
    {
      name: 'pill',
      type: 'boolean',
      default: 'false',
      description: 'Not deprecated',
    },
    ...DEPRECATED_PROPS,
  ],
  importPath: '@awesome.me/webawesome/dist/components/badge/badge.js',
  tier: 'free',
};

/**
 * The names TypeScript reports as deprecated in `entry`, compiled with the
 * options (and ambient shims) of `tsconfig`, next to in-memory `files`.
 */
function deprecatedNamesSeenBy(
  tsconfig: string,
  files: Record<string, string>,
  entry: string
): string[] {
  const parsed = ts.getParsedCommandLineOfConfigFile(tsconfig, undefined, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
      throw new Error(
        ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')
      );
    },
  });
  if (!parsed) throw new Error(`cannot read ${tsconfig}`);

  const shims = parsed.fileNames.filter((file) =>
    file.includes('typecheck-shims')
  );
  const virtual = new Map(Object.entries(files));
  const host: ts.LanguageServiceHost = {
    getScriptFileNames: () => [...shims, ...virtual.keys()],
    getScriptVersion: () => '1',
    getScriptSnapshot: (file) => {
      const text = virtual.get(file) ?? ts.sys.readFile(file);
      return text === undefined
        ? undefined
        : ts.ScriptSnapshot.fromString(text);
    },
    getCurrentDirectory: () => path.dirname(tsconfig),
    getCompilationSettings: () => parsed.options,
    getDefaultLibFileName: (options) => ts.getDefaultLibFilePath(options),
    fileExists: (file) => virtual.has(file) || ts.sys.fileExists(file),
    readFile: (file) => virtual.get(file) ?? ts.sys.readFile(file),
    // pnpm links packages; resolution has to follow the links.
    realpath: ts.sys.realpath,
    readDirectory: ts.sys.readDirectory,
    // Module resolution skips a directory that does not exist, and the
    // probe's lives only in memory.
    directoryExists: (dir) =>
      [...virtual.keys()].some((file) => path.dirname(file) === dir) ||
      ts.sys.directoryExists(dir),
    getDirectories: ts.sys.getDirectories,
  };
  const service = ts.createLanguageService(host);

  const errors = service
    .getSemanticDiagnostics(entry)
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
  expect(errors, 'the probe must type-check, or it proves nothing').toEqual([]);

  const text = virtual.get(entry) ?? '';
  return service
    .getSuggestionDiagnostics(entry)
    .filter((d) => d.code === DEPRECATED_DIAGNOSTIC && d.start !== undefined)
    .map((d) => text.slice(d.start, (d.start ?? 0) + (d.length ?? 0)))
    .map((name) => name.replace(/^['"]|['"]$/g, ''))
    .sort();
}

/** The `<script setup>` of a generated SFC, parsed. */
function scriptSetupOf(sfc: string): ts.SourceFile {
  const block = parseSfc(sfc).descriptor.scriptSetup;
  if (!block) throw new Error('generated SFC has no <script setup>');
  return ts.createSourceFile(
    'script.ts',
    block.content,
    ts.ScriptTarget.Latest,
    true
  );
}

function findNode<T extends ts.Node>(
  root: ts.Node,
  test: (node: ts.Node) => node is T
): T {
  let found: T | undefined;
  const visit = (node: ts.Node): void => {
    if (found) return;
    if (test(node)) found = node;
    else ts.forEachChild(node, visit);
  };
  visit(root);
  if (!found) throw new Error('expected declaration not found');
  return found;
}

/** A consumer reading every probe prop, so each deprecated one is flagged. */
const READ_PROBE_PROPS = PROBE_FIXTURE.props
  .map((prop) => `props[${JSON.stringify(prop.name)}]`)
  .join(', ');

describe('a consumer sees a deprecated prop', () => {
  it('React: flags exactly the deprecated JSX attributes of a generated Template', () => {
    const dir = path.join(ROOT, 'templates/react/__DeprecationProbe__');
    const seen = deprecatedNamesSeenBy(
      path.join(ROOT, 'templates/react/tsconfig.json'),
      {
        [path.join(dir, 'Badge.tsx')]:
          generateReactTypescriptTemplate(PROBE_FIXTURE),
        [path.join(dir, 'Consumer.tsx')]: [
          "import { Badge } from './Badge';",
          'export const used = <Badge pill min={0} index-axis="x" />;',
          '',
        ].join('\n'),
      },
      path.join(dir, 'Consumer.tsx')
    );
    expect(seen).toEqual(['index-axis', 'min']);
  });

  it('Vue .vue: flags exactly the deprecated members of the generated props interface', () => {
    const script = scriptSetupOf(generateVueTypescriptTemplate(PROBE_FIXTURE));
    const props = findNode(script, ts.isInterfaceDeclaration);
    const dir = path.join(ROOT, 'templates/vue/__DeprecationProbe__');
    const entry = path.join(dir, 'consumer.ts');
    const seen = deprecatedNamesSeenBy(
      path.join(ROOT, 'templates/vue/tsconfig.json'),
      {
        [entry]: [
          props.getText(script),
          `declare const props: ${props.name.text};`,
          `export const read = [${READ_PROBE_PROPS}];`,
          '',
        ].join('\n'),
      },
      entry
    );
    expect(seen).toEqual(['index-axis', 'min']);
  });

  it("Vue .js.vue: flags exactly the deprecated keys of the generated runtime props, through Vue's component types", () => {
    const script = scriptSetupOf(generateVueJavascriptTemplate(PROBE_FIXTURE));
    const call = findNode(
      script,
      (node): node is ts.CallExpression =>
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'defineProps'
    );
    const dir = path.join(ROOT, 'templates/vue/__DeprecationProbe__');
    const entry = path.join(dir, 'consumer.ts');
    const seen = deprecatedNamesSeenBy(
      path.join(ROOT, 'templates/vue/tsconfig.json'),
      {
        [entry]: [
          "import { defineComponent } from 'vue';",
          `const Probe = defineComponent({ props: ${call.arguments[0].getText(script)} });`,
          "declare const props: InstanceType<typeof Probe>['$props'];",
          `export const read = [${READ_PROBE_PROPS}];`,
          '',
        ].join('\n'),
      },
      entry
    );
    expect(seen).toEqual(['index-axis', 'min']);
  });
});

interface Surface {
  label: string;
  file: (component: ComponentDefinition) => string;
  /** Each prop the surface declares, with its deprecation message or null. */
  read: (source: string) => Map<string, string | null>;
  /** The name a registry prop is declared under on this surface. */
  propName: (name: string) => string;
}

const same = (name: string): string => name;

const SURFACES: Surface[] = [
  {
    label: 'React .tsx',
    file: (c) => `templates/react/${c.name}/${c.name}.tsx`,
    read: (source) => readPropDeprecations(source, 'tsx'),
    propName: same,
  },
  {
    label: 'React .jsx typedef',
    file: (c) => `templates/react/${c.name}/${c.name}.jsx`,
    read: readJsxTypedefDeprecations,
    propName: same,
  },
  {
    label: 'Vue .vue',
    file: (c) => `templates/vue/${c.name}/${c.name}.vue`,
    read: (source) => readPropDeprecations(source, 'vue'),
    propName: same,
  },
  {
    label: 'Vue .js.vue',
    file: (c) => `templates/vue/${c.name}/${c.name}.js.vue`,
    read: (source) => readPropDeprecations(source, 'vue'),
    propName: same,
  },
  {
    label: 'Angular',
    file: (c) =>
      `templates/angular/${c.name}/${toKebabCase(c.name)}.component.ts`,
    read: (source) => readPropDeprecations(source, 'ts'),
    propName: toCamelCase,
  },
  {
    label: 'docs wrapper',
    file: (c) => `docs/src/components/ui/${c.name}/${c.name}.tsx`,
    read: (source) => readPropDeprecations(source, 'tsx'),
    propName: same,
  },
  {
    label: 'story argTypes',
    file: (c) => `docs/src/stories/${c.name}.stories.tsx`,
    read: readStoryDeprecations,
    propName: same,
  },
];

describe('every surface states exactly the registry deprecations', () => {
  for (const surface of SURFACES) {
    it(`${surface.label}: deprecated props say so with the registry message, and nothing else does`, () => {
      const mismatches: string[] = [];
      let compared = 0;

      for (const [key, component] of Object.entries(LOCAL_REGISTRY)) {
        const file = surface.file(component);
        const declared = surface.read(
          readFileSync(path.join(ROOT, file), 'utf8')
        );
        for (const prop of component.props) {
          const name = surface.propName(prop.name);
          const expected = prop.deprecated ?? null;
          // Not every surface declares every prop (Vue v-models, hand-written
          // typedefs), but a deprecated one has to say so wherever it goes.
          if (!declared.has(name)) {
            if (expected !== null) {
              mismatches.push(
                `${key}.${prop.name}: deprecated but not declared in ${file}`
              );
            }
            continue;
          }
          compared++;
          if (declared.get(name) !== expected) {
            mismatches.push(
              `${key}.${prop.name}: registry ${JSON.stringify(expected)}, ${file} ${JSON.stringify(declared.get(name))}`
            );
          }
        }
        for (const [name, message] of declared) {
          const isMember =
            component.props.some(
              (prop) => surface.propName(prop.name) === name
            ) || component.deprecatedMethods?.some((m) => m.name === name);
          if (!isMember && message !== null) {
            mismatches.push(
              `${key}: ${file} deprecates ${name}, which is no registry prop or deprecated method`
            );
          }
        }
      }

      expect(mismatches).toEqual([]);
      // Guard against a reader that found nothing: every surface declares props.
      expect(compared).toBeGreaterThan(300);
    });
  }
});

interface ValueSurface {
  label: string;
  file: (component: ComponentDefinition) => string;
  /** Each prop the surface documents, with the text a note would sit in. */
  read: (source: string) => Map<string, string>;
  propName: (name: string) => string;
  /**
   * The surface may leave a prop undocumented (hand-written `.jsx` files
   * that write no typedef). Where it documents the prop, the note is due.
   */
  mayOmit?: true;
}

const VALUE_SURFACES: ValueSurface[] = [
  {
    label: 'React .tsx',
    file: (c) => `templates/react/${c.name}/${c.name}.tsx`,
    read: (source) => readPropComments(source, 'tsx'),
    propName: same,
  },
  {
    label: 'React .jsx',
    file: (c) => `templates/react/${c.name}/${c.name}.jsx`,
    read: readJsxPropDescriptions,
    propName: same,
    mayOmit: true,
  },
  {
    label: 'Vue .vue',
    file: (c) => `templates/vue/${c.name}/${c.name}.vue`,
    read: (source) => readPropComments(source, 'vue'),
    propName: same,
  },
  {
    label: 'Vue .js.vue',
    file: (c) => `templates/vue/${c.name}/${c.name}.js.vue`,
    read: (source) => readPropComments(source, 'vue'),
    propName: same,
  },
  {
    label: 'Angular',
    file: (c) =>
      `templates/angular/${c.name}/${toKebabCase(c.name)}.component.ts`,
    read: (source) => readPropComments(source, 'ts'),
    propName: toCamelCase,
  },
  {
    label: 'docs wrapper',
    file: (c) => `docs/src/components/ui/${c.name}/${c.name}.tsx`,
    read: (source) => readPropComments(source, 'tsx'),
    propName: same,
  },
];

/** A value-to-replacement map in a form that compares equal regardless of key order. */
function canon(map: Readonly<Record<string, string>> | null): string {
  return map === null ? 'null' : JSON.stringify(Object.entries(map).sort());
}

const valuesWithDeprecations = Object.values(LOCAL_REGISTRY).flatMap((c) =>
  c.props.filter((p) => p.deprecatedValues).map((p) => `${c.name}.${p.name}`)
);

describe('every surface states exactly the registry deprecated values', () => {
  it('the registry deprecates the long sizes on all 23 size props', () => {
    expect(valuesWithDeprecations).toHaveLength(23);
  });

  for (const surface of VALUE_SURFACES) {
    it(`${surface.label}: a prop with deprecated values names them and their replacements, and nothing else does`, () => {
      const mismatches: string[] = [];
      let noted = 0;
      for (const component of Object.values(LOCAL_REGISTRY)) {
        const file = surface.file(component);
        const declared = surface.read(
          readFileSync(path.join(ROOT, file), 'utf8')
        );
        for (const prop of component.props) {
          const expected = prop.deprecatedValues ?? null;
          const text = declared.get(surface.propName(prop.name));
          if (text === undefined) {
            if (expected !== null && !surface.mayOmit) {
              mismatches.push(
                `${component.name}.${prop.name}: has deprecated values but is not declared in ${file}`
              );
            }
            continue;
          }
          const stated = readDeprecatedValuesNote(text);
          if (stated !== null) noted++;
          if (canon(stated) !== canon(expected)) {
            mismatches.push(
              `${component.name}.${prop.name}: registry ${JSON.stringify(expected)}, ${file} ${JSON.stringify(stated)}`
            );
          }
        }
        for (const [name, text] of declared) {
          const isProp = component.props.some(
            (p) => surface.propName(p.name) === name
          );
          if (!isProp && readDeprecatedValuesNote(text) !== null) {
            mismatches.push(
              `${component.name}: ${file} deprecates values of ${name}, which is no registry prop`
            );
          }
        }
      }
      expect(mismatches).toEqual([]);
      if (!surface.mayOmit) expect(noted).toBe(valuesWithDeprecations.length);
      else expect(noted).toBeGreaterThan(0);
    });
  }

  it('story controls offer only current values', () => {
    const mismatches: string[] = [];
    for (const component of Object.values(LOCAL_REGISTRY)) {
      const file = `docs/src/stories/${component.name}.stories.tsx`;
      const options = readStoryOptions(
        readFileSync(path.join(ROOT, file), 'utf8')
      );
      for (const prop of component.props) {
        const offered = options.get(prop.name);
        if (!offered) continue;
        const stale = offered.filter(
          (v) =>
            prop.deprecatedValues && Object.hasOwn(prop.deprecatedValues, v)
        );
        if (stale.length > 0) {
          mismatches.push(
            `${component.name}.${prop.name}: ${file} offers deprecated ${stale.join(', ')}`
          );
        }
      }
    }
    expect(mismatches).toEqual([]);
  });

  for (const framework of ['react', 'vue', 'angular'] as const) {
    it(`${framework} skill API surface: lists current values as the type and deprecated ones only in the flag`, () => {
      const file = `.claude/skills/shared/${framework}-api-surface.md`;
      const surface = readSkillSurfaceProps(
        readFileSync(path.join(ROOT, file), 'utf8')
      );
      const mismatches: string[] = [];
      let compared = 0;
      for (const component of Object.values(LOCAL_REGISTRY)) {
        const props = surface.get(component.name);
        if (!props) continue;
        for (const prop of component.props) {
          const listed = props.get(prop.name);
          if (!listed || !prop.values) continue;
          compared++;
          const expected = {
            values: currentValues(prop),
            deprecatedValues: prop.deprecatedValues ?? null,
          };
          if (
            listed.values &&
            (listed.values.join('|') !== expected.values.join('|') ||
              canon(listed.deprecatedValues) !==
                canon(expected.deprecatedValues))
          ) {
            mismatches.push(
              `${component.name}.${prop.name}: registry ${JSON.stringify(expected)}, ${file} ${JSON.stringify(listed)}`
            );
          }
        }
      }
      expect(mismatches).toEqual([]);
      expect(compared).toBeGreaterThan(100);
    });
  }
});

/**
 * Where each wrapper exposes its methods, and how many deprecated ones it
 * states in all. The hand-written `.jsx` files and docs wrappers never
 * exposed every method, so their totals are pinned lower: a method removed
 * from one of them before the next major changes the number.
 */
const METHOD_SURFACES = [
  { ...SURFACES[0], stated: 39 },
  {
    label: 'React .jsx',
    file: SURFACES[1].file,
    read: (source: string) => readPropDeprecations(source, 'tsx'),
    stated: 11,
  },
  { ...SURFACES[2], stated: 39 },
  { ...SURFACES[3], stated: 39 },
  { ...SURFACES[4], stated: 39 },
  { ...SURFACES[5], stated: 10 },
];

describe('every surface states exactly the registry deprecated methods', () => {
  for (const surface of METHOD_SURFACES) {
    it(`${surface.label}: a deprecated method says so with the registry message, and a current one does not`, () => {
      const mismatches: string[] = [];
      let stated = 0;
      for (const component of Object.values(LOCAL_REGISTRY)) {
        const file = surface.file(component);
        const declared = surface.read(
          readFileSync(path.join(ROOT, file), 'utf8')
        );
        const deprecated = new Map(
          component.deprecatedMethods?.map((m) => [m.name, m.deprecated])
        );
        const current =
          COMPONENT_METADATA[component.tagName.replace('wa-', '')].methods;
        for (const name of [
          ...deprecated.keys(),
          ...current.map((m) => m.name),
        ]) {
          if (!declared.has(name)) continue;
          const expected = deprecated.get(name) ?? null;
          if (declared.get(name) !== expected) {
            mismatches.push(
              `${component.name}.${name}(): registry ${JSON.stringify(expected)}, ${file} ${JSON.stringify(declared.get(name))}`
            );
          } else if (expected !== null) stated++;
        }
      }
      expect(mismatches).toEqual([]);
      expect(stated).toBe(surface.stated);
    });
  }

  for (const framework of ['react', 'vue', 'angular'] as const) {
    it(`${framework} skill API surface: lists exactly the registry deprecated methods`, () => {
      const file = `.claude/skills/shared/${framework}-api-surface.md`;
      const listed = readSkillSurfaceDeprecatedMethods(
        readFileSync(path.join(ROOT, file), 'utf8')
      );
      const expected = new Map(
        Object.values(LOCAL_REGISTRY)
          .filter((c) => c.deprecatedMethods)
          .map((c) => [
            c.name,
            new Map(c.deprecatedMethods?.map((m) => [m.name, m.deprecated])),
          ])
      );
      expect(expected.size).toBe(20);
      expect(listed).toEqual(expected);
    });
  }
});
