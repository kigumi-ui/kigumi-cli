/**
 * Framework-neutral jsdom function harness for one committed Template
 * (issue #74 for React, generalised for Vue in issue #76 and Angular in
 * issue #77).
 *
 * Renders through the caller-supplied mount, then compares the host element
 * to committed component metadata. The returned violations are the observable
 * result; `proved` reports what the run actually exercised, so a caller can
 * reject a proof that had nothing to check. Web Awesome is not imported here;
 * the caller stubs that package.
 *
 * What differs per framework is the `TemplateAdapter`: how a CEM event name
 * becomes the callback the consumer passes, and what the exposed handle is
 * called in violation messages. Everything else is the same contract, so a
 * generator bug in one adapter cannot hide behind a looser check in another.
 */

import type { ComponentMetadata } from '../../src/utils/metadata-types.js';
import { toCamelCase, toKebabCase } from '../../src/utils/naming.js';
import { ENUMERATED_BOOLEAN_ATTRIBUTES } from './_helpers/enumerated-boolean-attributes.js';

export interface MountedTemplate<
  ClassName extends string | null = string | null,
> {
  container: HTMLElement;
  unmount: () => void;
  /**
   * The Template's exposed handle: React's `useImperativeHandle` ref, Vue's
   * `defineExpose` proxy, the Angular component instance. Absent when the
   * probe isn't proving public CEM methods.
   */
  refHandle?: { readonly current: Record<string, unknown> | null };
  /**
   * Give the mounted Template new input, as a consumer's changed
   * props would. Needed only when the probe proves JavaScript-only
   * properties; may resolve once the framework has flushed.
   */
  update?: (input: MountInput<ClassName>) => void | Promise<void>;
}

/** What a probe hands the Template: the consumer's props, as one record each. */
export interface MountInput<ClassName extends string | null = string | null> {
  attributes: Record<string, string | boolean>;
  className: ClassName;
  handlers: Record<string, (event: Event) => void>;
  /** JavaScript-only props, by their registry (property) name. */
  properties: Record<string, unknown>;
}

/**
 * The event that reaches the host once whenever focus enters or leaves the
 * component. Color Picker's own `blur` can stay away, and Slider's comes twice
 * (#337).
 */
function browserEvent(name: string): string {
  return { focus: 'focusin', blur: 'focusout' }[name] ?? name;
}

/**
 * Controls that move focus onto their own options, which are children of the
 * element (#341). For these a move between control and option is not a `focus`
 * or `blur`, and leaving from an option is.
 */
const FOCUSES_OPTIONS: ReadonlySet<string> = new Set([
  'wa-select',
  'wa-combobox',
]);

/** The per-framework half of the contract. */
export interface TemplateAdapter {
  /**
   * The callback key a consumer passes for a CEM event, derived via the
   * naming helpers (never from metadata, so metadata cannot bless itself).
   */
  callbackName: (eventName: string) => string;
  /** How violation messages name the exposed handle, e.g. `ref`. */
  handleName: string;
  /**
   * CEM events whose callback the framework itself attaches to the host as a
   * DOM listener, so no Template code can filter a descendant's bubbling
   * event: Angular's `(focus)` on a `wa-*` tag. Only for events that do not
   * bubble in a browser.
   */
  domEvents?: ReadonlySet<string>;
}

/**
 * The host property a form value maps to: the CEM `checked` attribute for a
 * checkbox or switch, `value` for every other form control.
 */
export type FormValueProperty = 'value' | 'checked';

/**
 * `ClassName` is `string` for an adapter that forwards the consumer's class
 * (React, Vue) and `null` for one with no class seam to prove yet (Angular).
 */
export interface TemplateProbe<
  ClassName extends string | null = string | null,
