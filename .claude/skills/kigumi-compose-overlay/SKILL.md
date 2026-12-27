---
name: kigumi-compose-overlay
description: >
  Build overlay interactions including confirmation dialogs, form dialogs,
  side panels, dropdown menus, tooltips, popovers, toast notifications, and
  lightbox galleries.
  Use when the user asks to create a modal, dialog, drawer, dropdown menu,
  context menu, popover, tooltip, notification toast, image gallery or
  lightbox, or any UI that appears above the main content.
user-invocable: true
allowed-tools: Read, Glob, Bash
---

# Compose Overlay Interactions

Build production-ready overlay UIs: Dialog, Drawer, Dropdown, Tooltip, Popover, Toast, Lightbox.

## When to Use

- **Modal / confirmation dialog** (delete confirmation, discard changes)
- **Form dialog** (edit profile, create entity)
- **Side panel / drawer** (detail view, filters)
- **Dropdown menu** (actions, context menu)
- **Tooltip** (icon hint, keyboard shortcut)
- **Popover** (filter panel, settings)
- **Toast notification** (success, error, warning)
- **Lightbox** (image and video gallery, full screen)

## Prerequisites

1. **Install overlay components BEFORE generating code.** Never use raw `<wa-dialog>` or `<wa-drawer>`. In Angular, `<wa-dropdown-item>` and `<wa-toast-item>` are the Kigumi components' own tags ([why](../kigumi-angular/SKILL.md#direct-children-keep-their-wa--tag)).
2. Check installed components via `ls {componentsDir}/` and install missing ones.

## Critical Rules

1. **Overlays emit Web Awesome events (`wa-show`, `wa-hide`), NOT native DOM events.** Handlers receive the event class (`WaShowEvent`, `WaHideEvent`), which extends `Event`, not `CustomEvent`: never annotate `(e: CustomEvent)`. Leave inline handlers unannotated, and read any payload from `e.detail` (Dropdown `wa-select`: `e.detail.item`).
2. **Close Dialog and Drawer through `open`, never a method.** Set the bound state to `false`, or give a button `data-dialog="close"` (Drawer: `data-drawer="close"`). Both fire the cancelable `wa-hide`. Their `show()` and `requestClose()` are private in Web Awesome, so Kigumi wrappers expose neither.
3. **Always provide `label` prop** on Dialog and Drawer for accessibility.
4. **Focus trap is automatic.** No manual focus management needed.
5. **Controlled `open` pattern:** React: `open={state}` + `onHide`. Vue: `v-model:open`.
6. **React: `className`. Vue/Angular: `class`.** All on HTML elements and Kigumi wrappers.
7. **Vue slots:** Use `slot="footer"` attribute on child elements, NOT `<template #footer>`. Kigumi Vue wrappers pass content through to the web component's shadow DOM slots.
8. **Icon + text in `.wa-cluster`:** Add `flex: 1; min-width: 0` to the text element to prevent wrapping.

### Closing Pattern

Setting `open` to `false` does not close the dialog at once: Web Awesome fires the cancelable `wa-hide` first, so an "unsaved changes" check can call `event.preventDefault()` and keep it open. ESC, the backdrop and a `data-dialog="close"` button go through the same event. `onHide` keeps the state in step whichever way the close started:

```tsx
const [open, setOpen] = useState(false);

<Dialog open={open} label="Title" onHide={() => setOpen(false)}>
  <div slot="footer" className="wa-cluster wa-justify-content-end wa-gap-s">
    <Button onClick={() => setOpen(false)}>Cancel</Button>
    {/* Or, with no handler of its own: <Button data-dialog="close">Cancel</Button> */}
  </div>
</Dialog>;
```

Never call `dialogRef.current?.requestClose()` or `.hide()`: the wrapper's ref exposes only `element`, and the element's methods are private.

An `onHide` that cancels the close with `event.preventDefault()` must not also set the state to `false`: decide first, then either cancel or close. In Vue, do not cancel `wa-hide` at all: the wrapper sets `v-model:open` to `false` before it emits the event.

## Overlay Selection

| Use Case                     | Component                       | Install                                 |
| ---------------------------- | ------------------------------- | --------------------------------------- |
| Focused task / decision      | **Dialog**                      | `npx kigumi add dialog`                 |
| Form in modal                | **Dialog** + form controls      | `npx kigumi add dialog input button`    |
| Detail panel / sidebar       | **Drawer**                      | `npx kigumi add drawer`                 |
| Actions menu                 | **Dropdown** + **DropdownItem** | `npx kigumi add dropdown dropdown-item` |
| Brief hint on hover          | **Tooltip**                     | `npx kigumi add tooltip`                |
| Interactive floating content | **Popover**                     | `npx kigumi add popover`                |
| Transient notification       | **Toast**                       | `npx kigumi add toast`                  |
| Images or videos full screen | **Lightbox** + **LightboxItem** | `npx kigumi add lightbox lightbox-item` |

