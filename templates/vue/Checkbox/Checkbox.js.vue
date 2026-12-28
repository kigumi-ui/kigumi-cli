<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './Checkbox.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/checkbox/checkbox.js'));
}

/**
 * Checkboxes allow the user to toggle an option on or off
 */
const props = defineProps({
  disabled: { type: Boolean, required: false },
  hint: { type: String, required: false },
  indeterminate: { type: Boolean, required: false },
  name: { type: String, required: false },
  required: { type: Boolean, required: false },
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size: { type: String, required: false },
  value: { type: String, required: false },
  title: { type: String, required: false },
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

const emit = defineEmits(['change', 'blur', 'focus', 'input', 'wa-invalid']);

const model = defineModel({ default: false });

const elementRef = ref(null);

watch(model, (val) => {
  const el = elementRef.value;
  if (el && el.checked !== val) el.checked = val ?? false;
});

onMounted(() => {
  ensureLoaded();
});

const handleChange = (e) => {
  if (e.target !== e.currentTarget) return;
  model.value = e.target.checked;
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
  click: () => elementRef.value?.click?.(),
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
  <wa-checkbox
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
    :checked="model || undefined"
  >
    <slot />
  </wa-checkbox>
</template>
