<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './Counter.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/counter/counter.js'));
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
 * Write a date as text: a new `Date` for the same moment then leaves the
 * element alone. An invalid one stays readable rather than throwing.
 */
function dateAttribute(date) {
  if (!(date instanceof Date)) return date;
  return Number.isNaN(date.getTime()) ? String(date) : date.toISOString();
}

/**
 * Shows the time left until a date, or the time since one, in units from years to seconds
 */
const props = defineProps({
  date: { type: [String, Date], required: false },
  duration: { type: Number, required: false },
  direction: { type: String, required: false },
  label: { type: String, required: false },
  'largest-unit': { type: String, required: false },
  'smallest-unit': { type: String, required: false },
  format: { type: String, required: false },
  'without-labels': { type: Boolean, required: false },
  delimiter: { type: String, required: false },
  paused: { type: Boolean, required: false },
  valueFormatter: { type: Function, required: false },
});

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
  if (props.date !== undefined) result.date = dateAttribute(props.date);
  return result;
}

const emit = defineEmits(['wa-finish']);

const elementRef = ref(null);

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

const handleWaFinish = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-finish', e);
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
