/**
 * Whether the real Web Awesome parents recognise their children when an
 * Angular consumer writes them with the `wa-*` tag (issue #320, ADR 0019).
 *
 * Everywhere else the Templates' Web Awesome imports are stubbed
 * (`vitest.wa-stub-alias.ts`). Here the real Free elements are loaded by file
 * path, which the stub alias does not match, and the committed Angular
 * Templates are compiled around them. Each case reads what the parent did to
 * its children, or the parent's own lookup, after Angular has rendered.
 * Under Node, Lit reports a server, so Tab Group skips picking its first tab.
 *
 * Video Playlist is Pro and not installed here, and a Toast Item's fault is
 * its width, which jsdom does not lay out: the registry harness proves both
 * structurally.
 */
// @vitest-environment jsdom

import '@angular/compiler';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  Component,
  createComponent,
  provideZonelessChangeDetection,
  signal,
  ViewChild,
  ɵresolveComponentResources as resolveComponentResources,
  type ApplicationRef,
  type Type,
} from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { toKebabCase } from '../../src/utils/naming.js';

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..'
);
const WA_COMPONENTS = path.join(
  ROOT,
  'node_modules/@awesome.me/webawesome/dist/components'
);

const NAMES = [
  'Accordion',
  'AccordionItem',
  'Breadcrumb',
  'BreadcrumbItem',
  'Carousel',
  'CarouselItem',
  'Dropdown',
  'DropdownItem',
  'Step',
  'Stepper',
  'Tab',
  'TabGroup',
  'TabPanel',
  'Timeline',
  'TimelineItem',
  'Tree',
  'TreeItem',
];

let app: ApplicationRef;
let templates: Type<unknown>[];
const cleanups: (() => void)[] = [];

beforeAll(async () => {
  // Observers jsdom does not have; none of the lookups depends on them.
  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  Object.assign(globalThis, {
    ResizeObserver: NoopObserver,
    IntersectionObserver: NoopObserver,
  });

  const dirs = new Map<string, string>();
  templates = [];
  for (const name of NAMES) {
    const slug = toKebabCase(name);
    await import(
      /* @vite-ignore */ pathToFileURL(
        path.join(WA_COMPONENTS, slug, `${slug}.js`)
      ).href
    );
    const mod = (await import(
      /* @vite-ignore */ `../../templates/angular/${name}/${slug}.component.js`
    )) as Record<string, Type<unknown>>;
    templates.push(mod[`${name}Component`]);
    dirs.set(`./${slug}.component.css`, name);
  }
  await resolveComponentResources((url) =>
    readFile(
      path.join(ROOT, 'templates/angular', dirs.get(url) ?? '', url),
      'utf8'
    )
  );
  app = await createApplication({
    providers: [provideZonelessChangeDetection()],
  });
});

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
});
afterAll(() => app.destroy());

let consumers = 0;

/** Render a consumer's template and wait until Web Awesome has settled. */
async function render(template: string) {
  const ids = signal(['a', 'b', 'c']);
  const Consumer = Component({
    selector: `kigumi-direct-children-${++consumers}`,
    imports: templates,
    template,
  })(
    class {
      ids = ids;
    }
  );
  const ref = createComponent(Consumer, { environmentInjector: app.injector });
  const root = ref.location.nativeElement as HTMLElement;
  document.body.append(root);
  cleanups.push(() => {
    ref.destroy();
    root.remove();
  });
  const settle = async () => {
    ref.changeDetectorRef.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 50));
  };
  await settle();
  return { root, ids, settle };
}

/** Call a parent's own lookup, which is private in its types. */
function lookup(root: HTMLElement, parent: string, method: string): Element[] {
  const element = root.querySelector(parent) as unknown as Record<
    string,
    () => Iterable<Element>
  >;
  return [...element[method]()];
}

