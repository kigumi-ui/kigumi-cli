/**
 * No Web Awesome Pro documentation prose in the committed metadata.
 *
 * Pro's license forbids handing its assets to people without a license, so
 * the parser drops the descriptions of every component the free package does
 * not have. Which components those are comes from the free manifest, read
 * here too: a hand-kept list once missed the unwrapped data grid.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { COMPONENT_METADATA } from '../../src/utils/component-metadata.js';
import { CSS_METADATA } from '../../scripts/css-metadata.js';
import { resolveCem } from '../../scripts/find-cem.js';

const ROOT = path.resolve(__dirname, '../..');

async function freeTagNames(): Promise<Set<string | undefined>> {
  const free = await resolveCem(ROOT, { tier: 'free' });
  expect(free.path, 'the free Web Awesome manifest is installed').not.toBe(
    null
  );
  const manifest = JSON.parse(fs.readFileSync(free.path!, 'utf8')) as {
    modules: Array<{ declarations?: Array<{ tagName?: string }> }>;
  };
  return new Set(
    manifest.modules.flatMap((m) => m.declarations ?? []).map((d) => d.tagName)
  );
}

describe('committed component metadata', () => {
  it('carries no description for a component only the Pro package has', async () => {
    const freeTags = await freeTagNames();
    const proOnly = Object.values(COMPONENT_METADATA).filter(
      (c) => !freeTags.has(c.tagName)
    );
    expect(proOnly.length, 'some components are Pro-only').toBeGreaterThan(0);

    const described = proOnly.flatMap((c) =>
      [...c.events, ...c.slots, ...c.methods]
        .filter((member) => 'description' in member)
        .map((member) => `${c.tagName} ${member.name}`)
    );
    expect(described).toEqual([]);
  });
});

// These end up in the comments of the CSS Templates, which ship in the npm
// package to every user (issue #308).
describe('committed CSS metadata', () => {
  it('describes parts and custom properties of free components only', async () => {
    const freeTags = await freeTagNames();
    const members = Object.entries(CSS_METADATA).flatMap(([key, css]) =>
      [...css.parts, ...css.customProperties].map((member) => ({
        name: `wa-${key} ${member.name}`,
        pro: !freeTags.has(`wa-${key}`),
        described: Boolean(member.description),
      }))
    );
    expect(members.filter((m) => m.pro).length).toBeGreaterThan(0);

    expect(
      members.filter((m) => m.pro && m.described).map((m) => m.name)
    ).toEqual([]);
    expect(
      members.filter((m) => !m.pro && !m.described).map((m) => m.name)
    ).toEqual([]);
  });
});
