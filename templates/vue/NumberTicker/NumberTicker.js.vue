<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './NumberTicker.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js'));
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
 * Runs a number up or down to its value once it scrolls into view
 */
const props = defineProps({
  value: { type: Number, required: false },
  'start-value': { type: Number, required: false },
  duration: { type: Number, required: false },
  delay: { type: Number, required: false },
  easing: { type: String, required: false },
  eager: { type: Boolean, required: false },
  type: { type: String, required: false },
  'without-grouping': { type: Boolean, required: false },
  currency: { type: String, required: false },
  'currency-display': { type: String, required: false },
  'minimum-integer-digits': { type: Number, required: false },
  'minimum-fraction-digits': { type: Number, required: false },
  'maximum-fraction-digits': { type: Number, required: false },
  'minimum-significant-digits': { type: Number, required: false },
  'maximum-significant-digits': { type: Number, required: false },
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
  restart: () => elementRef.value?.restart?.(),
  element: elementRef,
});
</script>

<template>
  <wa-number-ticker
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
  >
    <slot />
  </wa-number-ticker>
</template>