## Decision Tree

```
User needs overlay
|
+-- Requires user decision? --> Confirmation Dialog (A)
+-- Requires form input? --> Form Dialog (B)
+-- Shows detail/supplementary? --> Side Panel / Drawer (C)
+-- List of actions? --> Dropdown Menu (D)
+-- Brief non-interactive hint? --> Tooltip (E)
+-- Interactive floating content? --> Popover (F)
+-- Transient status feedback? --> Toast (G)
+-- Gallery of images or videos? --> Lightbox (below)
```

## Lightbox

Experimental: Web Awesome may still change it in a minor release. Each item wraps its thumbnail, and a click on it opens the viewer without any code of yours:

```tsx
<Lightbox label="Harbour photos" with-thumbnails>
  <LightboxItem src="/dawn.jpg" caption="Dawn">
    <img src="/dawn-small.jpg" alt="Boats at dawn" />
  </LightboxItem>
  <LightboxItem type="video" src="/tour.mp4" caption="Tour">
    <img src="/tour-poster.jpg" alt="Play the harbour tour" />
  </LightboxItem>
</Lightbox>
```

- **From code:** `open` and `index` (from 0) as state, plus the methods `next()`, `previous()`, `zoomIn()` and `zoomOut()` on the ref. Because a thumbnail opens the viewer too, set `open` in `onShow` as well as in `onHide`. Vue: `v-model:open`. Angular: `[open]`, `(show)`, `(hide)`.
- **Item changes:** `onItemChange` (Vue `@wa-item-change`, Angular `(itemChange)`), with `e.detail.index` and `e.detail.item`. When `index` is state, write `e.detail.index` back to it here: otherwise reopening at the same `index` shows the item the user last swiped to.
- **Buttons and icons:** a `Button` in slot `actions` joins the toolbar. The page behind an open viewer cannot be clicked, so your own controls belong there. Slots `close-icon`, `previous-icon`, `next-icon`, `zoom-in-icon` and `zoom-out-icon` replace the icons.
- **Your own content** instead of an image: a `<template>` inside the item. Angular takes it as written. React and Vue put a template's children where the browser does not look for them, so pass HTML: `<template dangerouslySetInnerHTML={{ __html: html }} />` in React, `<component :is="'template'" v-html="html" />` in Vue. Never build that HTML from user input.
- **Angular:** the items are `<k-lightbox-item>`, as usual.

## Framework Adaptation

**React:** `useState` for open, `onHide={() => setOpen(false)}`
**Vue:** `v-model:open` (recommended) or `ref(false)` + `@wa-hide="open = false"`
**Angular:** class property for open, `(hide)="open = false"`. Use `[open]="open"` for controlled state. Dialog, Drawer and Dropdown emit `(show)` and `(hide)`; Popover and Tooltip have public `show()`/`hide()` methods, so theirs are `(showEvent)` and `(hideEvent)`. If `framework: "angular"`, use patterns from `references/overlay-patterns-angular.md`.

```vue
<!-- Vue: preferred pattern with v-model -->
<Dialog v-model:open="dialogOpen" label="Title">
  <p>Content</p>
  <div slot="footer">
    <Button @click="dialogOpen = false">Close</Button>
  </div>
</Dialog>
```

## Accessibility

- [ ] Dialog/Drawer has `label` prop
- [ ] Icon-only trigger buttons have `aria-label`
- [ ] Danger actions use `variant="danger"`
- [ ] Forms inside dialogs have `label` on every input

## Related Skills

- **compose-form** -- for form-in-dialog patterns (validation, multi-step wizards inside overlays)
- **compose-layout** -- for side panel layouts (drawer as persistent navigation, app shell with drawer)
- **compose-data** -- for detail drawers (data tables that open row details in a Drawer)

## References

- [React API Surface](../shared/react-api-surface.md) / [Vue API Surface](../shared/vue-api-surface.md) / [Angular API Surface](../shared/angular-api-surface.md) -- component props, events, slots, CSS parts
- [Overlay Patterns](references/overlay-patterns.md) -- 7 patterns with React + Vue
- [Overlay Patterns Angular](references/overlay-patterns-angular.md) -- 7 patterns as Angular standalone components
- [State Management](references/overlay-state-management.md) -- controlled pattern, event lifecycle, focus
