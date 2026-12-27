/**
 * Function harness loop over every React Template (issue #75).
 *
 * Extends the #74 tracer (proven against Dialog only) to every component in
 * `LOCAL_REGISTRY`. Each Template is proven against its own
 * `COMPONENT_METADATA` entry: host tag, CEM attributes, CEM listeners with
 * cleanup, className forwarding, and now public CEM methods on the exposed
 * ref. A registry component with no (or incomplete) metadata fails the
 * coverage assertions below rather than being silently skipped by the loop.
 *
 * Fail-closed means more than a present key: each run also asserts what it
 * proved (`proved`), so emptying a component's `attributes`, `events` or
 * `methods` array cannot be mistaken for a component that never had any
 * (ADR 0003).
 */
// @vitest-environment jsdom

import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LOCAL_REGISTRY } from '../../src/utils/registry.js';
import { COMPONENT_METADATA } from '../../src/utils/component-metadata.js';
import { componentMethods } from '../../src/utils/registry/deprecated-methods.js';
import {
  probeAttributes,
  proveReactTemplate,
} from './react-function-harness.js';
import { METHODLESS_COMPONENTS } from './_helpers/methodless-components.js';
import { EVENTLESS_COMPONENTS } from './_helpers/eventless-components.js';
import { describeRegistryCoverage } from './_helpers/registry-coverage.js';
import {
  javascriptOnlyPropNames,
  ONCE_READY,
  writtenAsAttributes,
} from './_helpers/javascript-only-props.js';

afterEach(() => {
  cleanup();
});

const METHODLESS = new Set(METHODLESS_COMPONENTS);
const EVENTLESS = new Set(EVENTLESS_COMPONENTS);

describeRegistryCoverage();

describe('every React Template against CEM metadata', () => {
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

      const modulePath = `../../templates/react/${definition.name}/${definition.name}.js`;
      const mod = (await import(/* @vite-ignore */ modulePath)) as Record<
        string,
        unknown
      >;
      const Component = mod[definition.name] as React.ForwardRefExoticComponent<
        React.RefAttributes<Record<string, unknown>>
      >;
      expect(
        Component,
        `templates/react/${definition.name}/${definition.name}.tsx does not export "${definition.name}"`
      ).toBeDefined();

      const properties = javascriptOnlyPropNames(definition);
      const attributes = probeAttributes(
        writtenAsAttributes(metadata.attributes, properties)
      );

      const { violations, proved } = await proveReactTemplate({
        metadata,
        attributes,
        properties,
        onceReady: ONCE_READY[slug],
        className: 'probe-class',
        mount: (input) => {
          const refHandle: { current: Record<string, unknown> | null } = {
            current: null,
          };
          const element = ({
            attributes: props,
            className,
            handlers,
            properties: values,
          }: typeof input) =>
            React.createElement(Component, {
              ...props,
              ...values,
              className,
              ...handlers,
              ref: refHandle,
            } as React.ComponentProps<typeof Component>);
          const view = render(element(input));
          return {
            container: view.container,
            unmount: view.unmount,
            refHandle,
            update: (next) => {
              view.rerender(element(next));
            },
          };
        },
      });

      expect(violations).toEqual([]);

      // A clean run must also be a run that checked something: every CEM
      // member was observed on the host, every registry component has
      // attributes, and only the pinned eventless / methodless ones may prove
      // zero events / methods (ADR 0003).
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
