<script setup lang="ts">
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import type WaCounter from '@awesome.me/webawesome/dist/components/counter/counter.js';
import type { WaFinishEvent } from '@awesome.me/webawesome/dist/events/finish.js';
import './Counter.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/counter/counter.js'));
}

/**
 * Give a property only JavaScript can set back to the element's own default,
 * after the wrapper set it: before the element registers, the wrapper's value
 * is removed; after that, a new instance holds the default.
 */
function restoreProperty<E extends HTMLElement>(el: E, name: keyof E): void {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = (document.createElement(el.localName) as E)[name];
  }
}

/**
 * Write a date as text: a new `Date` for the same moment then leaves the
 * element alone. An invalid one stays readable rather than throwing.
 */
function dateAttribute(date: string | Date | undefined): string | undefined {
  if (!(date instanceof Date)) return date;
  return Number.isNaN(date.getTime()) ? String(date) : date.toISOString();
}

/**
 * Shows the time left until a date, or the time since one, in units from years to seconds
 */
export interface CounterProps {
  date?: string | Date;
  duration?: number;
  direction?: 'down' | 'up';
  label?: string;
  'largest-unit'?:
    'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds';
  'smallest-unit'?:
    'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds';
  format?: 'long' | 'short' | 'narrow';
  'without-labels'?: boolean;
  delimiter?: string;
  paused?: boolean;
  valueFormatter?: WaCounter['valueFormatter'];
}

const props = defineProps<CounterProps>();

defineOptions({ inheritAttrs: false });

// Set on the element as properties below, never written as attributes.
const JAVASCRIPT_ONLY = new Set(['valueFormatter']);

// Forward props and fallthrough attributes to the web component yourself,
// rather than through Vue's default fallthrough:
// - Web Awesome reads attribute presence as truthy, so `false` must never
//   reach <wa-*>. Vue materializes every absent optional Boolean prop as
//   `false`, and would render a fallthrough `false` as the string "false".
//   `aria-*` / `data-*` keep `false`, where "false" is a real value.
// - Vue camelizes declared prop keys (`with-caret` -> `withCaret`). Before
//   the element upgrades, that key lands as the attribute `withcaret`, which
//   Web Awesome never reads, so props go back to their kebab-case names.
// A plain function, not `computed`: `attrs` is tracked per property read,
// so a computed over an empty `attrs` would never see a later attribute.
const attrs = useAttrs();

function hostAttributes(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') continue;
    if (value === false && !/^(aria|data)-/.test(key)) continue;
    result[key] = value;
  }
  for (const [key, value] of Object.entries(props as Record<string, unknown>)) {
    if (JAVASCRIPT_ONLY.has(key)) continue;
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = value;
  }
  if (props.date !== undefined) result.date = dateAttribute(props.date);
  return result;
}

const emit = defineEmits<{
  'wa-finish': [event: WaFinishEvent];
}>();

const elementRef = ref<WaCounter | null>(null);

onMounted(() => {
  ensureLoaded();
});

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;
  if (props.valueFormatter !== undefined)
    el.valueFormatter = props.valueFormatter;
});

watch(
  () => props.valueFormatter,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'valueFormatter');
    else el.valueFormatter = value;
  }
);

const handleWaFinish = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-finish', e as WaFinishEvent);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('wa-finish', handleWaFinish);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('wa-finish', handleWaFinish);
});

defineExpose({
  element: elementRef,
});
</script>

<template>
  <wa-counter ref="elementRef" v-bind="hostAttributes()" :class="$attrs.class">
    <slot />
  </wa-counter>
</template>