> {
  adapter: TemplateAdapter;
  metadata: Pick<ComponentMetadata, 'tagName' | 'events' | 'methods'> &
    Partial<Pick<ComponentMetadata, 'attributes' | 'fields'>>;
  attributes: readonly { name: string; value: string | boolean }[];
  /**
   * The registry's JavaScript-only props for this Template (Slider's
   * `valueFormatter`), each of which must name a field in `metadata`, and
   * the ones that also take a list, which name an attribute there.
   * Absent or empty when the Template has none.
   */
  properties?: readonly string[];
  /**
   * The `properties` a wrapper may set only once the element is ready: the
   * element loses or misreads an earlier value, so none may be there before.
   */
  onceReady?: readonly string[];
  /**
   * The consumer's class, which must land on the host class. React
   * (`className`) and Vue (`class`) forward it. `null` means the adapter has
   * no class seam to prove, and the check does not run: an Angular
   * consumer's `class` stays on the Template's own `k-*` element (#125).
   */
  className: ClassName;
  mount: (input: MountInput<ClassName>) => MountedTemplate<ClassName>;
}

/**
 * Turn committed CEM attributes into probe values: boolean attributes are
 * probed as true (the harness also remounts them as false; an enumerated one,
 * per `_helpers/enumerated-boolean-attributes.ts`, must then carry its
 * keyword for each value rather than appear and disappear), everything else
 * (string-typed or untyped, e.g. did-ssr) gets a sentinel string so a
 * hardcoded value in the Template cannot pass.
 */
export function probeAttributes(
  attributes: ComponentMetadata['attributes']
): TemplateProbe['attributes'] {
  return attributes.map((attribute) => ({
    name: attribute.name,
    value: attribute.type === 'boolean' ? true : `probe-${attribute.name}`,
  }));
}

/**
 * What the run actually proved, so a caller can tell a clean proof from a
 * proof that had nothing to check (ADR 0003: "did it pass" and "did it run"
 * are separate fields). A member counts only once its check has observed the
 * expected host behaviour, so a check that is skipped or never reached leaves
 * the count short of the metadata even when it pushes no violation.
 */
export interface ProofCoverage {
  attributes: number;
  events: number;
  methods: number;
  /** JavaScript-only props that passed every step of `proveProperties`. */
  properties: number;
}

export interface TemplateProof {
  violations: readonly string[];
  proved: ProofCoverage;
}

export async function proveTemplate<ClassName extends string | null>(
  probe: TemplateProbe<ClassName>
): Promise<TemplateProof> {
  const listeners = recordHostListeners(probe.metadata.tagName);
  try {
    return await proveWithListeners(probe, listeners);
  } finally {
    listeners.restore();
  }
}

