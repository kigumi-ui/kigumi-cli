/**
 * Function harness loop over every Vue TypeScript Template (issue #76).
 *
 * The same CEM contract the React loop proves (issue #75), against the
 * committed `.vue` Templates: host tag, CEM attributes, CEM listeners with
 * cleanup, dispatch reaching the consumer's `@wa-*` listener, public CEM
 * methods on `defineExpose`, and class forwarding. JavaScript `.js.vue`
 * variants stay out of this loop (#71). Their gate is Check C in
 * `check-generated-fresh.ts` (`pnpm validate:generated-fresh`): every event a
 * `.js.vue` emits or listens for, and every prop it declares, must exist in
 * its `.vue` (#122). `vue-templates.test.ts` also pins their host-forwarding
 * source.
 *
 * The SFCs compile through `vitest.vue-plugin.ts` with the same
 * `isCustomElement` rule `kigumi init` writes for consumers, and Web Awesome
 * deep-imports resolve to a stub (`vitest.wa-stub-alias.ts`), so no Pro token
 * is needed. The shared coverage block (`_helpers/registry-coverage.ts`)
 * rejects missing or emptied metadata and stale eventless / methodless pins,
 * and each run must also report what it proved, so an emptied CEM field
 * cannot read as a pass (ADR 0003).
 *
 * One Vue-specific input mapping: a `v-model` Template carries its CEM
 * `value` / `checked` attribute as `modelValue`, and binds that model over
 * any raw attribute of the same name. The probe therefore feeds that one
 * attribute through `modelValue`, per `VUE_MODEL_ATTRIBUTE`
 * (`_helpers/vue-model-attributes.ts`).
 */
// @vitest-environment jsdom

import type { Component } from 'vue';
import { describe, expect, it } from 'vitest';
import { LOCAL_REGISTRY } from '../../src/utils/registry.js';
import { COMPONENT_METADATA } from '../../src/utils/component-metadata.js';
import { componentMethods } from '../../src/utils/registry/deprecated-methods.js';
import {
  mountVueTemplate,
  probeAttributes,
  proveVueTemplate,
} from './vue-function-harness.js';
import { METHODLESS_COMPONENTS } from './_helpers/methodless-components.js';
import { EVENTLESS_COMPONENTS } from './_helpers/eventless-components.js';
import { describeRegistryCoverage } from './_helpers/registry-coverage.js';
import { VUE_MODEL_ATTRIBUTE } from './_helpers/vue-model-attributes.js';
import {
  javascriptOnlyPropNames,
  ONCE_READY,
  writtenAsAttributes,
} from './_helpers/javascript-only-props.js';

const METHODLESS = new Set(METHODLESS_COMPONENTS);
const EVENTLESS = new Set(EVENTLESS_COMPONENTS);

type CompiledTemplate = Component & {
  emits?: readonly string[];
  props?: Record<string, unknown>;
};

async function importTemplate(
  name: string
): Promise<CompiledTemplate | undefined> {
  const modulePath = `../../templates/vue/${name}/${name}.vue`;
  const mod = (await import(/* @vite-ignore */ modulePath)) as {
    default?: CompiledTemplate;
  };
  return mod.default;
}

/** Route the model-carried attribute through `modelValue`. */
function toVueProps(
  slug: string,
  attributes: Record<string, string | boolean>
): Record<string, unknown> {
  const modelAttribute = VUE_MODEL_ATTRIBUTE[slug];
  if (!modelAttribute || !(modelAttribute in attributes)) return attributes;
  const { [modelAttribute]: modelValue, ...rest } = attributes;
  return { ...rest, modelValue };
}

describeRegistryCoverage();

describe('v-model pin (fail closed)', () => {
  it('pins every Vue Template that declares modelValue, and only those', async () => {
    const declaring: string[] = [];
    for (const [slug, definition] of Object.entries(LOCAL_REGISTRY)) {
      const Template = await importTemplate(definition.name);
      if (Template?.props && 'modelValue' in Template.props) {
        declaring.push(slug);
      }
    }
    expect(declaring.sort()).toEqual(Object.keys(VUE_MODEL_ATTRIBUTE).sort());
  });

  it('pins only attributes the CEM actually declares', () => {
    const unknown = Object.entries(VUE_MODEL_ATTRIBUTE).filter(
      ([slug, attribute]) =>
        !COMPONENT_METADATA[slug]?.attributes.some((a) => a.name === attribute)
    );
    expect(unknown).toEqual([]);
  });
});

