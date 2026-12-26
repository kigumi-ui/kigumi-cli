/**
 * CEM -> ComponentMetadata.fields: the public fields a consumer can set only
 * from JavaScript (issue #296). A registry prop marked `javascriptOnly` names
 * one of them, and the function harnesses probe it.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  extractFields,
  type CustomElementsJSON,
} from '../../scripts/parse-custom-elements.js';
import { resolveCem } from '../../scripts/find-cem.js';
import { COMPONENT_METADATA } from '../../src/utils/component-metadata.js';

describe('extractFields (pure)', () => {
  it('keeps a described public field without an attribute, with its type', () => {
    expect(
      extractFields({
        members: [
          {
            kind: 'field',
            name: 'valueFormatter',
            description: 'Formats.',
            type: { text: '(value: number) => string' },
          },
          {
            kind: 'field',
            name: 'isRange',
            description: 'Range?',
            readonly: true,
          },
        ],
      })
    ).toEqual([
      {
        name: 'valueFormatter',
        description: 'Formats.',
        type: '(value: number) => string',
      },
      { name: 'isRange', description: 'Range?', readonly: true },
    ]);
  });

  it('drops attributes, methods, private, protected, static and undescribed members', () => {
    expect(
      extractFields({
        members: [
          {
            kind: 'field',
            name: 'label',
            description: 'L.',
            attribute: 'label',
          },
          { kind: 'method', name: 'focus', description: 'F.' },
          { kind: 'field', name: 'a', description: 'A.', privacy: 'private' },
          { kind: 'field', name: 'b', description: 'B.', privacy: 'protected' },
          { kind: 'field', name: 'c', description: 'C.', static: true },
          { kind: 'field', name: 'slider' },
        ],
      })
    ).toEqual([]);
  });
});

describe('committed COMPONENT_METADATA fields', () => {
  it("records Slider's valueFormatter with the CEM type", () => {
    expect(
      COMPONENT_METADATA.slider?.fields.find((f) => f.name === 'valueFormatter')
    ).toMatchObject({ type: '(value: number) => string' });
  });

  // Every component the Free package lacks is Pro, so its prose must not be
  // committed, whether or not PRO_COMPONENTS remembered to name it.
  it('carries no Web Awesome Pro prose', async () => {
    const free = await resolveCem(path.resolve(import.meta.dirname, '../..'), {
      tier: 'free',
    });
    expect(free.path, 'the Free package is a dev dependency').not.toBeNull();
    const freeTags = new Set(
      (
        JSON.parse(readFileSync(free.path ?? '', 'utf8')) as CustomElementsJSON
      ).modules.flatMap((m) =>
        (m.declarations ?? []).flatMap((d) => (d.tagName ? [d.tagName] : []))
      )
    );
    const proOnly = Object.values(COMPONENT_METADATA).filter(
      (c) => !freeTags.has(c.tagName)
    );
    expect(proOnly.length).toBeGreaterThan(0);
    const withProse = proOnly.flatMap((c) =>
      [...c.events, ...c.slots, ...c.methods, ...c.fields]
        .filter((member) => 'description' in member)
        .map((member) => `${c.tagName} ${member.name}`)
    );
    expect(withProse).toEqual([]);
  });
});
