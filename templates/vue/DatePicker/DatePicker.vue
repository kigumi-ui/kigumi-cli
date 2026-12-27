<script setup lang="ts">
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import type WaDatePicker from '@awesome.me/webawesome/dist/components/date-picker/date-picker.js';
import type { WaFocusDayEvent } from '@awesome.me/webawesome/dist/events/focus-day.js';
import type { WaViewChangeEvent } from '@awesome.me/webawesome/dist/events/view-change.js';
import './DatePicker.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-picker/date-picker.js'));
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
 * An inline calendar for selecting a single date or a date range
 */
export interface DatePickerProps {
  mode?: 'single' | 'range';
  value?: string;
  min?: string;
  max?: string;
  today?: string;
  'focused-date'?: string;
  view?: 'months' | 'days' | 'years';
  months?: '1' | '2';
  'page-by'?: 'single' | 'months';
  'first-day-of-week'?:
    'auto' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
  'with-outside-days'?: boolean;
  'with-week-numbers'?: boolean;
  'weekday-format'?: 'narrow' | 'short' | 'long';
  disabled?: boolean;
  readonly?: boolean;
  'disabled-dates'?: string;
  'disabled-days-of-week'?: string;
  'disable-past'?: boolean;
  'disable-future'?: boolean;
  'min-range'?: number;
  'max-range'?: number;
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  locale?: string;
  isDateDisabled?: WaDatePicker['isDateDisabled'];
  dayContent?: WaDatePicker['dayContent'];
}

const props = defineProps<DatePickerProps>();

defineOptions({ inheritAttrs: false });

// Set on the element as properties below, never written as attributes.
const JAVASCRIPT_ONLY = new Set(['isDateDisabled', 'dayContent']);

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
  return result;
}

const emit = defineEmits<{
  input: [event: InputEvent];
  change: [event: Event];
  'wa-focus-day': [event: WaFocusDayEvent];
  'wa-view-change': [event: WaViewChangeEvent];
}>();

const elementRef = ref<WaDatePicker | null>(null);

onMounted(() => {
  ensureLoaded();
});

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;
  if (props.isDateDisabled !== undefined)
    el.isDateDisabled = props.isDateDisabled;
  if (props.dayContent !== undefined) el.dayContent = props.dayContent;
});

watch(
  () => props.isDateDisabled,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'isDateDisabled');
    else el.isDateDisabled = value;
  }
);

watch(
  () => props.dayContent,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'dayContent');
    else el.dayContent = value;
  }
);

const handleInput = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('input', e as InputEvent);
};
const handleChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleWaFocusDay = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-focus-day', e as WaFocusDayEvent);
};
const handleWaViewChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-view-change', e as WaViewChangeEvent);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('input', handleInput);
  el.addEventListener('change', handleChange);
  el.addEventListener('wa-focus-day', handleWaFocusDay);
  el.addEventListener('wa-view-change', handleWaViewChange);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('input', handleInput);
  el.removeEventListener('change', handleChange);
  el.removeEventListener('wa-focus-day', handleWaFocusDay);
  el.removeEventListener('wa-view-change', handleWaViewChange);
});

defineExpose({
  focus: (options?: FocusOptions) => elementRef.value?.focus?.(options),
  goToDate: (date: string | Date) => elementRef.value?.goToDate?.(date),
  goToToday: () => elementRef.value?.goToToday?.(),
  clear: () => elementRef.value?.clear?.(),
  element: elementRef,
});
</script>

<template>
  <wa-date-picker
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
  >
    <slot />
  </wa-date-picker>
</template>
