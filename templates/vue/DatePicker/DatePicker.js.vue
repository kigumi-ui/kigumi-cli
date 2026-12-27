<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './DatePicker.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-picker/date-picker.js'));
}

/**
 * Give a property only JavaScript can set back to the element's own default,
 * after the wrapper set it: before the element registers, the wrapper's value
 * is removed; after that, a new instance holds the default.
 */
function restoreProperty(el, name) {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = document.createElement(el.localName)[name];
  }
}

/**
 * An inline calendar for selecting a single date or a date range
 */
const props = defineProps({
  mode: { type: String, required: false },
  value: { type: String, required: false },
  min: { type: String, required: false },
  max: { type: String, required: false },
  today: { type: String, required: false },
  'focused-date': { type: String, required: false },
  view: { type: String, required: false },
  months: { type: Number, required: false },
  'page-by': { type: String, required: false },
  'first-day-of-week': { type: String, required: false },
  'with-outside-days': { type: Boolean, required: false },
  'with-week-numbers': { type: Boolean, required: false },
  'weekday-format': { type: String, required: false },
  disabled: { type: Boolean, required: false },
  readonly: { type: Boolean, required: false },
  'disabled-dates': { type: String, required: false },
  'disabled-days-of-week': { type: String, required: false },
  'disable-past': { type: Boolean, required: false },
  'disable-future': { type: Boolean, required: false },
  'min-range': { type: Number, required: false },
  'max-range': { type: Number, required: false },
  size: { type: String, required: false },
  locale: { type: String, required: false },
  isDateDisabled: { type: Function, required: false },
  dayContent: { type: Function, required: false },
});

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

function hostAttributes() {
  const result = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') continue;
    if (value === false && !/^(aria|data)-/.test(key)) continue;
    result[key] = value;
  }
  for (const [key, value] of Object.entries(props)) {
    if (JAVASCRIPT_ONLY.has(key)) continue;
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = value;
  }
  return result;
}

const emit = defineEmits(['input', 'change', 'wa-focus-day', 'wa-view-change']);

const elementRef = ref(null);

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

const handleInput = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('input', e);
};
const handleChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleWaFocusDay = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-focus-day', e);
};
const handleWaViewChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-view-change', e);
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
  focus: (options) => elementRef.value?.focus?.(options),
  goToDate: (date) => elementRef.value?.goToDate?.(date),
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
