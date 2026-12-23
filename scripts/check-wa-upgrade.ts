#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * Web Awesome Upgrade Reporter
 *
 * PURPOSE: Web Awesome is the one dependency Dependabot is explicitly told to
 * leave alone, because a bump is not a version string: it touches the
 * registry, the templates, the docs and the fixtures at once, and
 * `validate:wa-pins` guards six separate places that name the version. That
 * exclusion is deliberate, and this script is built around it rather than
 * through it.
 *
 * The cost of the exclusion is that nobody notices a release. This closes
 * that gap without touching the pin: it fetches the published package,
 * compares its custom-elements manifest against the pinned one, and reports
 * what an upgrade would actually mean.
 *
 * REPORTS (never fails the build):
 * - Components added and removed between the pinned and latest versions.
 * - Attributes removed, or whose type changed, on components that exist in
 *   both. Those are where a bump breaks generated wrappers.
 * - Every other public name removed, added or newly deprecated on those
 *   components: methods, events, slots, CSS parts, CSS custom properties, and
 *   added attributes. A method dropped from the manifest disappears from the
 *   generated wrapper's ref, which breaks users just as a lost attribute does.
 * - The six pin locations an upgrade has to update.
 *
 * This script always exits 0. A release upstream is information, and the
 * decision to take it stays a human one.
 *
 * WHY THE FREE PACKAGE: the Pro package carries the same manifest but needs a
 * token. Component and attribute shape is identical across both, so reading
 * the free tarball keeps this job credential-free.
 *
 * USAGE:
 *   pnpm check:wa-upgrade                  # pinned -> latest published
 *   pnpm check:wa-upgrade 3.14.0 3.15.0    # any two published versions
 *   tsx scripts/check-wa-upgrade.ts
 */

import { execFileSync } from 'node:child_process';
import fs from 'fs-extra';
import os from 'os';
import path from 'path';
import pc from 'picocolors';
import { MANIFEST_EVENT_ARTIFACTS } from './event-types.js';
import { collectPins } from './validate-wa-pins.js';
import { DEFAULT_WEBAWESOME_VERSION } from '../src/constants.js';

const PACKAGE = '@awesome.me/webawesome';
const CEM_SUBPATH = 'package/dist/custom-elements.json';

// ── Types ───────────────────────────────────────────────────────────────────

export interface AttributeChange {
  component: string;
  attribute: string;
  from: string;
  to: string;
}

export interface UpgradeReport {
  current: string;
  latest: string;
  upToDate: boolean;
  addedComponents: string[];
  removedComponents: string[];
  removedAttributes: string[];
  changedAttributes: AttributeChange[];
  /** `tag kind name`, e.g. `wa-input method resetValidity`. */
  removedApi: string[];
  addedApi: string[];
  deprecatedApi: string[];
  pinLocations: string[];
}

// ── Manifest reading ────────────────────────────────────────────────────────

/**
 * Every custom element tag the manifest declares. A component the manifest
 * does not name cannot be wrapped, so this is the unit an upgrade adds or
 * takes away.
 */
export function tagNames(manifest: unknown): string[] {
  const modules =
    (manifest as { modules?: Array<{ declarations?: unknown[] }> }).modules ??
    [];
  const tags = new Set<string>();
  for (const module of modules) {
    for (const declaration of module.declarations ?? []) {
      const tag = (declaration as { tagName?: string }).tagName;
      if (tag) {
        tags.add(tag);
      }
    }
  }
  return [...tags].sort();
}

/**
 * Flatten the manifest to `tag.attribute -> declared type`. Comparing this
 * map across two versions is what turns "a release happened" into "this is
 * what would break".
 */
export function attributeTypes(manifest: unknown): Map<string, string> {
  const modules =
    (manifest as { modules?: Array<{ declarations?: unknown[] }> }).modules ??
    [];
  const types = new Map<string, string>();
  for (const module of modules) {
    for (const declaration of module.declarations ?? []) {
      const dec = declaration as {
        tagName?: string;
        attributes?: Array<{ name?: string; type?: { text?: string } }>;
      };
      if (!dec.tagName) {
        continue;
      }
      for (const attribute of dec.attributes ?? []) {
        if (attribute.name) {
          types.set(
            `${dec.tagName}.${attribute.name}`,
            attribute.type?.text ?? ''
          );
        }
      }
    }
  }
  return types;
}

interface NamedEntry {
  name?: string;
  deprecated?: boolean | string;
}

interface MemberEntry extends NamedEntry {
  kind?: string;
  privacy?: string;
  static?: boolean;
  description?: string;
}

interface ElementDeclaration {
  tagName?: string;
  attributes?: NamedEntry[];
  events?: NamedEntry[];
  slots?: NamedEntry[];
  cssParts?: NamedEntry[];
  cssProperties?: NamedEntry[];
  members?: MemberEntry[];
}

