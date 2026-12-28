<script setup lang="ts">
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import type WaInput from '@awesome.me/webawesome/dist/components/input/input.js';
import type { WaClearEvent } from '@awesome.me/webawesome/dist/events/clear.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './Input.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/input/input.js'));
}

/**
 * Inputs collect data from the user
 */
export interface InputProps {
  type?:
    | 'text'
    | 'email'
    | 'password'
    | 'number'
    | 'date'
    | 'tel'
    | 'url'
    | 'search';
  label?: string;
  hint?: string;
  placeholder?: string;
  appearance?: 'filled' | 'filled-outlined' | 'outlined';
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';
  pill?: boolean;
  disabled?: boolean;
  'with-clear'?: boolean;
  'password-toggle'?: boolean;
  'password-visible'?: boolean;
  readonly?: boolean;
  required?: boolean;
  name?: string;
  pattern?: string;
  minlength?: number;
  maxlength?: number;
  min?: string;
  max?: string;
  step?: string;
  'without-spin-buttons'?: boolean;
  autocomplete?: string;
  autocapitalize?: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';
  autocorrect?: boolean;
  autofocus?: boolean;
  inputmode?:
    | 'none'
    | 'text'
    | 'decimal'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'email'
    | 'url';
  enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
  title?: string;
  spellcheck?: boolean;
  'custom-error'?: string;
}

const props = withDefaults(defineProps<InputProps>(), {
  autocorrect: undefined,
  spellcheck: undefined,
});

defineOptions({ inheritAttrs: false });

// Web Awesome reads these as enumerated attributes, not by presence:
// `false` is written as its keyword rather than dropped.
const ENUMERATED_ATTRIBUTES: Record<string, { true: string; false: string }> = {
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

function hostAttributes(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') continue;
    if (value === false && !/^(aria|data)-/.test(key)) continue;
    result[key] = value;
  }
  for (const [key, value] of Object.entries(props as Record<string, unknown>)) {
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

const emit = defineEmits<{
  input: [event: InputEvent];
  change: [event: Event];
  blur: [event: FocusEvent];
  focus: [event: FocusEvent];
  'wa-clear': [event: WaClearEvent];
  'wa-invalid': [event: WaInvalidEvent];
}>();

const model = defineModel<string>();

const elementRef = ref<WaInput | null>(null);

watch(model, (val) => {
  const el = elementRef.value as (HTMLElement & { value: unknown }) | null;
  if (el && el.value !== val) el.value = val ?? '';
});

onMounted(() => {
  ensureLoaded();
});

const handleInput = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  model.value = (e.target as HTMLElement & { value: string }).value;
  emit('input', e as InputEvent);
};
const handleChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleBlur = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('blur', e as FocusEvent);
};
const handleFocus = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('focus', e as FocusEvent);
};
const handleWaClear = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-clear', e as WaClearEvent);
};
const handleWaInvalid = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-invalid', e as WaInvalidEvent);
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
  focus: (options?: FocusOptions) => elementRef.value?.focus?.(options),
  blur: () => elementRef.value?.blur?.(),
  select: () => elementRef.value?.select?.(),
  setSelectionRange: (
    selectionStart: number,
    selectionEnd: number,
    selectionDirection?: 'forward' | 'backward' | 'none'
  ) =>
    elementRef.value?.setSelectionRange?.(
      selectionStart,
      selectionEnd,
      selectionDirection
    ),
  setRangeText: (
    replacement: string,
    start?: number,
    end?: number,
    selectMode?: 'select' | 'start' | 'end' | 'preserve'
  ) => elementRef.value?.setRangeText?.(replacement, start, end, selectMode),
  showPicker: () => elementRef.value?.showPicker?.(),
  stepUp: () => elementRef.value?.stepUp?.(),
  stepDown: () => elementRef.value?.stepDown?.(),
  setCustomValidity: (message: string) =>
    elementRef.value?.setCustomValidity?.(message),
  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (
    state: string | File | FormData | null,
    reason: 'autocomplete' | 'restore'
  ) => elementRef.value?.formStateRestoreCallback?.(state, reason),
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
