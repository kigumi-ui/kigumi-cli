/**
 * Counter takes its date as text or as a `Date` in every framework (issue
 * #322). A `Date` reaches the element as ISO text: a property would hand it a
 * new object on every render, and Counter starts a paused count over whenever
 * its date changes. An invalid `Date` must not break the render.
 */
// @vitest-environment jsdom

import '@angular/compiler';
import React from 'react';
import { render } from '@testing-library/react';
import { createApp, h, type Component as VueComponent } from 'vue';
import {
  createComponent,
  inputBinding,
  provideZonelessChangeDetection,
  ɵresolveComponentResources as resolveComponentResources,
  type Type,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

type Mount = (date: unknown) => Promise<Element>;

const react =
  (path: string): Mount =>
  async (date) => {
    const { Counter } = (await import(/* @vite-ignore */ path)) as {
      Counter: React.ComponentType<Record<string, unknown>>;
    };
    return render(React.createElement(Counter, { date })).container;
  };

const vue =
  (path: string): Mount =>
  async (date) => {
    const mod = (await import(/* @vite-ignore */ path)) as {
      default: VueComponent;
    };
    const container = document.createElement('div');
    createApp({ render: () => h(mod.default, { date }) }).mount(container);
    return container;
  };

const angular: Mount = async (date) => {
  const { CounterComponent } =
    (await import('../../templates/angular/Counter/counter.component.js')) as {
      CounterComponent: Type<unknown>;
    };
  // The stylesheet plays no part here.
  await resolveComponentResources(() => Promise.resolve(''));
  const app = await createApplication({
    providers: [provideZonelessChangeDetection()],
  });
  const ref = createComponent(CounterComponent, {
    environmentInjector: app.injector,
    bindings: [inputBinding('date', () => date)],
  });
  ref.changeDetectorRef.detectChanges();
  return ref.location.nativeElement as HTMLElement;
};

const VARIANTS: [string, Mount][] = [
  ['React .tsx', react('../../templates/react/Counter/Counter.tsx')],
  ['React .jsx', react('../../templates/react/Counter/Counter.jsx')],
  ['docs wrapper', react('../../docs/src/components/ui/Counter/Counter.tsx')],
  ['Vue .vue', vue('../../templates/vue/Counter/Counter.vue')],
  ['Vue .js.vue', vue('../../templates/vue/Counter/Counter.js.vue')],
  ['Angular', angular],
];

const ISO = '2030-01-01T00:00:00.250Z';

describe.each(VARIANTS)('Counter date, %s', (_label, mount) => {
  it.each([
    ['text', '2030-01-01', '2030-01-01'],
    ['a Date, to the millisecond', new Date(ISO), ISO],
    ['an invalid Date', new Date(NaN), 'Invalid Date'],
    ['nothing', undefined, null],
  ])('takes %s', async (_case, date, expected) => {
    const host = (await mount(date)).querySelector('wa-counter');
    expect(host?.getAttribute('date')).toBe(expected);
  });
});
