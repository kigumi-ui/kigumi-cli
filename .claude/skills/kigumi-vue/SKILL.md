---
name: kigumi-vue
description: >
  Convert Web Awesome HTML snippets to Kigumi Vue components.
  Use when the user has a Vue project and pastes WA HTML, copies code from
  webawesome.com/docs, asks to "convert to Vue", "transform to Kigumi Vue",
  or mentions wa-* tags needing Vue equivalents. Check kigumi.config.json
  for framework: "vue" to confirm this is a Vue project.
user-invocable: true
allowed-tools: Read, Glob, Bash
---

# Transform Web Awesome to Kigumi Vue

Converts Web Awesome HTML to production-ready Kigumi Vue SFC components.

## Quick Start

```html
<!-- Web Awesome input -->
<wa-card>
  <div slot="header">My Card</div>
  <wa-button variant="brand">Click me</wa-button>
</wa-card>
```

```vue
<!-- Kigumi Vue output -->
<script setup lang="ts">
import { Button, Card } from '@/components/ui';
</script>

<template>
  <Card>
    <div slot="header">My Card</div>
    <Button variant="brand">Click me</Button>
  </Card>
</template>
```

## v-model Support

Kigumi Vue wrappers support `v-model` for form controls and overlays via `defineModel()`:

```vue
<!-- Form controls: v-model works -->
<Input v-model="name" label="Name" />
<Textarea v-model="bio" label="Bio" />
<Switch v-model="darkMode" />
<Checkbox v-model="agreed" />

<!-- Overlays: v-model:open works -->
<Dialog v-model:open="isOpen" label="Title">...</Dialog>
```

## Vue Slot Syntax

**Use `slot="name"` attribute, NOT `<template #name>`.** Kigumi Vue wrappers pass content through a single default `<slot />` to the underlying web component. Named slots are handled by the web component's shadow DOM, not Vue's slot system.

```vue
<!-- CORRECT: slot attribute targets web component shadow DOM -->
<Card>
  <div slot="header">Title</div>
  <p>Content</p>
  <div slot="footer">Footer</div>
</Card>

<!-- WRONG: template #header targets Vue named slot (doesn't exist) -->
<Card>
  <template #header>Title</template>
</Card>
```

## How It Works

1. **Read config** -- `kigumi.config.json` must have `framework: "vue"`
2. **Detect installed** -- list `componentsDir` subdirectories
3. **Parse WA HTML** -- extract `<wa-*>` tags, attributes, slots
4. **Generate install commands** -- for missing components
5. **Output Vue SFC** -- `<script setup>` + `<template>`

## Key Differences from React

| Aspect               | React                    | Vue                         |
| -------------------- | ------------------------ | --------------------------- |
| CSS classes on HTML  | `className="..."`        | `class="..."`               |
| CSS classes on wa-\* | `className="..."`        | `class="..."`               |
| Dynamic props        | `prop={value}`           | `:prop="value"`             |
| Event handlers       | `onEvent={handler}`      | `@event="handler"`          |
| Custom events        | `onShow={fn}`            | `@wa-show="fn"`             |
| Named slots          | `<div slot="name">`      | `<div slot="name">` (same!) |
| Conditional          | `{cond && <X/>}`         | `v-if="cond"`               |
| Lists                | `{items.map(i => <X/>)}` | `v-for="i in items"`        |

**Vue note:** In Vue, `class` works on all elements. In React, `className` works on all elements (including Kigumi wrappers). There is no className/class split in either framework.

## Attribute Rules

| WA HTML                      | Vue                                                          |
| ---------------------------- | ------------------------------------------------------------ |
| `class="..."`                | `class="..."` (same!)                                        |
| `style="max-width: 60ch"`    | `style="max-width: 60ch"` or `:style="{ maxWidth: '60ch' }"` |
| `disabled`                   | `disabled` or `:disabled="true"`                             |
| `slot="header"`              | `slot="header"` (NOT `<template #header>`)                   |
| `slot="prefix"` / `"suffix"` | `slot="start"` / `"end"` (Dropdown Item: `icon` / `details`) |
| `aria-*` / `data-*`          | preserved as-is                                              |

Web Awesome 3 renamed `prefix` and `suffix` to `start` and `end` (Input, Button, Select, Option, Breadcrumb Item and others), and Dropdown Item uses `icon` and `details`. Snippets from older docs still carry the old names, which render nothing: check the component's slots in the API surface and rename.

## Variant Mapping

WA docs/examples use variant names that differ from Kigumi's prop values:

| WA HTML             | Kigumi Vue          | Notes                              |
| ------------------- | ------------------- | ---------------------------------- |
| `variant="primary"` | `variant="brand"`   | "primary" does not exist in Kigumi |
| `variant="default"` | _(omit prop)_       | Default is the absence of variant  |
| `variant="success"` | `variant="success"` | Same                               |
| `variant="warning"` | `variant="warning"` | Same                               |
| `variant="danger"`  | `variant="danger"`  | Same                               |
| `variant="neutral"` | `variant="neutral"` | Same                               |

Older WA examples also use long `size` values. Kigumi still accepts them but they are deprecated and Web Awesome logs a warning, so always write the short form:

| WA HTML         | Kigumi     |
| --------------- | ---------- |
| `size="small"`  | `size="s"` |
| `size="medium"` | `size="m"` |
| `size="large"`  | `size="l"` |

## Event Mapping

**Form controls -- native events (NOT CustomEvent):**

| Event  | Vue                 | Value Access                                         |
| ------ | ------------------- | ---------------------------------------------------- |
| input  | `@input="handler"`  | `(e.target as HTMLInputElement).value`               |
| change | `@change="handler"` | `(e.target as HTMLInputElement).value` or `.checked` |
| blur   | `@blur="handler"`   | -                                                    |
| focus  | `@focus="handler"`  | -                                                    |

