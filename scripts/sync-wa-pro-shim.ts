#!/usr/bin/env tsx
/* eslint-disable no-console */
/**
 * Sync Pro Shim Generator
 *
 * Reads installed @awesome.me/webawesome-pro types and writes
 * accurate ambient declarations to typecheck-shims/wa-pro-{paths,jsx}.d.ts.
 *
 * Run `pnpm generate:pro-shim` after every Web Awesome bump, after
 * `generate:metadata` (the method signatures come from COMPONENT_METADATA).
 * `validate:generated-fresh` Check A regenerates both files and fails when
 * the committed ones differ, so a bump that skips this step cannot merge.
 *
 * Reads the Pro package the docs site installs (`docs/node_modules`), found
 * through `resolveCem({ tier: 'pro' })`, so no root install is needed.
 *
 * The script is idempotent: 2 runs produce identical output.
 */

import { Project, type ClassDeclaration, type SourceFile } from 'ts-morph';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import { COMPONENT_METADATA } from '../src/utils/component-metadata.js';
import { getAllComponents } from '../src/utils/registry.js';
import { toPascalCase } from '../src/utils/naming.js';
import { LOCAL_REGISTRY } from '../src/utils/registry.js';
import { componentMethods } from '../src/utils/registry/deprecated-methods.js';
import {
  DOM_GLOBALS,
  formatParameters,
  javascriptOnlyProps,
} from './generator-utils.js';
import { resolveCem } from './find-cem.js';
import { isEntryPoint } from './is-entry-point.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');
/** The Pro package's `dist/`, set by main() before anything reads it. */
let PRO_PKG = '';
const SHIMS_DIR = path.join(PROJECT_ROOT, 'typecheck-shims');
const FREE_PATH_PREFIX = '@awesome.me/webawesome/dist/components';

// The Pro-only components, from the registry: the only tier list, held to
// the free Web Awesome package by validate:cem-sync.
const PRO_COMPONENTS = Object.entries(getAllComponents())
  .filter(([, component]) => component.tier === 'pro')
  .map(([key]) => key)
  .sort();

function classNameFor(comp: string): string {
  return 'Wa' + toPascalCase(comp);
}

// Primitives and built-in types that don't need a local `export type` stub.
// A stub for a DOM or JavaScript global would shadow it: with `Date` stubbed,
// Date Picker's `isDateDisabled` would take an `unknown`.
const KNOWN_TYPES = new Set([
  ...DOM_GLOBALS,
  'string',
  'number',
  'boolean',
  'null',
  'undefined',
  'void',
  'any',
  'unknown',
  'never',
]);

/**
 * Methods every `HTMLElement` has. Declared optional like the others, they
 * would make a shim class no `HTMLElement`, which `restoreProperty()` takes.
 */
const HTML_ELEMENT_METHODS = new Set(['focus', 'blur']);

/**
 * Collect PascalCase type identifiers from a type string that aren't in the
 * known-safe set and therefore need a local `export type X = unknown;` stub
 * to avoid TS2304 (Cannot find name 'X').
 */
function collectUnknownTypeIdents(typeStr: string): string[] {
  const matches = typeStr.match(/\b([A-Z][A-Za-z0-9]*)\b/g) ?? [];
  return [...new Set(matches.filter((t) => !KNOWN_TYPES.has(t)))];
}

/**
 * Drop comments carried over from the Pro package's type definitions.
 *
 * Web Awesome Pro is commercial software whose license forbids distributing
 * Pro assets to people without a license. Property names and type signatures
 * are interface facts this repository needs in order to type-check, but the
 * prose describing them is Fonticons' authored documentation and must not be
 * committed here. Pro licensees still get the real descriptions from the
 * package itself in their editor.
 */