async function proveWithListeners<ClassName extends string | null>(
  probe: TemplateProbe<ClassName>,
  listeners: HostListenerLog
): Promise<TemplateProof> {
  const handlers: Record<string, (event: Event) => void> = {};
  const calls = new Map<string, number>();
  const received = new Map<string, unknown>();
  for (const event of probe.metadata.events) {
    calls.set(event.name, 0);
    handlers[probe.adapter.callbackName(event.name)] = (argument: unknown) => {
      calls.set(event.name, (calls.get(event.name) ?? 0) + 1);
      received.set(event.name, argument);
    };
  }

  const { host, unmount, refHandle } = mountHost(
    probe,
    probe.attributes,
    handlers
  );
  const proved: ProofCoverage = {
    attributes: 0,
    events: 0,
    methods: 0,
    properties: 0,
  };

  if (!host) {
    unmount();
    return { violations: [missingHost(probe)], proved };
  }

  const violations: string[] = [];

  violations.push(...proveMethods(probe, host, refHandle, proved));

  for (const attribute of probe.attributes) {
    if (attributeReflected(host, attribute.name, attribute.value)) {
      proved.attributes += 1;
    } else {
      violations.push(`attribute ${attribute.name} was not forwarded`);
    }
  }

  if (probe.className !== null) {
    const classAttr = host.getAttribute('class') ?? '';
    const classes = classAttr.split(/\s+/).filter((token) => token.length > 0);
    if (!classes.includes(probe.className)) {
      violations.push(
        `className ${probe.className} was not forwarded to the host class`
      );
    }
  }

  // Web Awesome's events bubble, so a Dropdown inside a Dialog reaches the
  // Dialog's listener with its own `wa-hide` (#213). A Template forwards an
  // event only when its own host fired it.
  const descendant = document.createElement('span');
  host.appendChild(descendant);
  for (const event of probe.metadata.events) {
    if (probe.adapter.domEvents?.has(event.name)) continue;
    const type = browserEvent(event.name);
    if (type !== event.name && FOCUSES_OPTIONS.has(probe.metadata.tagName)) {
      const callback = probe.adapter.callbackName(event.name);
      const move = (from: Element, relatedTarget: Element | null): number => {
        calls.set(event.name, 0);
        from.dispatchEvent(
          new FocusEvent(type, { bubbles: true, relatedTarget })
        );
        const count = calls.get(event.name) ?? 0;
        calls.set(event.name, 0);
        return count;
      };
      if (move(host, descendant) + move(descendant, host) !== 0) {
        violations.push(
          `moving focus to or from an option invoked ${callback}`
        );
      }
      if (move(descendant, null) !== 1) {
        violations.push(
          `${type} on an option, from or to outside, did not invoke ${callback} once`
        );
      }
      continue;
    }
    descendant.dispatchEvent(
      new Event(browserEvent(event.name), { bubbles: true })
    );
    if ((calls.get(event.name) ?? 0) !== 0) {
      violations.push(
        `a descendant's bubbling ${event.name} invoked ${probe.adapter.callbackName(event.name)}`
      );
      calls.set(event.name, 0);
    }
  }
  descendant.remove();

  const firedOnce = new Set<string>();
  const delivered = new Set<string>();
  for (const event of probe.metadata.events) {
    // Web Awesome's event classes extend Event, not CustomEvent (ADR 0005),
    // so the probe dispatches the base shape every handler type accepts.
    const usesDomEvent = probe.adapter.domEvents?.has(event.name);
    const type = usesDomEvent ? event.name : browserEvent(event.name);
    if (type !== event.name) {
      // Slider also dispatches its own `focus` and `blur` (#337).
      host.dispatchEvent(new Event(event.name));
    }
    const dispatched = new Event(type);
    host.dispatchEvent(dispatched);
    if ((calls.get(event.name) ?? 0) === 1) {
      firedOnce.add(event.name);
      if (received.get(event.name) === dispatched) {
        delivered.add(event.name);
      } else {
        violations.push(
          `${probe.adapter.callbackName(event.name)} did not receive the dispatched ${event.name} event`
        );
      }
    } else {
      violations.push(
        `dispatching ${type} did not invoke ${probe.adapter.callbackName(event.name)}`
      );
    }
  }

  unmount();

  // Two independent signals for a leak. The listener log sees a listener
  // left on the host even when the framework swallows its callback (Vue's
  // emit is a no-op after unmount); the dispatch sees one the log cannot
  // attribute, e.g. registered through a wrapper object.
  const stillRegistered = listeners.live(host);
  for (const event of probe.metadata.events) {
    const types = [event.name, browserEvent(event.name)];
    let leaked = types.some((type) => stillRegistered.has(type));
    if (firedOnce.has(event.name)) {
      types.forEach((type) => host.dispatchEvent(new Event(type)));
      if ((calls.get(event.name) ?? 0) !== 1) leaked = true;
    }
    if (leaked) {
      violations.push(`listener for ${event.name} was not removed`);
    } else if (delivered.has(event.name)) {
      proved.events += 1;
    }
  }

  violations.push(...booleansThatStickWhenFalse(probe));

  await yieldOneMacrotask();
  const registered = customElements.get(probe.metadata.tagName);
  if (registered && registered !== PROBE_ELEMENTS.get(probe.metadata.tagName)) {
    violations.push(`Web Awesome registered ${probe.metadata.tagName}`);
  }

  // Last: it registers a probe element for the tag, which the check above
  // must not mistake for Web Awesome.
  violations.push(...(await proveProperties(probe, proved)));

  return { violations, proved };
}