**Overlays -- Web Awesome event classes:**

Handlers receive the class Web Awesome dispatches (`WaHideEvent`, `WaSelectEvent`), which extends `Event`, not `CustomEvent`, with any payload on `e.detail`. Inline handlers (`@wa-select="(e) => pick(e.detail.item)"`) infer it from the wrapper's emits. A standalone function imports it from the installed package: `import type { WaSelectEvent } from '@awesome.me/webawesome/dist/events/select.js'` (Pro: `@awesome.me/webawesome-pro/...`). Never annotate `CustomEvent`, which does not type-check against the wrapper.

| WA Event      | Vue                        |
| ------------- | -------------------------- |
| wa-show       | `@wa-show="handler"`       |
| wa-hide       | `@wa-hide="handler"`       |
| wa-after-show | `@wa-after-show="handler"` |
| wa-after-hide | `@wa-after-hide="handler"` |
| wa-select     | `@wa-select="handler"`     |

## Slot Syntax

```vue
<!-- Default slot -->
<Card>Content here</Card>

<!-- Named slot: the slot attribute on the child element -->
<Card>
  <div slot="header">Header</div>
  Content here
</Card>
```

Never `<template #header>`: the wrapper has one default `<slot />`, so a Vue named slot renders nothing (see Slots above).

## Complex Components

### Dialog (controlled state)

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, Dialog } from '@/components/ui';

const open = ref(false);
</script>

<template>
  <Button variant="brand" @click="open = true">Open</Button>
  <Dialog :open="open" label="My Dialog" @wa-hide="open = false">
    <p>Dialog content</p>
    <div slot="footer" class="wa-cluster wa-justify-content-end wa-gap-s">
      <Button variant="neutral" @click="open = false">Close</Button>
    </div>
  </Dialog>
</template>
```

### Form

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Button, Input } from '@/components/ui';

const form = reactive({ name: '', email: '' });
const loading = ref(false);

async function handleSubmit(e: Event) {
  e.preventDefault();
  loading.value = true;
  await fetch('/api/submit', {
    method: 'POST',
    body: JSON.stringify(form),
  });
  loading.value = false;
}
</script>

<template>
  <form class="wa-stack wa-gap-m" @submit="handleSubmit">
    <Input
      label="Name"
      required
      @input="(e: Event) => (form.name = (e.target as HTMLInputElement).value)"
    />
    <Input
      label="Email"
      type="email"
      required
      @input="(e: Event) => (form.email = (e.target as HTMLInputElement).value)"
    />
    <Button variant="brand" type="submit" :loading="loading">Submit</Button>
  </form>
</template>
```

## TypeScript vs JavaScript

**TypeScript:** `<script setup lang="ts">`
**JavaScript:** `<script setup>`

## Output Format

1. Install commands for missing components
2. Complete SFC (`<script setup>` + `<template>`)
3. Brief explanation of transformations

## Validation Checklist

- [ ] All `<wa-*>` tags mapped to Kigumi components
- [ ] `class` used everywhere (no className)
- [ ] Events: `@wa-show` for overlays, `@input` for forms
- [ ] Slots: `slot="name"` on the child element, never `<template #name>`
- [ ] PascalCase component names
- [ ] Imports use configured alias
- [ ] Missing components have install commands

## Event Listener Cleanup

Listen in the template first: a Kigumi wrapper emits its Web Awesome events, so `@wa-after-hide="reset"` on `<Dialog>` needs no cleanup at all. Add a listener by hand only for an event the wrapper does not emit. The component ref holds the wrapper, which exposes the web component as `element`, and the listener must be removed again:

```vue
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { Dialog } from '@/components/ui';

const open = ref(false);
const dialogRef = ref<{ element: HTMLElement | null } | null>(null);

function handleKeydown(e: KeyboardEvent) {
  // Keyboard shortcuts while the dialog has focus
  if (e.key === 's' && (e.metaKey || e.ctrlKey)) e.preventDefault();
}

onMounted(() => {
  dialogRef.value?.element?.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  dialogRef.value?.element?.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Dialog ref="dialogRef" v-model:open="open" label="Title"> ... </Dialog>
</template>
```

`dialogRef.value?.addEventListener` fails: the ref is the wrapper component, not the element. Dialog and Drawer open and close through `v-model:open`, never through methods: their `show()` and `requestClose()` are private.

## Troubleshooting

**Config not found:**

- Run `npx kigumi init` first to initialize the project

**Components not detected:**

- Verify `componentsDir` in `kigumi.config.json` points to correct location
- Ensure components are organized in subdirectories (e.g., `Button/Button.vue`)

**Wrong framework:**

- This skill only works for Vue projects
- Check `framework` field in `kigumi.config.json`
- For React projects, use the `kigumi-react` skill instead

**v-model not working:**

- Kigumi wrappers support `v-model` on form controls and `v-model:open` on overlays (see v-model Support). A raw `<wa-*>` tag does not: check that the Kigumi component is imported and used, not the web component.

## References

- [Vue API Surface](../shared/vue-api-surface.md) -- all 89 components (props, events, slots, methods, CSS parts)
- [Vue State Patterns](references/vue-state-patterns.md) -- ref, reactive, event handling

## Related Skills

For multi-component composition patterns, use:

- **kigumi-compose-form** -- Build complete forms with validation and async submission
- **kigumi-compose-layout** -- Build page layouts using WA layout utilities
- **kigumi-compose-overlay** -- Build dialogs, drawers, dropdown menus, toasts
- **kigumi-compose-data** -- Build data tables, stats dashboards, list views
