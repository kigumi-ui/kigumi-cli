/**
 * Function harness loop over every Angular Template (issue #77).
 *
 * The same CEM contract the React and Vue loops prove (issues #75, #76),
 * against the committed `.component.ts` Templates: host tag, CEM attributes,
 * CEM listeners with cleanup, dispatch reaching the `@Output()`, public CEM
 * methods on the component instance. On top, the Angular invariants: the
 * Template compiles, its selector is `k-` plus the tag (a direct child also
 * matches the `wa-*` tag, and runs once per tag, ADR 0019), `style` on the `k-*`
 * element reaches the host, and every form control implements
 * ControlValueAccessor through a real `[formControl]`.
 *
 * Templates compile through Angular's JIT compiler with their real
 * `styleUrl`, and Web Awesome deep-imports resolve to a stub
 * (`vitest.wa-stub-alias.ts`), so no Pro token is needed. The shared coverage
 * block (`_helpers/registry-coverage.ts`) rejects missing or emptied metadata
 * and stale eventless / methodless pins, and each run must also report what
 * it proved, so an emptied CEM field cannot read as a pass (ADR 0003).
 *
 * A CEM attribute may have no `@Input()` only where
 * `_helpers/angular-omitted-inputs.ts` pins it, and every pinned attribute
 * must really be omitted. React and Vue pass such attributes through their
 * rest spread; Angular has none, so they cannot reach the host there at all.
 * Any other CEM attribute, such as one a Web Awesome bump adds, fails here
 * until it gets an `@Input()` or a pin. The class seam is not proven for
 * Angular yet (#125).
 */
// @vitest-environment jsdom

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Type } from '@angular/core';
import { describe, expect, it } from 'vitest';
import { LOCAL_REGISTRY } from '../../src/utils/registry.js';
import { COMPONENT_METADATA } from '../../src/utils/component-metadata.js';
import { componentMethods } from '../../src/utils/registry/deprecated-methods.js';
import { toKebabCase } from '../../src/utils/naming.js';
import {
  FORM_CONTROL_FACETS,
  proveAngularTemplate,
  type AngularTemplateProbe,
  type FormValueProperty,
} from './angular-function-harness.js';
import {
  ANGULAR_INHERITED_OMISSIONS,
  ANGULAR_OMITTED_INPUTS,
} from './_helpers/angular-omitted-inputs.js';
import { METHODLESS_COMPONENTS } from './_helpers/methodless-components.js';
import { EVENTLESS_COMPONENTS } from './_helpers/eventless-components.js';
import { describeRegistryCoverage } from './_helpers/registry-coverage.js';
import {
  javascriptOnlyPropNames,
  ONCE_READY,
  writtenAsAttributes,
} from './_helpers/javascript-only-props.js';

const METHODLESS = new Set(METHODLESS_COMPONENTS);
const EVENTLESS = new Set(EVENTLESS_COMPONENTS);

const TEMPLATES_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../templates/angular'
);

/**
 * The form-control catalogue: Templates that implement ControlValueAccessor,
 * keyed by registry key, with the host property the form value maps to.
 * Pinned as committed data, not read from the generator's CVA sets: a derived
 * list would follow a generator that dropped a form control. The harness
 * checks both directions, since a pinned Template must provide
 * NG_VALUE_ACCESSOR and an unpinned one must not.
 */
const ANGULAR_FORM_CONTROLS: Readonly<Record<string, FormValueProperty>> = {
  checkbox: 'checked',
  'color-picker': 'value',
  combobox: 'value',
  'file-input': 'value',
  input: 'value',
  'number-input': 'value',
  'otp-input': 'value',
  'radio-group': 'value',
  rating: 'value',
  'rich-text-editor': 'value',
  select: 'value',
  slider: 'value',
  switch: 'checked',
  'tag-input': 'value',
  textarea: 'value',
};

/**
 * The Templates that also match their `wa-*` tag (ADR 0019). Pinned here, not
 * read from the generator's list, so a component dropped from that list fails.
 */
const PINNED_DIRECT_CHILDREN = new Set([
  'accordion-item',
  'breadcrumb-item',
  'carousel-item',
  'dropdown-item',
  'step',
  'tab',
  'tab-panel',
  'toast-item',
  'tree-item',
  'video',
]);

/** The Templates that match only their `wa-*` tag: they never had a `k-*` one. */
const PINNED_WA_TAG_ONLY = new Set(['timeline-item']);

describeRegistryCoverage();