interface HostListenerLog {
  /** Event types with a listener still registered on `host`. */
  live: (host: Element) => Set<string>;
  restore: () => void;
}

/**
 * Record `addEventListener` / `removeEventListener` on elements with the
 * CEM tag, for the duration of one proof. A registration is identified the
 * way the DOM identifies it: type, listener, and capture flag.
 */
function recordHostListeners(tagName: string): HostListenerLog {
  const proto = EventTarget.prototype;
  const add = proto.addEventListener;
  const remove = proto.removeEventListener;
  const registered = new Map<Element, Set<string>>();
  const keys = new WeakMap<object, number>();
  let nextKey = 0;

  function entry(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options: boolean | EventListenerOptions | undefined
  ): string {
    if (!keys.has(listener)) keys.set(listener, nextKey++);
    const capture =
      typeof options === 'boolean' ? options : Boolean(options?.capture);
    return `${type}\u0000${keys.get(listener)}\u0000${capture}`;
  }

  function isHost(target: EventTarget): target is Element {
    return target instanceof Element && target.localName === tagName;
  }

  proto.addEventListener = function (
    this: EventTarget,
    type,
    listener,
    options
  ) {
    if (listener && isHost(this)) {
      const entries = registered.get(this) ?? new Set<string>();
      entries.add(entry(type, listener, options));
      registered.set(this, entries);
    }
    add.call(this, type, listener, options);
  };
  proto.removeEventListener = function (
    this: EventTarget,
    type,
    listener,
    options
  ) {
    if (listener && isHost(this)) {
      registered.get(this)?.delete(entry(type, listener, options));
    }
    remove.call(this, type, listener, options);
  };

  return {
    live: (host) =>
      new Set(
        [...(registered.get(host) ?? [])].map((key) => key.split('\u0000')[0])
      ),
    restore: () => {
      proto.addEventListener = add;
      proto.removeEventListener = remove;
    },
  };
}

/** Mount the Template and find its host element, if it rendered one. */
function mountHost<ClassName extends string | null>(
  probe: TemplateProbe<ClassName>,
  attributes: TemplateProbe['attributes'],
  handlers: Record<string, (event: Event) => void>
): {
  host: Element | null;
  unmount: () => void;
  refHandle?: MountedTemplate['refHandle'];
} {
  const mounted = probe.mount({
    attributes: attributeRecord(attributes),
    className: probe.className,
    handlers,
    properties: {},
  });
  return {
    host: mounted.container.querySelector(probe.metadata.tagName),
    unmount: mounted.unmount,
    refHandle: mounted.refHandle,
  };
}

/**
 * Each public CEM method must be reachable by name on the exposed handle and
 * reach the real host element: stub the method on the host, call it via the
 * handle, and require the host stub to have been reached at least once.
 *
 * "At least once" rather than "exactly once" because delegating twice, or
 * through a wrapper that retries, still satisfies "the handle method reaches the
 * host". Zero is the only failure this can express.
 */
