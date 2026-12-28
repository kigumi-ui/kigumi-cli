<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './Input.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/input/input.js'));
}

/**
 * Inputs collect data from the user
 */
const props = defineProps({
  type: { type: String, required: false },
  label: { type: String, required: false },
  hint: { type: String, required: false },
  placeholder: { type: String, required: false },
  appearance: { type: String, required: false },
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size: { type: String, required: false },
  pill: { type: Boolean, required: false },
  disabled: { type: Boolean, required: false },
  'with-clear': { type: Boolean, required: false },
  'password-toggle': { type: Boolean, required: false },
  'password-visible': { type: Boolean, required: false },
  readonly: { type: Boolean, required: false },
  required: { type: Boolean, required: false },
  name: { type: String, required: false },
  pattern: { type: String, required: false },
  minlength: { type: Number, required: false },
  maxlength: { type: Number, required: false },
  min: { type: String, required: false },
  max: { type: String, required: false },
  step: { type: String, required: false },
  'without-spin-buttons': { type: Boolean, required: false },
  autocomplete: { type: String, required: false },
  autocapitalize: { type: String, required: false },
  autocorrect: { type: Boolean, required: false, default: undefined },
  autofocus: { type: Boolean, required: false },
  inputmode: { type: String, required: false },
  enterkeyhint: { type: String, required: false },
  title: { type: String, required: false },
  spellcheck: { type: Boolean, required: false, default: undefined },
  'custom-error': { type: String, required: false },
});

defineOptions({ inheritAttrs: false });

// Web Awesome reads these as enumerated attributes, not by presence:
// `false` is written as its keyword rather than dropped.
const ENUMERATED_ATTRIBUTES = {
  autocorrect: { true: 'on', false: 'off' },
  spellcheck: { true: 'true', false: 'false' },
};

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
    const keywords = ENUMERATED_ATTRIBUTES[key];
    if (keywords && value !== undefined) {
      result[`^${key}`] = value ? keywords.true : keywords.false;
      continue;
    }
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = value;
  }
  return result;
}

const emit = defineEmits([
  'input',
  'change',
  'blur',
  'focus',
  'wa-clear',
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
const handleBlur = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('blur', e);
};
const handleFocus = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('focus', e);
};
const handleWaClear = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-clear', e);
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
  el.addEventListener('focusout', handleBlur);
  el.addEventListener('focusin', handleFocus);
  el.addEventListener('wa-clear', handleWaClear);
  el.addEventListener('wa-invalid', handleWaInvalid);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('input', handleInput);
  el.removeEventListener('change', handleChange);
  el.removeEventListener('focusout', handleBlur);
  el.removeEventListener('focusin', handleFocus);
  el.removeEventListener('wa-clear', handleWaClear);
  el.removeEventListener('wa-invalid', handleWaInvalid);
});

defineExpose({
  focus: (options) => elementRef.value?.focus?.(options),
  blur: () => elementRef.value?.blur?.(),
  select: () => elementRef.value?.select?.(),
  setSelectionRange: (selectionStart, selectionEnd, selectionDirection) =>
    elementRef.value?.setSelectionRange?.(
      selectionStart,
      selectionEnd,
      selectionDirection
    ),
  setRangeText: (replacement, start, end, selectMode) =>
    elementRef.value?.setRangeText?.(replacement, start, end, selectMode),
  showPicker: () => elementRef.value?.showPicker?.(),
  stepUp: () => elementRef.value?.stepUp?.(),
  stepDown: () => elementRef.value?.stepDown?.(),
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
  <wa-input
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
    :value="model"
  >
    <slot />
  </wa-input>
</template>
