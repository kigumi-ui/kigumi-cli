# Overlay Patterns -- Angular

Angular standalone component versions of overlay patterns.
Overlays emit `@Output()` events: Dialog, Drawer and Dropdown emit `(show)`, `(hide)`, `(afterShow)`, `(afterHide)`. Popover and Tooltip have public `show()` and `hide()` methods, so their outputs are `(showEvent)` and `(hideEvent)`, with `(afterShow)` and `(afterHide)` unchanged.
Close by setting the bound `open` property to `false`, or with a `data-dialog="close"` button; both fire the cancelable `(hide)`. Dialog and Drawer expose no close method.

## A: Confirmation Dialog

**Components:** `npx kigumi add dialog button`

```typescript
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ButtonComponent } from '@/components/ui/Button/button.component';
import { DialogComponent } from '@/components/ui/Dialog/dialog.component';

@Component({
  selector: 'app-confirm-example',
  standalone: true,
  imports: [ButtonComponent, DialogComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <k-button variant="danger" (click)="open = true">Delete Item</k-button>

    <k-dialog [open]="open" label="Delete Item" (hide)="open = false">
      <p>Are you sure? This action cannot be undone.</p>
      <div slot="footer" class="wa-cluster wa-justify-content-end wa-gap-s">
        <k-button variant="neutral" (click)="open = false">Cancel</k-button>
        <k-button
          variant="danger"
          [loading]="loading"
          (click)="handleConfirm()"
        >
          Delete
        </k-button>
      </div>
    </k-dialog>
  `,
})
export class ConfirmExampleComponent {
  open = false;
  loading = false;

  async handleConfirm() {
    this.loading = true;
    await this.deleteItem();
    this.loading = false;
    this.open = false;
  }

  private async deleteItem() {
    await fetch('/api/items/1', { method: 'DELETE' });
  }
}
```

**Key points:**

- `(hide)="open = false"` handles ESC, backdrop click and `data-dialog="close"` buttons
- `[open]="open"` is the controlled pattern (class property, not useState/ref)
- Use `(hide)` not `(onHide)` or `(waHide)` -- on Dialog and Drawer `wa-hide` maps to `(hide)` (no collision); on Popover and Tooltip it is `(hideEvent)`

---

## B: Form Dialog

**Components:** `npx kigumi add dialog input button callout`

```typescript
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ButtonComponent } from '@/components/ui/Button/button.component';
import { CalloutComponent } from '@/components/ui/Callout/callout.component';
import { DialogComponent } from '@/components/ui/Dialog/dialog.component';
import { InputComponent } from '@/components/ui/Input/input.component';

@Component({
  selector: 'app-create-item-dialog',
  standalone: true,
  imports: [ButtonComponent, CalloutComponent, DialogComponent, InputComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <k-button variant="brand" (click)="open = true">Create Item</k-button>

    <k-dialog [open]="open" label="Create New Item" (hide)="open = false">
      <form
        id="create-item"
        class="wa-stack wa-gap-m"
        (submit)="handleSubmit($event)"
      >
        @if (error) {
          <k-callout variant="danger">{{ error }}</k-callout>
        }
        <k-input label="Name" name="name" [required]="true" />
        <k-input label="Description" name="description" />
      </form>
      <div slot="footer" class="wa-cluster wa-justify-content-end wa-gap-s">
        <k-button variant="neutral" (click)="open = false">Cancel</k-button>
        <k-button
          variant="brand"
          type="submit"
          form="create-item"
          [loading]="loading"
        >
          Create
        </k-button>
      </div>
    </k-dialog>
  `,
})
export class CreateItemDialogComponent {
  open = false;
  loading = false;
  error = '';

  async handleSubmit(e: Event) {
    e.preventDefault();
    this.loading = true;
    this.error = '';
    try {
      await fetch('/api/items', {
        method: 'POST',
        body: new FormData(e.target as HTMLFormElement),
      });
      this.open = false;
    } catch {
      this.error = 'Failed to create item.';
    } finally {
      this.loading = false;
    }
  }
}
```

**Tip:** The `form="create-item"` attribute on the submit button connects it to the form inside the dialog body. This allows the button to live in the footer slot while submitting the form.

---

## C: Side Panel (Drawer)

**Components:** `npx kigumi add drawer button`

```typescript
import { Component, CUSTOM_ELEMENTS_SCHEMA, Input } from '@angular/core';
import { ButtonComponent } from '@/components/ui/Button/button.component';
import { DrawerComponent } from '@/components/ui/Drawer/drawer.component';

@Component({
  selector: 'app-detail-panel',
  standalone: true,
  imports: [ButtonComponent, DrawerComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <k-drawer
      [open]="!!item"
      label="Item Details"
      placement="end"
      (hide)="onClose()"
    >
      <div class="wa-stack wa-gap-m">
        @for (entry of itemEntries; track entry[0]) {
          <div>
            <small style="color: var(--wa-color-text-quiet)">{{
              entry[0]
            }}</small>
            <div>{{ entry[1] }}</div>
          </div>
        }
      </div>
      <div slot="footer" class="wa-cluster wa-justify-content-end wa-gap-s">
        <k-button variant="neutral" (click)="onClose()">Close</k-button>
        <k-button variant="brand">Edit</k-button>
      </div>
    </k-drawer>
  `,
})
export class DetailPanelComponent {
  @Input() item: Record<string, string> | null = null;

  get itemEntries(): [string, string][] {
    return this.item ? Object.entries(this.item) : [];
  }

  onClose() {
    this.item = null;
  }
}
```

---

## D: Dropdown Menu

**Components:** `npx kigumi add dropdown dropdown-item button icon divider`

### Basic Actions Menu

```typescript
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  Output,
  EventEmitter,
} from '@angular/core';
import { ButtonComponent } from '@/components/ui/Button/button.component';
import { DividerComponent } from '@/components/ui/Divider/divider.component';
import { DropdownComponent } from '@/components/ui/Dropdown/dropdown.component';
import { DropdownItemComponent } from '@/components/ui/DropdownItem/dropdown-item.component';
import { IconComponent } from '@/components/ui/Icon/icon.component';
import type { WaSelectEvent } from '@awesome.me/webawesome/dist/events/select.js';
// Pro projects: '@awesome.me/webawesome-pro/dist/events/select.js'