describe('omitted-input pin (fail closed)', () => {
  it('pins only registry components', () => {
    const unknown = Object.keys(ANGULAR_OMITTED_INPUTS).filter(
      (slug) => !(slug in LOCAL_REGISTRY)
    );
    expect(unknown).toEqual([]);
  });

  // A registry prop gets an @Input() from the generator, so pinning one as
  // omitted can only hide a generator that dropped it.
  it('pins no registry prop as omitted', () => {
    const props = Object.entries(ANGULAR_OMITTED_INPUTS).flatMap(
      ([slug, attributes]) => {
        const names = new Set(
          LOCAL_REGISTRY[slug]?.props.map((prop) => prop.name) ?? []
        );
        return attributes
          .filter((attribute) => names.has(attribute))
          .map((attribute) => `${slug}.${attribute}`);
      }
    );
    expect(props).toEqual([]);
  });
});

describe('form-control catalogue (fail closed)', () => {
  it('pins only registry components', () => {
    const unknown = Object.keys(ANGULAR_FORM_CONTROLS).filter(
      (slug) => !(slug in LOCAL_REGISTRY)
    );
    expect(unknown).toEqual([]);
  });

  it('maps the form value to checked exactly where the CEM declares checked', () => {
    const mismatched = Object.entries(ANGULAR_FORM_CONTROLS).filter(
      ([slug, property]) =>
        (property === 'checked') !==
        (COMPONENT_METADATA[slug]?.attributes.some(
          (attribute) => attribute.name === 'checked'
        ) ?? false)
    );
    expect(mismatched).toEqual([]);
  });
});

type Run = Pick<AngularTemplateProbe, 'directChild'> & {
  tag: 'k' | 'wa';
};

/** Which tags a Template is proven on. */
function runsFor(slug: string): Run[] {
  if (PINNED_WA_TAG_ONLY.has(slug)) {
    return [{ tag: 'wa', directChild: 'wa-tag-only' }];
  }
  if (PINNED_DIRECT_CHILDREN.has(slug)) {
    return [
      { tag: 'k', directChild: 'both-tags' },
      { tag: 'wa', directChild: 'both-tags' },
    ];
  }
  return [{ tag: 'k' }];
}

const RUNS = Object.entries(LOCAL_REGISTRY).flatMap(([slug, definition]) =>
  runsFor(slug).map((run) => ({ slug, definition, ...run }))
);

describe('every Angular Template against CEM metadata', () => {
  for (const { slug, definition, tag, directChild } of RUNS) {
    it(`${definition.name} (${tag}-${slug}) matches its CEM contract`, async () => {
      expect(
        COMPONENT_METADATA[slug],
        `no COMPONENT_METADATA entry for registry component "${slug}"`
      ).toBeDefined();
      const metadata = {
        ...COMPONENT_METADATA[slug],
        methods: componentMethods(COMPONENT_METADATA[slug], definition),
      };

      const file = `${toKebabCase(definition.name)}.component`;
      const mod = (await import(
        /* @vite-ignore */ `../../templates/angular/${definition.name}/${file}.js`
      )) as Record<string, Type<unknown> | undefined>;
      const Template = mod[`${definition.name}Component`];
      expect(
        Template,
        `templates/angular/${definition.name}/${file}.ts does not export ${definition.name}Component`
      ).toBeDefined();
      if (!Template) return;

      const properties = javascriptOnlyPropNames(definition);
      const { violations, proved, omitted } = await proveAngularTemplate({
        Template,
        metadata,
        properties,
        onceReady: ONCE_READY[slug],
        directChild,
        tag,
        omittedInputs: ANGULAR_OMITTED_INPUTS[slug] ?? [],
        inheritedOmissions: ANGULAR_INHERITED_OMISSIONS,
        formControl: ANGULAR_FORM_CONTROLS[slug],
        readResource: (url) =>
          readFile(path.resolve(TEMPLATES_DIR, definition.name, url), 'utf8'),
      });

      expect(violations).toEqual([]);

      // A clean run must also be a run that checked something: every CEM
      // member was observed on the host, except the pinned omissions, and
      // only the pinned eventless / methodless components may prove zero
      // events / methods (ADR 0003). No attribute floor here: CarouselItem
      // and Spinner declare only the inherited attributes, so Angular probes
      // none; the coverage block holds the non-empty attribute floor.
      expect(proved.attributes).toBe(
        writtenAsAttributes(metadata.attributes, properties).length -
          omitted.length
      );
      expect(proved.events).toBe(metadata.events.length);
      if (!EVENTLESS.has(slug)) {
        expect(proved.events).toBeGreaterThan(0);
      }
      expect(proved.methods).toBe(metadata.methods.length);
      if (!METHODLESS.has(slug)) {
        expect(proved.methods).toBeGreaterThan(0);
      }
      expect(proved.properties).toBe(properties.length);
      expect(proved.formControl).toBe(
        slug in ANGULAR_FORM_CONTROLS ? FORM_CONTROL_FACETS.length : 0
      );
    });
  }
});