/**
 * Every public name a component exposes, as `tag kind name -> deprecated`.
 * Methods follow the rule `parse-custom-elements.ts` applies, so the ones
 * listed here are the ones a generated wrapper exposes. Events the manifest
 * lists but the component never fires are left out, as the parser does.
 */
export function publicApi(manifest: unknown): Map<string, boolean> {
  const modules =
    (manifest as { modules?: Array<{ declarations?: ElementDeclaration[] }> })
      .modules ?? [];
  const api = new Map<string, boolean>();
  for (const dec of modules.flatMap((module) => module.declarations ?? [])) {
    if (!dec.tagName) continue;
    const methods = (dec.members ?? []).filter(
      (member) =>
        member.kind === 'method' &&
        member.privacy !== 'private' &&
        !member.static &&
        member.description
    );
    const artifacts = MANIFEST_EVENT_ARTIFACTS[dec.tagName] ?? {};
    const events = dec.events?.filter(
      (event) => !event.name || !(event.name in artifacts)
    );
    const kinds: Array<[string, NamedEntry[] | undefined]> = [
      ['attribute', dec.attributes],
      ['method', methods],
      ['event', events],
      ['slot', dec.slots],
      ['part', dec.cssParts],
      ['css-property', dec.cssProperties],
    ];
    for (const [kind, entries] of kinds) {
      for (const entry of entries ?? []) {
        const name = entry.name || (kind === 'slot' ? '(default)' : '');
        if (name) {
          api.set(`${dec.tagName} ${kind} ${name}`, Boolean(entry.deprecated));
        }
      }
    }
  }
  return api;
}

/**
 * Compare two manifests. Attribute findings are limited to components present
 * in both versions: an attribute "missing" because its whole component was
 * removed is already reported as a removed component, and repeating it as an
 * attribute finding would bury the signal.
 */
export function diffManifests(
  pinned: unknown,
  latest: unknown
): Pick<
  UpgradeReport,
  | 'addedComponents'
  | 'removedComponents'
  | 'removedAttributes'
  | 'changedAttributes'
  | 'removedApi'
  | 'addedApi'
  | 'deprecatedApi'
> {
  const before = new Set(tagNames(pinned));
  const after = new Set(tagNames(latest));

  const addedComponents = [...after].filter((tag) => !before.has(tag)).sort();
  const removedComponents = [...before].filter((tag) => !after.has(tag)).sort();

  const survivors = new Set([...before].filter((tag) => after.has(tag)));
  const beforeAttrs = attributeTypes(pinned);
  const afterAttrs = attributeTypes(latest);

  const removedAttributes: string[] = [];
  const changedAttributes: AttributeChange[] = [];

  for (const [key, from] of beforeAttrs) {
    const component = key.slice(0, key.indexOf('.'));
    if (!survivors.has(component)) {
      continue;
    }
    if (!afterAttrs.has(key)) {
      removedAttributes.push(key);
      continue;
    }
    const to = afterAttrs.get(key)!;
    if (to !== from) {
      changedAttributes.push({
        component,
        attribute: key.slice(key.indexOf('.') + 1),
        from,
        to,
      });
    }
  }

  const beforeApi = publicApi(pinned);
  const afterApi = publicApi(latest);
  const survives = (key: string) => survivors.has(key.split(' ')[0]);

  return {
    addedComponents,
    removedComponents,
    // Removed attributes have their own list above.
    removedApi: [...beforeApi.keys()]
      .filter((key) => survives(key) && !afterApi.has(key))
      .filter((key) => key.split(' ')[1] !== 'attribute')
      .sort(),
    addedApi: [...afterApi.keys()]
      .filter((key) => survives(key) && !beforeApi.has(key))
      .sort(),
    deprecatedApi: [...afterApi]
      .filter(([key, deprecated]) => deprecated && beforeApi.get(key) === false)
      .map(([key]) => key)
      .sort(),
    removedAttributes: removedAttributes.sort(),
    changedAttributes: changedAttributes.sort((a, b) =>
      `${a.component}.${a.attribute}`.localeCompare(
        `${b.component}.${b.attribute}`
      )
    ),
  };
}

// ── Package fetching ────────────────────────────────────────────────────────

