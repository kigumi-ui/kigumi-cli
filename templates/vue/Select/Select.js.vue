<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './Select.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/select/select.js'));
}

/**
 * Selects allow you to choose items from a menu of predefined options
 */
const props = defineProps({
  name: { type: String, required: false },
  appearance: { type: String, required: false },
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size: { type: String, required: false },
  placeholder: { type: String, required: false },
  multiple: { type: Boolean, required: false },
  'max-options-visible': { type: Number, required: false },
  disabled: { type: Boolean, required: false },
  'with-clear': { type: Boolean, required: false },
  open: { type: Boolean, required: false },
  /** @deprecated The panel already renders in the top layer, where no ancestor can clip it, so remove this prop. Removed in the next major. */
  hoist: { type: Boolean, required: false },
  placement: { type: String, required: false },
  pill: { type: Boolean, required: false },
  label: { type: String, required: false },
  hint: { type: String, required: false },
  required: { type: Boolean, required: false },
  /** @deprecated The invalid state follows required and custom-error; style it with the :state(user-invalid) selector. Removed in the next major. */
  invalid: { type: Boolean, required: false },
  /** @deprecated Use hint instead. Removed in the next major. */
  'help-text': { type: String, required: false },
  'custom-error': { type: String, required: false },
});

defineOptions({ inheritAttrs: false });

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

const model = defineModel();

const elementRef = ref(null);

watch(model, (val) => {
  const el = elementRef.value;
  if (el && el.value !== val) el.value = val ?? '';
});

onMounted(() => {
  ensureLoaded();
});

const handleInput = (e) => {
  if (e.target !== e.currentTarget) return;
  model.value = e.target.value;
  emit('input', e);
};
const handleChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleFocus = (e) => {
  if (e.currentTarget.contains(e.relatedTarget)) return;
  emit('focus', e);
};
const handleBlur = (e) => {
  if (e.currentTarget.contains(e.relatedTarget)) return;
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
  show: () => elementRef.value?.show?.(),
  hide: () => elementRef.value?.hide?.(),
  focus: (options) => elementRef.value?.focus?.(options),
  blur: () => elementRef.value?.blur?.(),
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
  <wa-select
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
    :value="model"
  >
    <slot />
  </wa-select>
</template>
