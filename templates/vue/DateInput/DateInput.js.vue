<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './DateInput.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-input/date-input.js'));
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
 * A segmented date field with an optional popup calendar, for use in forms
 */
const props = defineProps({
  name: { type: String, required: false },
  value: { type: String, required: false },
  mode: { type: String, required: false },
  label: { type: String, required: false },
  hint: { type: String, required: false },
  size: { type: String, required: false },
  appearance: { type: String, required: false },
  pill: { type: Boolean, required: false },
  required: { type: Boolean, required: false },
  readonly: { type: Boolean, required: false },
  disabled: { type: Boolean, required: false },
  autocomplete: { type: String, required: false },
  'with-clear': { type: Boolean, required: false },
  min: { type: String, required: false },
  max: { type: String, required: false },
  today: { type: String, required: false },
  'first-day-of-week': { type: String, required: false },
  'disabled-dates': { type: String, required: false },
  'disabled-days-of-week': { type: String, required: false },
  'disable-past': { type: Boolean, required: false },
  'disable-future': { type: Boolean, required: false },
  'min-range': { type: Number, required: false },
  'max-range': { type: Number, required: false },
  months: { type: Number, required: false },
  'page-by': { type: String, required: false },
  'with-outside-days': { type: Boolean, required: false },
  'with-week-numbers': { type: Boolean, required: false },
  'weekday-format': { type: String, required: false },
  open: { type: Boolean, required: false },
  placement: { type: String, required: false },
  distance: { type: Number, required: false },
  'custom-error': { type: String, required: false },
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

const emit = defineEmits([
  'input',
  'change',
  'focus',
  'blur',
  'wa-clear',
  'wa-show',
  'wa-after-show',
  'wa-hide',
  'wa-after-hide',
  'wa-invalid',
]);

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
const handleFocus = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('focus', e);
};
const handleBlur = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('blur', e);
};
const handleWaClear = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-clear', e);
};
const handleWaShow = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-show', e);
};
const handleWaAfterShow = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-after-show', e);
};
const handleWaHide = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-hide', e);
};
const handleWaAfterHide = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-after-hide', e);
};
const handleWaInvalid = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-invalid', e);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('input', handleInput);
  el.addEventListener('change', handleChange);
  el.addEventListener('focusin', handleFocus);
  el.addEventListener('focusout', handleBlur);
  el.addEventListener('wa-clear', handleWaClear);
  el.addEventListener('wa-show', handleWaShow);
  el.addEventListener('wa-after-show', handleWaAfterShow);
  el.addEventListener('wa-hide', handleWaHide);
  el.addEventListener('wa-after-hide', handleWaAfterHide);
  el.addEventListener('wa-invalid', handleWaInvalid);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('input', handleInput);
  el.removeEventListener('change', handleChange);
  el.removeEventListener('focusin', handleFocus);
  el.removeEventListener('focusout', handleBlur);
  el.removeEventListener('wa-clear', handleWaClear);
  el.removeEventListener('wa-show', handleWaShow);
  el.removeEventListener('wa-after-show', handleWaAfterShow);
  el.removeEventListener('wa-hide', handleWaHide);
  el.removeEventListener('wa-after-hide', handleWaAfterHide);
  el.removeEventListener('wa-invalid', handleWaInvalid);
});

defineExpose({
  focus: (options) => elementRef.value?.focus?.(options),
  blur: () => elementRef.value?.blur?.(),
  show: () => elementRef.value?.show?.(),
  hide: () => elementRef.value?.hide?.(),
  clear: () => elementRef.value?.clear?.(),
  setCustomValidity: (message) =>
    elementRef.value?.setCustomValidity?.(message),
  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (state) =>
    elementRef.value?.formStateRestoreCallback?.(state),
  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity: () => elementRef.value?.resetValidity?.(),
  element: elementRef,
});
</script>

<template>
  <wa-date-input
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
  >
    <slot />
  </wa-date-input>
</template>