function latestPublished(): string | null {
  try {
    const out = execFileSync('npm', ['view', PACKAGE, 'version'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out.trim() || null;
  } catch {
    return null;
  }
}

/**
 * Download one published version and return its manifest. Uses `npm pack`
 * rather than an install, so nothing is added to the tree and no lockfile is
 * touched.
 */
function fetchManifest(version: string, parentDir: string): unknown | null {
  try {
    // One directory per version: `3.0.0` is also part of a `3.0.0-beta.1`
    // tarball's name, so a shared one can hand back the wrong package.
    const workDir = fs.mkdtempSync(path.join(parentDir, 'pack-'));
    execFileSync('npm', ['pack', `${PACKAGE}@${version}`, '--silent'], {
      cwd: workDir,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const tarball = fs
      .readdirSync(workDir)
      .find((name) => name.endsWith('.tgz'));
    if (!tarball) {
      return null;
    }
    execFileSync('tar', ['-xzf', tarball, CEM_SUBPATH], {
      cwd: workDir,
      stdio: 'ignore',
    });
    return fs.readJsonSync(path.join(workDir, CEM_SUBPATH));
  } catch {
    return null;
  }
}

export function checkWaUpgrade(
  from?: string,
  to?: string
): UpgradeReport | null {
  const current = from ?? DEFAULT_WEBAWESOME_VERSION;
  const latest = to ?? latestPublished();

  if (latest === null) {
    return null;
  }

  const pinLocations = collectPins().map((pin) => pin.location);

  if (latest === current) {
    return {
      current,
      latest,
      upToDate: true,
      addedComponents: [],
      removedComponents: [],
      removedAttributes: [],
      changedAttributes: [],
      removedApi: [],
      addedApi: [],
      deprecatedApi: [],
      pinLocations,
    };
  }

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wa-upgrade-'));
  try {
    const pinnedManifest = fetchManifest(current, workDir);
    const latestManifest = fetchManifest(latest, workDir);

    if (!pinnedManifest || !latestManifest) {
      return null;
    }

    return {
      current,
      latest,
      upToDate: false,
      ...diffManifests(pinnedManifest, latestManifest),
      pinLocations,
    };
  } finally {
    fs.removeSync(workDir);
  }
}

// ── Reporting ───────────────────────────────────────────────────────────────

function printReport(report: UpgradeReport): void {
  if (report.upToDate) {
    console.log(
      pc.green(
        `\nWeb Awesome is on the latest published version (${report.current}).\n`
      )
    );
    return;
  }

  console.log(pc.cyan(`\nWeb Awesome ${report.current} -> ${report.latest}\n`));

  const breaking =
    report.removedComponents.length > 0 ||
    report.removedAttributes.length > 0 ||
    report.removedApi.length > 0 ||
    report.changedAttributes.length > 0;

  if (!breaking) {
    console.log(
      'Additive only: nothing was removed and no attribute type changed.\n'
    );
  }

  if (report.addedComponents.length > 0) {
    console.log(`New components (${report.addedComponents.length}):`);
    for (const tag of report.addedComponents) {
      console.log(`  + ${tag}`);
    }
    console.log('');
  }

  if (report.removedComponents.length > 0) {
    console.log(`Removed components (${report.removedComponents.length}):`);
    for (const tag of report.removedComponents) {
      console.log(`  - ${tag}`);
    }
    console.log('');
  }

  if (report.removedAttributes.length > 0) {
    console.log(
      `Attributes removed from existing components (${report.removedAttributes.length}):`
    );
    for (const key of report.removedAttributes) {
      console.log(`  - ${key}`);
    }
    console.log('');
  }

  if (report.changedAttributes.length > 0) {
    console.log(
      `Attribute types changed (${report.changedAttributes.length}):`
    );
    for (const change of report.changedAttributes) {
      console.log(`  ~ ${change.component}.${change.attribute}`);
      console.log(`      ${change.from || '(none)'}`);
      console.log(`   -> ${change.to || '(none)'}`);
    }
    console.log('');
  }

  const apiSections: Array<[string, string, string[]]> = [
    ['Other public API removed', '-', report.removedApi],
    ['Public API added to existing components', '+', report.addedApi],
    ['Newly deprecated', '!', report.deprecatedApi],
  ];
  for (const [title, mark, keys] of apiSections) {
    if (keys.length === 0) continue;
    console.log(`${title} (${keys.length}):`);
    for (const key of keys) {
      console.log(`  ${mark} ${key}`);
    }
    console.log('');
  }

  console.log('An upgrade has to update every pin location:');
  for (const location of report.pinLocations) {
    console.log(`  - ${location}`);
  }
  console.log(
    '\nThen regenerate: pnpm generate:metadata && pnpm generate:templates'
  );
  console.log(
    'Reported, not failed. Web Awesome is excluded from Dependabot on purpose.\n'
  );
}

function main(): void {
  try {
    const [from, to] = process.argv.slice(2);
    const report = checkWaUpgrade(from, to);

    if (report === null) {
      console.log(
        pc.dim('\nCould not reach the registry; nothing to report this run.\n')
      );
      process.exit(0);
    }

    printReport(report);

    if (process.env.GITHUB_OUTPUT) {
      const lines = [
        `upgrade=${report.upToDate ? '0' : '1'}`,
        `current=${report.current}`,
        `latest=${report.latest}`,
      ];
      fs.appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
    }
  } catch (error) {
    console.error(
      pc.yellow(
        `Web Awesome upgrade check could not complete: ${
          error instanceof Error ? error.message : String(error)
        }`
      )
    );
  }
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