describe('every Vue Template against CEM metadata', () => {
  for (const [slug, definition] of Object.entries(LOCAL_REGISTRY)) {
    it(`${definition.name} (${slug}) matches its CEM contract`, async () => {
      expect(
        COMPONENT_METADATA[slug],
        `no COMPONENT_METADATA entry for registry component "${slug}"`
      ).toBeDefined();
      const metadata = {
        ...COMPONENT_METADATA[slug],
        methods: componentMethods(COMPONENT_METADATA[slug], definition),
      };

      const Template = await importTemplate(definition.name);
      expect(
        Template,
        `templates/vue/${definition.name}/${definition.name}.vue has no default export`
      ).toBeDefined();
      if (!Template) return;

      const properties = javascriptOnlyPropNames(definition);
      const attributes = probeAttributes(
        writtenAsAttributes(metadata.attributes, properties)
      );
      const { violations, proved } = await proveVueTemplate({
        metadata,
        attributes,
        properties,
        onceReady: ONCE_READY[slug],
        className: 'probe-class',
        emits: Template.emits,
        mount: mountVueTemplate(Template, (attributes) =>
          toVueProps(slug, attributes)
        ),
      });

      expect(violations).toEqual([]);

      expect(proved.attributes).toBe(attributes.length);
      expect(proved.attributes).toBeGreaterThan(0);
      expect(proved.events).toBe(metadata.events.length);
      if (!EVENTLESS.has(slug)) {
        expect(proved.events).toBeGreaterThan(0);
      }
      expect(proved.methods).toBe(metadata.methods.length);
      if (!METHODLESS.has(slug)) {
        expect(proved.methods).toBeGreaterThan(0);
      }
      expect(proved.properties).toBe(properties.length);
    });
  }
});

/**
 * `v-model:open` follows the Template's own element only. Web Awesome's
 * `wa-show` / `wa-hide` bubble, so a Dropdown closing inside a Dialog used to
 * set the Dialog's `open` to false and close it (#213). Pinned list, so a
 * Template that loses its open model fails here instead of dropping out.
 */
describe('v-model:open ignores a descendant show/hide', () => {
  const OPEN_MODEL_SLUGS = [
    'details',
    'dialog',
    'drawer',
    'dropdown',
    'lightbox',
    'popover',
    'tooltip',
  ];

  const CASES = [
    { event: 'wa-hide', open: true },
    { event: 'wa-show', open: false },
  ] as const;

  for (const slug of OPEN_MODEL_SLUGS) {
    for (const { event, open } of CASES) {
      it(`${slug} updates open only for its own ${event}`, async () => {
        const definition = LOCAL_REGISTRY[slug];
        const tagName = COMPONENT_METADATA[slug]?.tagName;
        expect(definition).toBeDefined();
        expect(tagName).toBeDefined();
        if (!definition || !tagName) return;
        const Template = await importTemplate(definition.name);
        expect(Template?.props).toHaveProperty('open');
        if (!Template) return;

        const updates: unknown[] = [];
        const { container, unmount } = mountVueTemplate(Template, () => ({
          open,
          'onUpdate:open': (value: unknown) => updates.push(value),
        }))({
          attributes: {},
          className: 'probe-class',
          handlers: {},
          properties: {},
        });
        try {
          const host = container.querySelector(tagName);
          expect(host, `host tag ${tagName} is missing`).not.toBeNull();
          if (!host) return;
          const descendant = host.appendChild(document.createElement('span'));

          descendant.dispatchEvent(new Event(event, { bubbles: true }));
          expect(updates, `a descendant's ${event} updated open`).toEqual([]);

          // The premise: the Template's own event does update the model.
          host.dispatchEvent(new Event(event));
          expect(updates).toEqual([!open]);
        } finally {
          unmount();
        }
      });
    }
  }
});

/**
 * With `inheritAttrs: false`, `hostAttributes()` is the only path a
 * consumer's non-prop attribute takes to the host, so its `false` rule is
 * proven here rather than by reading the generator's source. `false` must
 * drop an undeclared attribute (WA reads presence as true) but survive on
 * `aria-*` / `data-*`, where the string `"false"` is a real value.
 */
describe('every Vue Template forwards consumer attributes', () => {
  const CONSUMER_ATTRIBUTES = {
    'aria-expanded': false,
    'data-probe': false,
    'probe-flag': false,
  };

  for (const [slug, definition] of Object.entries(LOCAL_REGISTRY)) {
    it(`${definition.name} (${slug}) keeps aria-/data- false and drops other false`, async () => {
      const Template = await importTemplate(definition.name);
      const tagName = COMPONENT_METADATA[slug]?.tagName;
      expect(Template).toBeDefined();
      expect(tagName).toBeDefined();
      if (!Template || !tagName) return;

      const { container, unmount } = mountVueTemplate(Template)({
        attributes: CONSUMER_ATTRIBUTES,
        className: 'probe-class',
        handlers: {},
        properties: {},
      });
      try {
        const host = container.querySelector(tagName);
        expect(host, `host tag ${tagName} is missing`).not.toBeNull();
        expect(host?.getAttribute('aria-expanded')).toBe('false');
        expect(host?.getAttribute('data-probe')).toBe('false');
        expect(host?.hasAttribute('probe-flag')).toBe(false);
      } finally {
        unmount();
      }
    });
  }
});
