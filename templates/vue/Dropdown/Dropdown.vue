<script setup lang="ts">
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import type WaDropdown from '@awesome.me/webawesome/dist/components/dropdown/dropdown.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaSelectEvent } from '@awesome.me/webawesome/dist/events/select.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';
import './Dropdown.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/dropdown/dropdown.js'));
}

/**
 * Dropdowns expose additional content that pops up when the user interacts with a trigger
 */
export interface DropdownProps {
  placement?:
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'left'
    | 'left-start'
    | 'left-end';
  /** @deprecated Disable the trigger button instead. Removed in the next major. */
  disabled?: boolean;
  /** @deprecated Call preventDefault() on the select event to keep the dropdown open. Removed in the next major. */
  'stay-open-on-select'?: boolean;
  distance?: number;
  skidding?: number;
  /** @deprecated The panel already renders in the top layer, where no ancestor can clip it, so remove this prop. Removed in the next major. */
  hoist?: boolean;
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';
}

const props = defineProps<DropdownProps>();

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

function hostAttributes(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') continue;
    if (value === false && !/^(aria|data)-/.test(key)) continue;
    result[key] = value;
  }
  for (const [key, value] of Object.entries(props as Record<string, unknown>)) {
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = value;
  }
  return result;
}

const emit = defineEmits<{
  'wa-show': [event: WaShowEvent];
  'wa-after-show': [event: WaAfterShowEvent];
  'wa-hide': [event: WaHideEvent];
  'wa-after-hide': [event: WaAfterHideEvent];
  'wa-select': [event: WaSelectEvent];
}>();

const open = defineModel<boolean>('open', { default: false });

const elementRef = ref<WaDropdown | null>(null);

watch(open, (newOpen) => {
  const el = elementRef.value as (HTMLElement & { open: boolean }) | null;
  if (el && el.open !== newOpen) el.open = newOpen;
});

onMounted(() => {
  ensureLoaded();
});

const handleWaShow = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  open.value = true;
  emit('wa-show', e as WaShowEvent);
};
const handleWaAfterShow = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-after-show', e as WaAfterShowEvent);
};
const handleWaHide = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  open.value = false;
  emit('wa-hide', e as WaHideEvent);
};
const handleWaAfterHide = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-after-hide', e as WaAfterHideEvent);
};
const handleWaSelect = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-select', e as WaSelectEvent);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('wa-show', handleWaShow);
  el.addEventListener('wa-after-show', handleWaAfterShow);
  el.addEventListener('wa-hide', handleWaHide);
  el.addEventListener('wa-after-hide', handleWaAfterHide);
  el.addEventListener('wa-select', handleWaSelect);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('wa-show', handleWaShow);
  el.removeEventListener('wa-after-show', handleWaAfterShow);
  el.removeEventListener('wa-hide', handleWaHide);
  el.removeEventListener('wa-after-hide', handleWaAfterHide);
  el.removeEventListener('wa-select', handleWaSelect);
});

defineExpose({
  element: elementRef,
});
</script>

<template>
  <wa-dropdown
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
    :open="open || undefined"
  >
    <slot />
  </wa-dropdown>
</template>
