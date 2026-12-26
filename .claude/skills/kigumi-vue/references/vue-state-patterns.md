# Vue State Patterns

## Overlay State (Dialog, Drawer)

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, Dialog } from '@/components/ui';

const open = ref(false);
</script>

<template>
  <Button @click="open = true">Open Dialog</Button>
  <Dialog :open="open" label="My Dialog" @wa-hide="open = false">
    <p>Content</p>
    <div slot="footer" class="wa-cluster wa-justify-content-end wa-gap-s">
      <Button variant="neutral" @click="open = false">Cancel</Button>
      <Button variant="brand">Confirm</Button>
    </div>
  </Dialog>
</template>
```

## Form State

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Button, Input, Select, Option, Checkbox } from '@/components/ui';

const form = reactive({
  name: '',
  email: '',
  role: '',
  agree: false,
});
const loading = ref(false);

async function handleSubmit(e: Event) {
  e.preventDefault();
  loading.value = true;
  try {
    await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
  } finally {
    loading.value = false;
  }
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
    <Select
      label="Role"
      @input="(e: Event) => (form.role = (e.target as HTMLSelectElement).value)"
    >
      <Option value="dev">Developer</Option>
      <Option value="design">Designer</Option>
    </Select>
    <Checkbox
      @change="
        (e: Event) => (form.agree = (e.target as HTMLInputElement).checked)
      "
    >
      I agree to the terms
    </Checkbox>
    <Button variant="brand" type="submit" :loading="loading">Submit</Button>
  </form>
</template>
```

## Closing a Dialog or Drawer

Close through the `open` state; Web Awesome fires `wa-hide` on the way. Do not cancel it with `event.preventDefault()` in Vue: the wrapper sets the bound value to `false` before it emits `wa-hide`, so the state would say closed while the dialog stays open. The wrapper exposes no close method: `show()` and `requestClose()` are private in Web Awesome, and the component ref gives only `element`.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, Dialog } from '@/components/ui';

const open = ref(false);
</script>

<template>
  <Dialog v-model:open="open" label="Title">
    Content
    <Button slot="footer" @click="open = false">Close</Button>
  </Dialog>
</template>
```

## Dropdown Select Handler

```vue
<script setup lang="ts">
import { Dropdown, DropdownItem, Button } from '@/components/ui';
import type { WaSelectEvent } from '@awesome.me/webawesome/dist/events/select.js';
// Pro projects: '@awesome.me/webawesome-pro/dist/events/select.js'

function handleSelect(e: WaSelectEvent) {
  const value = e.detail.item.getAttribute('value');
  console.log('Selected:', value);
}
</script>

<template>
  <Dropdown @wa-select="handleSelect">
    <Button slot="trigger" with-caret>Actions</Button>
    <DropdownItem value="edit">Edit</DropdownItem>
    <DropdownItem value="delete" variant="danger">Delete</DropdownItem>
  </Dropdown>
</template>
```

## Tab Change Handler

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Tab, TabGroup, TabPanel } from '@/components/ui';
import type { WaTabShowEvent } from '@awesome.me/webawesome/dist/events/tab-show.js';
// Pro projects: '@awesome.me/webawesome-pro/dist/events/tab-show.js'

const activeTab = ref('general');

function handleTabShow(e: WaTabShowEvent) {
  activeTab.value = e.detail.name;
}
</script>

<template>
  <TabGroup @wa-tab-show="handleTabShow">
    <Tab slot="nav" panel="general">General</Tab>
    <Tab slot="nav" panel="advanced">Advanced</Tab>
    <TabPanel name="general">General content</TabPanel>
    <TabPanel name="advanced">Advanced content</TabPanel>
  </TabGroup>
</template>
```

## defineExpose for Wrapper Components

When wrapping Kigumi components in custom composables:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Dialog } from '@/components/ui';

const open = ref(false);

function show() {
  open.value = true;
}
function hide() {
  open.value = false;
}

defineExpose({ show, hide });
</script>

<template>
  <Dialog :open="open" label="Wrapped Dialog" @wa-hide="hide">
    <slot />
  </Dialog>
</template>
```

## Event Pattern Summary

| Need               | Vue Syntax                                                             |
| ------------------ | ---------------------------------------------------------------------- |
| Text input value   | `@input="(e: Event) => val = (e.target as HTMLInputElement).value"`    |
| Checkbox checked   | `@change="(e: Event) => val = (e.target as HTMLInputElement).checked"` |
| Select value       | `@input="(e: Event) => val = (e.target as HTMLSelectElement).value"`   |
| Dialog open/close  | `:open="open" @wa-hide="open = false"`                                 |
| Dropdown selection | `@wa-select="(e) => handle(e.detail.item)"`                            |
| Tab change         | `@wa-tab-show="(e) => tab = e.detail.name"`                            |
