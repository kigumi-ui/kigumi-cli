/**
 * No Web Awesome Pro documentation prose in the committed component metadata.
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
import { resolveCem } from '../../scripts/find-cem.js';

const ROOT = path.resolve(__dirname, '../..');

describe('committed component metadata', () => {
  it('carries no description for a component only the Pro package has', async () => {
    const free = await resolveCem(ROOT, { tier: 'free' });
    expect(free.path, 'the free Web Awesome manifest is installed').not.toBe(
      null
    );
    const manifest = JSON.parse(fs.readFileSync(free.path!, 'utf8')) as {
      modules: Array<{ declarations?: Array<{ tagName?: string }> }>;
    };
    const freeTags = new Set(
      manifest.modules
        .flatMap((m) => m.declarations ?? [])
        .map((d) => d.tagName)
    );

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