function stripProProse(text: string): string {
  return text
    .replace(/\/\*\*[\s\S]*?\*\//g, '')
    .replace(/^[ \t]*\/\/.*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\{\n\s*\n/g, '{\n');
}

/**
 * The registry's JavaScript-only props of a component, declared as the Pro
 * class declares them, so a Template's `WaCombobox['filter']` resolves
 * without the package (issue #297). A type the Pro file declares itself is
 * copied without its prose, a Web Awesome element is imported from the
 * registry's component, and anything else (Lit's `TemplateResult`) becomes
 * `unknown`.
 */
function buildFields(
  comp: string,
  sf: SourceFile,
  cls: ClassDeclaration
): { types: Map<string, string>; fieldLines: string[] } {
  const types = new Map<string, string>();

  function declareTypesIn(typeText: string): void {
    for (const name of collectUnknownTypeIdents(typeText)) {
      if (types.has(name)) continue;
      const local = sf.getInterface(name) ?? sf.getTypeAlias(name);
      const element = Object.values(LOCAL_REGISTRY).find(
        (c) => `Wa${c.name}` === name
      );
      if (local) {
        const text = stripProProse(local.getText()).replace(/^\s*\n/gm, '');
        types.set(name, text);
        declareTypesIn(text);
      } else if (element) {
        types.set(name, `import type ${name} from '${element.importPath}';`);
      } else {
        types.set(name, `export type ${name} = unknown;`);
      }
    }
  }

  const component = LOCAL_REGISTRY[comp];
  const fieldLines = javascriptOnlyProps(component.props).map((prop) => {
    const field = cls.getProperty(prop.name);
    const type = field?.getTypeNode()?.getText();
    if (!field || !type) {
      throw new Error(
        `${classNameFor(comp)} declares no typed field "${prop.name}", which the registry surfaces`
      );
    }
    declareTypesIn(type);
    return `    ${prop.name}${field.hasQuestionToken() ? '?' : ''}: ${type};`;
  });
  return { types, fieldLines };
}

/**
 * Verify the expected class exists in the Pro component .d.ts, then build
 * an enriched stub that includes method signatures sourced from
 * COMPONENT_METADATA and the registry's deprecated methods, the same source
 * of truth the React generator uses (`componentMethods()`), and the fields
 * `buildFields()` returns.
 *
 * Methods are emitted as optional (methodName?(...): void), except those
 * every element has (`HTML_ELEMENT_METHODS`), to match the
 * `typeof xRef.current.method === 'function'` guard pattern in the generator.
 *
 * For parameter types that reference Pro-specific identifiers (e.g.
 * ToastCreateOptions) we emit `export type X = unknown;` alongside the class
 * so TS can resolve the name without importing the real Pro package.
 */
function buildClassDeclaration(comp: string): {
  typeLines: string[];
  classDecl: string;
} {
  const dtsPath = path.join(PRO_PKG, 'components', comp, `${comp}.d.ts`);
  if (!fs.existsSync(dtsPath)) {
    throw new Error(`Pro component .d.ts not found: ${dtsPath}`);
  }
  const project = new Project({ skipAddingFilesFromTsConfig: true });
  const sf = project.addSourceFileAtPath(dtsPath);
  const expectedName = classNameFor(comp);
  const cls = sf.getClass(expectedName);
  if (!cls) {
    throw new Error(
      `Class ${expectedName} not found in ${dtsPath}. ` +
        `Got: ${sf
          .getClasses()
          .map((c) => c.getName())
          .join(', ')}`
    );
  }

  const metadata = COMPONENT_METADATA[comp];
  if (!metadata) {
    console.warn(
      `⚠ No COMPONENT_METADATA entry for Pro component "${comp}". ` +
        `The shim class will be method-less. Add an entry to ` +
        `src/utils/component-metadata.ts to expose its methods.`
    );
  }
  const component = Object.values(LOCAL_REGISTRY).find(
    (c) => c.tagName === `wa-${comp}`
  );
  const methods = componentMethods(metadata, component);

  const extraTypeIdents: string[] = [];
  const methodLines = methods.map((m) => {
    const params = (m.parameters ?? [])
      .map((p) => {
        // Collect any unknown PascalCase type idents for stub export
        collectUnknownTypeIdents(p.type).forEach((t) => {
          if (!extraTypeIdents.includes(t)) extraTypeIdents.push(t);
        });
        return formatParameters([p]);
      })
      .join(', ');
    const optional = HTML_ELEMENT_METHODS.has(m.name) ? '' : '?';
    return `    ${m.name}${optional}(${params}): void;`;
  });

  const className = classNameFor(comp);
  const { types, fieldLines } = buildFields(comp, sf, cls);
  const members = [...fieldLines, ...methodLines];

  if (members.length === 0) {
    return {
      typeLines: [],
      classDecl: `class ${className} extends HTMLElement {}`,
    };
  }

  return {
    typeLines: [
      ...types.values(),
      ...extraTypeIdents
        .filter((t) => !types.has(t))
        .map((t) => `export type ${t} = unknown;`),
    ],
    classDecl: `class ${className} extends HTMLElement {
${members.join('\n')}
  }`,
  };
}

function buildPathsContent(): string {
  const header = `/**
 * GENERATED by scripts/sync-wa-pro-shim.ts. Do not edit by hand.
 *
 * Ambient module declarations for Pro-only Web Awesome import paths.
 * Templates import from the Free path (\`@awesome.me/webawesome/dist/...\`);
 * at materialize time the path is rewritten to \`webawesome-pro/...\`.
 *
 * MUST be a SCRIPT file (no top-level import/export). In a module file,
 * \`declare module 'X' { ... }\` becomes a module *augmentation* that
 * requires 'X' to already be known — defeating the purpose for unknown
 * Pro paths.
 */

`;

  const blocks = PRO_COMPONENTS.map((comp) => {
    const { typeLines, classDecl } = buildClassDeclaration(comp);
    const body = [
      ...typeLines.map((line) => line.replace(/^/gm, '  ')),
      `  export default ${classDecl}`,
    ].join('\n');
    return `declare module '${FREE_PATH_PREFIX}/${comp}/${comp}.js' {
${body}
}
`;
  });

  return header + blocks.join('\n');
}

function buildJsxContent(): string {
  const proJsxPath = path.join(PRO_PKG, 'custom-elements-jsx.d.ts');
  if (!fs.existsSync(proJsxPath)) {
    throw new Error(`Pro JSX d.ts not found: ${proJsxPath}`);
  }
  const project = new Project({ skipAddingFilesFromTsConfig: true });
  const sf = project.addSourceFileAtPath(proJsxPath);

  // CustomElements and WaXxxProps are type aliases, not interfaces.
  const customElementsAlias = sf.getTypeAlias('CustomElements');
  if (!customElementsAlias) {
    throw new Error('CustomElements type alias not found in Pro JSX d.ts');
  }
  const customElementsTypeLiteral = customElementsAlias.getTypeNodeOrThrow();

  const proTags = new Set(PRO_COMPONENTS.map((c) => `wa-${c}`));
  const tagEntries: string[] = [];
  const propsTypeNames = new Set<string>();

  for (const member of customElementsTypeLiteral.getMembers()) {
    const name = member.getName().replace(/^['"]|['"]$/g, '');
    if (!proTags.has(name)) continue;

    const typeText = member.getTypeNodeOrThrow().getText();
    tagEntries.push(`  '${name}': ${typeText};`);

    const propsMatches = typeText.match(/Wa\w+Props/g);
    propsMatches?.forEach((p) => propsTypeNames.add(p));
  }

  // Sort to keep deterministic output across runs
  const sortedTagEntries = [...tagEntries].sort();
  const sortedPropsNames = [...propsTypeNames].sort();

  const inlinedInterfaces: string[] = [];
  for (const typeName of sortedPropsNames) {
    const typeAlias = sf.getTypeAlias(typeName);
    if (!typeAlias) {
      console.warn(`Props type alias ${typeName} not found, skipping inline`);
      continue;
    }
    // Props type aliases only use WaXxx['prop'] indexed accesses,
    // which resolve via the imports block at the top of the JSX file.
    // No external stubbing needed.
    inlinedInterfaces.push(stripProProse(typeAlias.getText()));
  }

  const importsBlock = PRO_COMPONENTS.slice()
    .sort()
    .map((c) => {
      const cls = classNameFor(c);
      return `import type ${cls} from '${FREE_PATH_PREFIX}/${c}/${c}.js';`;
    })
    .join('\n');

  return `/**
 * GENERATED by scripts/sync-wa-pro-shim.ts. Do not edit by hand.
 *
 * JSX intrinsic-element declarations for Pro-only Web Awesome components.
 * Mirrors Free's CustomElements shape so React 19 (\`React.JSX\`),
 * Vue, and global JSX fallbacks all see Pro tags with accurate ref types.
 *
 * NOTE: Both \`declare module 'react'\` and \`declare global\` augmentations
 * are intentional and additive. Critical Rule #3 in CLAUDE.md ("declare
 * global not declare module 'react'") guards against overwriting React's
 * exports, but namespace-only augmentation of JSX.IntrinsicElements is
 * the standard idiom and what WA's own custom-elements-jsx.d.ts uses.
 */

${importsBlock}

// Inlined Pro props interfaces
${inlinedInterfaces.join('\n\n')}

type BaseProps<T extends HTMLElement> = {
  children?: any;
  class?: string;
  className?: string;
  ref?: T | ((e: T) => void);
  slot?: string;
  style?: any;
  [key: string]: any;
};

type BaseEvents = Record<string, ((e: any) => void) | undefined>;

interface WaProIntrinsicElements {
${sortedTagEntries.join('\n')}
}

declare module 'react' {
  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface IntrinsicElements extends WaProIntrinsicElements {}
  }
}

declare global {
  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface IntrinsicElements extends WaProIntrinsicElements {}
  }
}

export {};
`;
}

async function main() {
  const pro = await resolveCem(PROJECT_ROOT, { tier: 'pro' });
  if (!pro.found || pro.path === null) {
    console.error(
      '❌ Web Awesome Pro is not installed. Run `pnpm install` in docs/\n' +
        '   after `pnpm setup:npmrc` (GitHub Packages read access).\n'
    );
    process.exit(1);
  }
  PRO_PKG = path.dirname(pro.path);

  console.log('Syncing Pro shim from', PRO_PKG);

  const pathsContent = buildPathsContent();
  const jsxContent = buildJsxContent();

  await fs.writeFile(path.join(SHIMS_DIR, 'wa-pro-paths.d.ts'), pathsContent);
  console.log('✓ wrote wa-pro-paths.d.ts');

  await fs.writeFile(path.join(SHIMS_DIR, 'wa-pro-jsx.d.ts'), jsxContent);
  console.log('✓ wrote wa-pro-jsx.d.ts');

  console.log('\nNext: pnpm typecheck:templates');
}

if (isEntryPoint(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