function proveMethods(
  probe: Pick<TemplateProbe, 'adapter' | 'metadata'>,
  host: Element,
  refHandle: MountedTemplate['refHandle'],
  proved: ProofCoverage
): string[] {
  const methods = probe.metadata.methods;
  if (methods.length === 0) return [];

  const violations: string[] = [];
  const handle = refHandle?.current;
  if (!handle) {
    return methods.map(
      (method) =>
        `${probe.adapter.handleName} does not expose a method named ${method.name}`
    );
  }

  for (const method of methods) {
    const member = handle[method.name];
    if (typeof member !== 'function') {
      violations.push(
        `${probe.adapter.handleName} does not expose a method named ${method.name}`
      );
      continue;
    }

    let calls = 0;
    const result = {};
    let returned: unknown;
    const record = host as unknown as Record<string, unknown>;
    const owned = Object.prototype.hasOwnProperty.call(record, method.name);
    const original = record[method.name];
    record[method.name] = () => {
      calls += 1;
      return result;
    };

    let thrown: { error: unknown } | null = null;
    try {
      returned = (member as (...args: unknown[]) => unknown).call(handle);
    } catch (error) {
      // Boxed, so a method that throws `undefined` still counts as a throw.
      thrown = { error };
    } finally {
      // The stub owns no inherited members, so restoring means deleting
      // whatever the stub added rather than writing `undefined` over it.
      if (owned) record[method.name] = original;
      else delete record[method.name];
    }

    if (thrown) {
      violations.push(
        `calling ${method.name} on the ${probe.adapter.handleName} threw: ${describeThrown(thrown.error)}`
      );
      continue;
    }

    if (calls === 0) {
      violations.push(
        `calling ${method.name} on the ${probe.adapter.handleName} did not invoke the host's ${method.name}`
      );
    } else if (method.returns && returned !== result) {
      violations.push(
        `calling ${method.name} on the ${probe.adapter.handleName} lost what the host returned (${method.returns})`
      );
    } else {
      proved.methods += 1;
    }
  }

  return violations;
}

