<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './Slider.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/slider/slider.js'));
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
 * Sliders allow the user to select a value within a range
 */
const props = defineProps({
  name: { type: String, required: false },
  label: { type: String, required: false },
  hint: { type: String, required: false },
  min: { type: Number, required: false },
  max: { type: Number, required: false },
  step: { type: Number, required: false },
  orientation: { type: String, required: false },
  disabled: { type: Boolean, required: false },
  readonly: { type: Boolean, required: false },
  range: { type: Boolean, required: false },
  'min-value': { type: Number, required: false },
  'max-value': { type: Number, required: false },
  'indicator-offset': { type: Number, required: false },
  'with-markers': { type: Boolean, required: false },
  'with-tooltip': { type: Boolean, required: false },
  'tooltip-distance': { type: Number, required: false },
  'tooltip-placement': { type: String, required: false },
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size: { type: String, required: false },
  autofocus: { type: Boolean, required: false },
  'custom-error': { type: String, required: false },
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

const emit = defineEmits(['change', 'blur', 'focus', 'input', 'wa-invalid']);

const model = defineModel();

const elementRef = ref(null);

watch(model, (val) => {
  const el = elementRef.value;
  if (el && el.value !== val) el.value = val ?? '';
});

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

const handleChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleBlur = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('blur', e);
};
const handleFocus = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('focus', e);
};
const handleInput = (e) => {
  if (e.target !== e.currentTarget) return;
  model.value = e.target.value;
  emit('input', e);
};
const handleWaInvalid = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-invalid', e);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('change', handleChange);
  el.addEventListener('focusout', handleBlur);
  el.addEventListener('focusin', handleFocus);
  el.addEventListener('input', handleInput);
  el.addEventListener('wa-invalid', handleWaInvalid);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('change', handleChange);
  el.removeEventListener('focusout', handleBlur);
  el.removeEventListener('focusin', handleFocus);
  el.removeEventListener('input', handleInput);
  el.removeEventListener('wa-invalid', handleWaInvalid);
});

defineExpose({
  focus: () => elementRef.value?.focus?.(),
  blur: () => elementRef.value?.blur?.(),
  stepDown: () => elementRef.value?.stepDown?.(),
  stepUp: () => elementRef.value?.stepUp?.(),
  setCustomValidity: (message) =>
    elementRef.value?.setCustomValidity?.(message),
  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (state, reason) =>
    elementRef.value?.formStateRestoreCallback?.(state, reason),
  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity: () => elementRef.value?.resetValidity?.(),
  element: elementRef,
});
</script>

<template>
  <wa-slider
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
    :value="model"
  >
    <slot />
  </wa-slider>
</template>
