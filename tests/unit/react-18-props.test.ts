/**
 * The React Templates on a real React 18, which writes every prop of a custom
 * element as an attribute (issue #332):
 *
 * - `false` became `disabled="false"`, and a boolean attribute that is there
 *   counts as on, so `<Button disabled={false}>` was disabled for good;
 * - `value` and `checked` are only defaults as attributes, so once the user
 *   had changed a control, a new value from the parent showed nothing.
 *
 * It also attaches no listener for a handler it does not know, so a `.jsx`
 * Template that forgets one never calls it (issue #333).
 */
// @vitest-environment jsdom

import { createRequire } from 'node:module';
import { afterEach, expect, it, vi } from 'vitest';
import { COMPONENT_METADATA } from '../../src/utils/component-metadata.js';
import { toReactEventName } from '../../src/utils/naming.js';
import { LOCAL_REGISTRY } from '../../src/utils/registry.js';

vi.mock('react', () => vi.importActual('react-18'));
vi.mock('react/jsx-dev-runtime', () =>
  vi.importActual('react-18/jsx-dev-runtime')
);

// react-dom 18 has to load the same React 18, but its peer dependency
// resolves to the root's React 19.
const require = createRequire(import.meta.url);
const React = require('react-18') as typeof import('react');
const fromReactDom = createRequire(require.resolve('react-dom-18'));
require.cache[fromReactDom.resolve('react')] =
  require.cache[require.resolve('react-18')];
const { flushSync } = require('react-dom-18') as typeof import('react-dom');
const { createRoot } =
  require('react-dom-18/client') as typeof import('react-dom/client');

type Props = Record<string, unknown>;

async function mount(name: string, extension: string, tagName: string) {
  const mod = (await import(
    /* @vite-ignore */ `../../templates/react/${name}/${name}.${extension}`
  )) as Record<string, React.ComponentType<Props>>;
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  return (props: Props) => {
    flushSync(() => root.render(React.createElement(mod[name], props)));
    // Not in the container: some `.jsx` overlays render into document.body.
    return document.querySelector(tagName) as HTMLElement & Props;
  };
}

afterEach(() => {
  document.body.innerHTML = '';
});

it('runs on React 18', () => {
  expect(React.version).toMatch(/^18\./);
});

const VARIANTS = Object.values(LOCAL_REGISTRY).flatMap(({ name, tagName }) =>
  ['tsx', 'jsx'].map((extension) => ({ name, tagName, extension }))
);

it.each(VARIANTS)(
  '$name .$extension leaves out false',
  async ({ name, tagName, extension }) => {
    const render = await mount(name, extension, tagName);
    const off = {
      hidden: false,
      disabled: false,
      'aria-busy': false,
      draggable: false,
    };

    const host = render(off);
    expect(host.hasAttribute('hidden')).toBe(false);
    expect(host.hasAttribute('disabled')).toBe(false);
    // Here "false" is a value, not a switch.
    expect(host.getAttribute('aria-busy')).toBe('false');
    expect(host.getAttribute('draggable')).toBe('false');

    render({ ...off, disabled: true });
    expect(host.hasAttribute('disabled')).toBe(true);
    render(off);
    expect(host.hasAttribute('disabled')).toBe(false);
  }
);

it.each(
  Object.values(LOCAL_REGISTRY).flatMap(({ name, tagName }) => {
    const component = Object.values(COMPONENT_METADATA).find(
      (metadata) => metadata.tagName === tagName
    )!;
    const events = component.events.map((event) => event.name);
    return events.length > 0 ? [{ name, tagName, events }] : [];
  })
)(
  '$name .jsx calls the handler of every event once',
  async ({ name, tagName, events }) => {
    const render = await mount(name, 'jsx', tagName);
    const called: string[] = [];
    const host = render(
      Object.fromEntries(
        events.map((event) => [
          toReactEventName(event),
          () => called.push(event),
        ])
      )
    );
    for (const event of events) {
      host.dispatchEvent(new Event(event, { bubbles: true }));
      // What a browser fires next, and what React itself listens for.
      const after = { focus: 'focusin', blur: 'focusout' }[event];
      if (after) host.dispatchEvent(new Event(after, { bubbles: true }));
    }
    expect(called).toEqual(events);
  }
);

/** The controls whose attribute is only the default, with two values. */
const CONTROLS: Array<[string, 'value' | 'checked', unknown, unknown]> = [
  ['Checkbox', 'checked', false, true],
  ['ColorPicker', 'value', '#ff0000', '#00ff00'],
  ['DateInput', 'value', '', '2026-01-02'],
  ['Input', 'value', '', 'typed'],
  ['KnownDate', 'value', '', '2026-01-02'],
  ['NumberInput', 'value', 1, 2],
  ['OtpInput', 'value', '', '123'],
  ['RadioGroup', 'value', 'a', 'b'],
  ['RichTextEditor', 'value', '', 'typed'],
  ['Slider', 'value', 10, 20],
  ['Switch', 'checked', false, true],
  ['TagInput', 'value', '', 'typed'],
  ['Textarea', 'value', '', 'typed'],
  ['TimeInput', 'value', '', '10:30'],
];

it.each(
  CONTROLS.flatMap(([name, prop, start, changed]) =>
    ['tsx', 'jsx'].map((extension) => ({
      name,
      prop,
      start,
      changed,
      extension,
    }))
  )
)(
  '$name .$extension follows $prop after the user changed it',
  async ({ name, prop, start, changed, extension }) => {
    const { tagName } = Object.values(LOCAL_REGISTRY).find(
      (component) => component.name === name
    )!;
    const render = await mount(name, extension, tagName);
    const host = render({ [prop]: start });
    // Not registered yet: a value set now would hide the element's accessor.
    expect(Object.hasOwn(host, prop)).toBe(false);

    host[prop] = changed; // the user
    render({ [prop]: changed });
    render({ [prop]: start });
    expect(host[prop]).toBe(start);

    // As for a native input, null leaves the control alone.
    render({ [prop]: null });
    expect(host[prop]).toBe(start);
  }
);