function describeThrown(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function missingHost(probe: Pick<TemplateProbe, 'metadata'>): string {
  return `host tag ${probe.metadata.tagName} is missing`;
}

function attributeReflected(
  host: Element,
  name: string,
  value: string | boolean
): boolean {
  if (typeof value === 'boolean') {
    const keywords = ENUMERATED_BOOLEAN_ATTRIBUTES[name];
    if (keywords) {
      return (
        host.getAttribute(name) === (value ? keywords.true : keywords.false)
      );
    }
    return value ? host.hasAttribute(name) : !host.hasAttribute(name);
  }
  return host.getAttribute(name) === value;
}

function attributeRecord(
  attributes: TemplateProbe['attributes']
): Record<string, string | boolean> {
  const record: Record<string, string | boolean> = {};
  for (const attribute of attributes) {
    record[attribute.name] = attribute.value;
  }
  return record;
}

/**
 * A host that always emits a boolean attribute still passes a presence check.
 * Passing the prop as false must remove it, or, for an enumerated boolean,
 * write its false keyword: a dropped `spellcheck` falls back to the element's
 * default, which is on.
 */
function booleansThatStickWhenFalse<ClassName extends string | null>(
  probe: TemplateProbe<ClassName>
): string[] {
  const booleansOn = probe.attributes.filter(
    (attribute) => attribute.value === true
  );
  if (booleansOn.length === 0) return [];

  const booleansOff = probe.attributes.map((attribute) =>
    attribute.value === true ? { ...attribute, value: false } : attribute
  );
  const { host, unmount } = mountHost(probe, booleansOff, {});
  const violations: string[] = [];
  if (!host) {
    violations.push(missingHost(probe));
  } else {
    for (const attribute of booleansOn) {
      const keywords = ENUMERATED_BOOLEAN_ATTRIBUTES[attribute.name];
      if (keywords) {
        const actual = host.getAttribute(attribute.name);
        if (actual !== keywords.false) {
          violations.push(
            `attribute ${attribute.name} was ${JSON.stringify(actual)} when the prop was false, not "${keywords.false}"`
          );
        }
      } else if (host.hasAttribute(attribute.name)) {
        violations.push(
          `attribute ${attribute.name} stayed on the host when the prop was false`
        );
      }
    }
  }
  unmount();
  return violations;
}

/** One macrotask, so a dynamic import started on mount can finish. */
async function yieldOneMacrotask(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

/**
 * The element classes `proveProperties` registers, by tag, so the "Web
 * Awesome registered the tag" check can tell them apart from the real one.
 * A jsdom registry keeps a definition for the rest of the test file.
 */
const PROBE_ELEMENTS = new Map<string, CustomElementConstructor>();

/** What the probe element returns for a property nobody has set. */
const ELEMENT_DEFAULT = (): string => 'element default';

/**
 * Register a stand-in for the Web Awesome element: each property is a
 * prototype accessor with a default, and an own property set before
 * registration is taken over on upgrade, as Lit does.
 */
function probeElement(
  tagName: string,
  properties: readonly string[],
  onceReady: readonly string[]
): CustomElementConstructor {
  const existing = customElements.get(tagName);
  if (existing) return existing;
  const values = new WeakMap<object, Map<string, unknown>>();
  class ProbeElement extends HTMLElement {
    constructor() {
      super();
      for (const name of properties) {
        // The real element does not take these over.
        if (onceReady.includes(name)) continue;
        if (!Object.prototype.hasOwnProperty.call(this, name)) continue;
        const value = (this as unknown as Record<string, unknown>)[name];
        Reflect.deleteProperty(this, name);
        (this as unknown as Record<string, unknown>)[name] = value;
      }
    }
    /** Data Grid's way to restore a view, which its wrapper starts with. */
    setState(state: Record<string, unknown>) {
      for (const name of properties) {
        if (name in state) Object.assign(this, { [name]: state[name] });
      }
    }
  }
  for (const name of properties) {
    Object.defineProperty(ProbeElement.prototype, name, {
      configurable: true,
      get(this: object) {
        const own = values.get(this);
        return own?.has(name) ? own.get(name) : ELEMENT_DEFAULT;
      },
      set(this: object, value: unknown) {
        const own = values.get(this) ?? new Map<string, unknown>();
        own.set(name, value);
        values.set(this, own);
      },
    });
  }
  customElements.define(tagName, ProbeElement);
  PROBE_ELEMENTS.set(tagName, ProbeElement);
  return ProbeElement;
}

/**
 * Each prop set as a property must arrive on the host as one, follow a
 * change, and give the element its own default back when it goes, both before
 * and after the element registers, and an unset prop must leave the host
 * alone. Web Awesome is never loaded here, so the host starts unregistered,
 * as it does in an app until the dynamic import resolves.
 *
 * A tag registers once per test file, so the steps before that run for all
 * props in one mount; the steps on a registered element run one by one. A
 * `onceReady` prop must not be on the host before the element registers, and
 * must be there once it is ready.
 *
 * A prop counts as proved only when every step held.
 */
async function proveProperties<ClassName extends string | null>(
  probe: TemplateProbe<ClassName>,
  proved: ProofCoverage
): Promise<string[]> {
  const names = probe.properties ?? [];
  const onceReady = probe.onceReady ?? [];
  if (names.length === 0) return [];
  const failures: [name: string, message: string][] = [];
  const declared = new Set([
    ...(probe.metadata.fields ?? []).map((f) => f.name),
    ...(probe.metadata.attributes ?? []).map((a) => a.name),
  ]);
  const tagName = probe.metadata.tagName;

  const first = ['first'];
  const second = ['second'];
  const input = (value?: unknown, only = names): MountInput<ClassName> => ({
    attributes: {},
    className: probe.className,
    handlers: {},
    properties:
      value === undefined
        ? {}
        : Object.fromEntries(only.map((name) => [name, value])),
  });
  const read = (host: Element, name: string): unknown =>
    (host as unknown as Record<string, unknown>)[toCamelCase(name)];
  const owns = (host: Element, name: string): boolean =>
    Object.prototype.hasOwnProperty.call(host, toCamelCase(name));
  // Flushes a wrapper that waits for the element to be ready.
  const settle = async (): Promise<void> => {
    if (onceReady.length > 0) await yieldOneMacrotask();
  };
  const expectEach = (
    only: readonly string[],
    holds: (name: string) => boolean,
    message: (name: string) => string
  ): void => {
    for (const name of only) {
      if (!holds(name)) failures.push([name, message(name)]);
    }
  };

  expectEach(
    names,
    (name) => declared.has(name),
    (name) => `property ${name} is not declared by Web Awesome on ${tagName}`
  );

  const unset = async (): Promise<void> => {
    const mounted = probe.mount(input());
    await settle();
    const host = mounted.container.querySelector(tagName);
    expectEach(
      names,
      (name) =>
        host !== null &&
        (customElements.get(tagName)
          ? read(host, name) === ELEMENT_DEFAULT
          : !owns(host, name)),
      (name) => `an unset ${name} was written to the host`
    );
    mounted.unmount();
  };

  /** Mount with `only` set, and hand the steps a host they can update. */
  const withHost = async (
    only: readonly string[],
    steps: (
      host: Element,
      update: (value?: unknown) => Promise<void>
    ) => Promise<void>
  ): Promise<void> => {
    const mounted = probe.mount(input(first, [...only]));
    try {
      await settle();
      const host = mounted.container.querySelector(tagName);
      const { update } = mounted;
      if (!host || !update) {
        for (const name of only) {
          failures.push([
            name,
            host
              ? `the probe cannot update its input, so a change to ${name} is unproven`
              : missingHost(probe),
          ]);
        }
        return;
      }
      expectEach(
        only,
        (name) =>
          !host.hasAttribute(name) && !host.hasAttribute(toKebabCase(name)),
        (name) => `${name} was written as an attribute`
      );
      await steps(host, async (value) => {
        await update(input(value, [...only]));
        await settle();
      });
    } finally {
      mounted.unmount();
    }
  };

  // Unregistered first, as in an app before the dynamic import resolves;
  // a second proof of the same tag in one file finds it registered.
  if (!customElements.get(tagName)) {
    await unset();
    const reactive = names.filter((name) => !onceReady.includes(name));
    await withHost(names, async (host, update) => {
      const when = 'before the element registered';
      const onceReadyUntouched = (): void =>
        expectEach(
          onceReady,
          (name) => !owns(host, name),
          (name) =>
            `${name} was set on the host ${when}, where the element loses or misreads it`
        );
      onceReadyUntouched();
      expectEach(
        reactive,
        (name) => read(host, name) === first,
        (name) => `${name} was not set on the host ${when}`
      );
      await update(second);
      expectEach(
        reactive,
        (name) => read(host, name) === second,
        (name) => `a changed ${name} did not reach the host ${when}`
      );
      await update();
      expectEach(
        reactive,
        (name) => !owns(host, name),
        (name) =>
          `taking ${name} away did not give the element its own default back ${when}`
      );
      // The value the element registers under is not the one it mounted with,
      // so a wrapper that remembers its first value fails.
      await update(first);
      await update(second);
      onceReadyUntouched();
      probeElement(tagName, names.map(toCamelCase), onceReady);
      // A detached container is not upgraded by `define` itself.
      customElements.upgrade(host);
      await settle();
      expectEach(
        names,
        (name) => read(host, name) === second,
        (name) => `${name} was lost when the element registered`
      );
      await update(first);
      expectEach(
        names,
        (name) => read(host, name) === first,
        (name) =>
          `a changed ${name} did not reach the host after the element registered`
      );
    });
  }

  await unset();
  for (const name of names) {
    await withHost([name], async (host, update) => {
      const when = 'on a registered element';
      const expectValue = (value: unknown, message: string): void =>
        expectEach(
          [name],
          () => read(host, name) === value,
          () => message
        );
      expectValue(first, `${name} was not set on the host ${when}`);
      await update(second);
      expectValue(second, `a changed ${name} did not reach the host ${when}`);
      await update();
      expectValue(
        ELEMENT_DEFAULT,
        `taking ${name} away did not give the element its own default back ${when}`
      );
    });
  }

  const failed = new Set(failures.map(([name]) => name));
  proved.properties += names.filter((name) => !failed.has(name)).length;
  return failures.map(([, message]) => message);
}