@Component({
  selector: 'app-actions-menu',
  standalone: true,
  imports: [
    ButtonComponent,
    DividerComponent,
    DropdownComponent,
    DropdownItemComponent,
    IconComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <k-dropdown (select)="handleSelect($event)">
      <k-button slot="trigger" variant="neutral" [withCaret]="true">
        <k-icon slot="start" name="ellipsis-vertical" />
        Actions
      </k-button>
      <wa-dropdown-item value="edit">
        <k-icon slot="icon" name="pen" />Edit
      </wa-dropdown-item>
      <wa-dropdown-item value="duplicate">
        <k-icon slot="icon" name="copy" />Duplicate
      </wa-dropdown-item>
      <k-divider />
      <wa-dropdown-item value="delete" variant="danger">
        <k-icon slot="icon" name="trash" />Delete
      </wa-dropdown-item>
    </k-dropdown>
  `,
})
export class ActionsMenuComponent {
  @Output() action = new EventEmitter<string>();

  handleSelect(e: WaSelectEvent) {
    this.action.emit(e.detail.item.getAttribute('value') || '');
  }
}
```

### Dropdown in an overflow container

A Dropdown inside a Card, Dialog, Drawer, table cell or any container with `overflow: hidden` needs no extra prop: its panel renders in the top layer, so no ancestor clips it.

---

## E: Tooltip

**Components:** `npx kigumi add tooltip button icon`

```html
<k-button id="copy-btn" variant="neutral" aria-label="Copy">
  <k-icon name="copy" />
</k-button>
<k-tooltip for="copy-btn" placement="top"> Copy to clipboard </k-tooltip>
```

Tooltip uses the `for` attribute to target an element by ID. No event binding needed.

---

## F: Popover

**Components:** `npx kigumi add popover button icon input checkbox`

Popover has no trigger slot. Its content is the panel. The trigger sits outside `k-popover` inside an element with an `id`, and `for` names that id. A click on the trigger opens and closes the popover.

Put the `id` on a wrapper, not on `k-button`. The `k-button` host is `display: contents` and has no box, so a popover anchored to it opens in the corner of the page.

On Escape the popover returns focus to its anchor, and a `span` cannot take focus. Without the `(keydown.escape)` handler, focus falls to the page body. The handler hands focus back to the button.

### Basic Filter Panel

```html
<span id="filters-trigger" style="display: inline-block">
  <k-button #filtersButton variant="neutral">
    <k-icon slot="start" name="filter" />Filters
  </k-button>
</span>
<k-popover
  for="filters-trigger"
  placement="bottom-start"
  (keydown.escape)="filtersButton.focus()"
>
  <div
    class="wa-stack wa-gap-s"
    style="padding: var(--wa-space-m); min-width: 200px"
  >
    <k-input label="Search" type="search" size="s" />
    <k-checkbox>Active only</k-checkbox>
    <k-button variant="brand" size="s" style="width: 100%">Apply</k-button>
  </div>
</k-popover>
```

### Key Props

| Prop            | Default | Description                                                           |
| --------------- | ------- | --------------------------------------------------------------------- |
| `for`           | -       | `id` of the element wrapping the trigger. Required                    |
| `placement`     | `top`   | Position: `top`, `bottom`, `left`, `right` + `-start`/`-end` variants |
| `without-arrow` | `false` | Hides the arrow pointing to the trigger                               |
| `distance`      | `8`     | Distance (px) from trigger                                            |

---

## G: Toast Notifications

**Components:** `npx kigumi add toast`

Toast is a wrapper around WA's toast utility. Usage in Angular:

```typescript
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { ButtonComponent } from '@/components/ui/Button/button.component';
import { ToastComponent } from '@/components/ui/Toast/toast.component';

@Component({
  selector: 'app-toast-example',
  standalone: true,
  imports: [ButtonComponent, ToastComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <k-button variant="brand" (click)="showToast()">Show Toast</k-button>

    <k-toast #toastEl variant="success" duration="3000">
      Item saved successfully.
    </k-toast>
  `,
})
export class ToastExampleComponent {
  @ViewChild('toastEl', { read: ElementRef }) toastRef!: ElementRef;

  showToast() {
    const el = this.toastRef.nativeElement as HTMLElement;
    // WA toast method
    (el as unknown as { toast: () => void }).toast();
  }
}
```

**Free tier alternative:** Use Callout with a timed removal:

```typescript
@Component({
  template: `
    @if (message) {
      <div style="position: fixed; bottom: var(--wa-space-l); right: var(--wa-space-l); z-index: 1000">
        <k-callout variant="success">
          {{ message }}
        </k-callout>
      </div>
    }
  `,
})
```

---

## CSS Sizing for Dialog and Drawer

### Dialog

```css
/* Set the dialog width through its custom property; it inherits into wa-dialog */
k-dialog {
  --width: 80vw;
  --show-duration: 200ms;
  --hide-duration: 200ms;
}
```

### Drawer

```css
/* Drawer size via custom property */
k-drawer {
  --size: 400px; /* width for start/end, height for top/bottom */
  --show-duration: 200ms;
  --hide-duration: 200ms;
}
```