const LOOKUPS = [
  {
    parent: 'accordion',
    method: 'getAllItems',
    child: '<wa-accordion-item [label]="id">Text</wa-accordion-item>',
  },
  {
    parent: 'carousel',
    method: 'getSlides',
    child: '<wa-carousel-item>{{ id }}</wa-carousel-item>',
  },
  {
    parent: 'dropdown',
    method: 'getItems',
    child: '<wa-dropdown-item [value]="id">{{ id }}</wa-dropdown-item>',
  },
  {
    parent: 'stepper',
    method: 'getAllSteps',
    child: '<wa-step [name]="id">{{ id }}</wa-step>',
  },
  {
    parent: 'tab-group',
    method: 'getAllTabs',
    child: '<wa-tab [panel]="id">{{ id }}</wa-tab>',
  },
  {
    parent: 'tab-group',
    method: 'getAllPanels',
    child: '<wa-tab-panel [name]="id">{{ id }}</wa-tab-panel>',
  },
  {
    parent: 'timeline',
    method: 'getAllItems',
    child: '<wa-timeline-item>{{ id }}</wa-timeline-item>',
  },
];

describe('Web Awesome parents recognise Angular children', () => {
  it.each(LOOKUPS)(
    '$parent $method() finds a @for list, also after it is reversed',
    async ({ parent, method, child }) => {
      const { root, ids, settle } = await render(
        `<k-${parent}>@for (id of ids(); track id) { ${child} }</k-${parent}>`
      );
      const before = lookup(root, `wa-${parent}`, method);
      expect(before).toHaveLength(3);

      ids.set(['c', 'b', 'a']);
      await settle();
      expect(lookup(root, `wa-${parent}`, method)).toEqual(before.reverse());
    }
  );

  it('Tab Group shows the panel of a clicked tab', async () => {
    const { root, settle } = await render(`
      <k-tab-group>
        <wa-tab panel="a">A</wa-tab>
        <wa-tab panel="b" id="second">B</wa-tab>
        <wa-tab-panel name="a">A</wa-tab-panel>
        <wa-tab-panel name="b">B</wa-tab-panel>
      </k-tab-group>`);
    root.querySelector<HTMLElement>('#second')?.click();
    await settle();
    const active = root.querySelectorAll('wa-tab-panel[active]');
    expect([...active].map((el) => el.getAttribute('name'))).toEqual(['b']);
  });

  it('Breadcrumb marks the last item as the current page', async () => {
    const { root } = await render(`
      <k-breadcrumb>
        <wa-breadcrumb-item href="/">Home</wa-breadcrumb-item>
        <wa-breadcrumb-item>Here</wa-breadcrumb-item>
      </k-breadcrumb>`);
    const items = [...root.querySelectorAll('wa-breadcrumb-item')];
    expect(items.map((item) => item.getAttribute('aria-current'))).toEqual([
      null,
      'page',
    ]);
  });

  it('a Tree Item finds the items nested in it', async () => {
    const { root } = await render(`
      <k-tree>
        <wa-tree-item>
          Parent
          <wa-tree-item>One</wa-tree-item>
          <wa-tree-item>Two</wa-tree-item>
        </wa-tree-item>
      </k-tree>`);
    expect(lookup(root, 'wa-tree-item', 'getChildrenItems')).toHaveLength(2);
  });
});

describe('the deprecated k-* tag', () => {
  // The element used to exist from creation on, so a parent could reach it
  // before the first change detection.
  it('gives a parent the inner element in ngOnInit', () => {
    let early: Element | undefined;
    class ParentClass {
      tab?: { elementRef: { nativeElement: Element } };
      ngOnInit() {
        early = this.tab?.elementRef.nativeElement;
      }
    }
    const [Tab] = templates.filter((t) => t.name.includes('TabComponent'));
    ViewChild(Tab, { static: true })(ParentClass.prototype, 'tab');
    const Parent = Component({
      selector: 'kigumi-early-parent',
      imports: [Tab],
      template: '<k-tab [panel]="\'a\'">A</k-tab>',
    })(ParentClass);
    const ref = createComponent(Parent, { environmentInjector: app.injector });
    cleanups.push(() => ref.destroy());
    ref.changeDetectorRef.detectChanges();

    const inner = ref.location.nativeElement.querySelector('k-tab > wa-tab');
    expect(early?.localName).toBe('wa-tab');
    expect(early).toBe(inner);
    expect(inner.getAttribute('panel')).toBe('a');
    expect(inner.textContent).toBe('A');
  });

  it('keeps the attributes the consumer wrote on it', async () => {
    const { root } = await render('<k-tab panel="a">A</k-tab>');
    expect(root.querySelector('k-tab')?.getAttribute('panel')).toBe('a');
    expect(root.querySelector('k-tab > wa-tab')?.getAttribute('panel')).toBe(
      'a'
    );
  });
});
