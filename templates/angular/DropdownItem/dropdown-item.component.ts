import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  ChangeDetectorRef,
  AfterViewInit,
  inject,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import type WaElement from '@awesome.me/webawesome/dist/components/dropdown-item/dropdown-item.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/dropdown-item/dropdown-item.js'));
}

/**
 * Dropdown items are used inside dropdowns to represent individual menu items
 *
 * @see https://webawesome.com/docs/components/dropdown-item
 *
 * @remarks Inside `<k-dropdown>`, write `<wa-dropdown-item>` with this component imported. The `<k-dropdown-item>` tag is deprecated, because its parent does not recognise it, and is removed in the next major.
 */
@Component({
  selector: 'k-dropdown-item, wa-dropdown-item:not([data-kigumi])',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.type]': "hostAttribute('type', type)",
    '[attr.checked]': "hostAttribute('checked', checked || null)",
    '[attr.value]': "hostAttribute('value', value)",
    '[attr.disabled]': "hostAttribute('disabled', disabled || null)",
    '[attr.loading]': "hostAttribute('loading', loading || null)",
    '[attr.variant]': "hostAttribute('variant', variant)",
    '[attr.href]': "hostAttribute('href', href)",
    '[attr.target]': "hostAttribute('target', target)",
    '[attr.rel]': "hostAttribute('rel', rel)",
    '[attr.download]': "hostAttribute('download', download)",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (isElement) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <wa-dropdown-item
        #element
        data-kigumi
        [attr.type]="type"
        [attr.checked]="checked || null"
        [attr.value]="value"
        [attr.disabled]="disabled || null"
        [attr.loading]="loading || null"
        [attr.variant]="variant"
        [attr.href]="href"
        [attr.target]="target"
        [attr.rel]="rel"
        [attr.download]="download"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </wa-dropdown-item>
    }
  `,
  styleUrl: './dropdown-item.component.css',
})
export class DropdownItemComponent implements AfterViewInit, OnDestroy {
  private hostRef = inject(ElementRef<HTMLElement>);
  private changeDetector = inject(ChangeDetectorRef);
  /** Whether the consumer wrote `<wa-dropdown-item>`, so this host is the element. */
  protected isElement =
    this.hostRef.nativeElement.localName === 'wa-dropdown-item';
  @ViewChild('element') private innerRef?: ElementRef<WaElement>;
  /** The `wa-dropdown-item` element, on either tag. */
  get elementRef(): ElementRef<WaElement> {
    if (this.isElement) return this.hostRef;
    // Read before the first change detection: render the element now
    if (!this.innerRef) this.changeDetector.detectChanges();
    return this.innerRef ?? this.hostRef;
  }

  /** The type of menu item */
  @Input() type?: 'normal' | 'checkbox';
  /** Draws the item in a checked state (checkbox type) */
  @Input() checked?: boolean;
  /** A unique value for the menu item */
  @Input() value?: string;
  /** Disables the menu item */
  @Input() disabled?: boolean;
  /**
   * Has no effect: wa-dropdown-item does not declare it
   *
   * @deprecated Dropdown items have no loading state, so remove this prop. Removed in the next major.
   */
  @Input() loading?: boolean;
  /** The dropdown item variant */
  @Input() variant?: 'default' | 'danger';
  /** When set, selecting the item navigates to this URL */
  @Input() href?: string;
  /** Tells the browser where to open the link (when href is set) */
  @Input() target?: '_blank' | '_parent' | '_self' | '_top';
  /** The rel attribute on the underlying link (when href is set) */
  @Input() rel?: string;
  /** Download filename (when href is set) */
  @Input() download?: string;

  @Output() blur = new EventEmitter<FocusEvent>();
  @Output() focus = new EventEmitter<FocusEvent>();

  private cleanups: (() => void)[] = [];

  /** On `<k-dropdown-item>`, what the consumer wrote there stays as it is. */
  protected hostAttribute(name: string, value: unknown): unknown {
    return this.isElement
      ? value
      : this.hostRef.nativeElement.getAttribute(name);
  }

  ngAfterViewInit(): void {
    ensureLoaded();
    const el = this.elementRef.nativeElement;

    if (!this.isElement) {
      // Forward host attributes to inner wa-* element
      const host = this.hostRef.nativeElement;
      const hostStyle = host.getAttribute('style');
      if (hostStyle) {
        el.setAttribute('style', hostStyle);
        host.removeAttribute('style');
      }
      // When slotted, override display:contents so ::slotted() margins apply
      if (host.hasAttribute('slot')) {
        host.style.display = 'inline';
      }
    }

    // On <wa-dropdown-item> Angular already calls these handlers for the DOM event
    if (!this.isElement) {
      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        this.blur.emit(e as FocusEvent);
      };
      el.addEventListener('focusout', handleBlur);
      this.cleanups.push(() => el.removeEventListener('focusout', handleBlur));
      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        this.focus.emit(e as FocusEvent);
      };
      el.addEventListener('focusin', handleFocus);
      this.cleanups.push(() => el.removeEventListener('focusin', handleFocus));
    }
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  openSubmenu(): void {
    (
      this.elementRef.nativeElement as unknown as { openSubmenu: () => void }
    ).openSubmenu();
  }
  closeSubmenu(): void {
    (
      this.elementRef.nativeElement as unknown as { closeSubmenu: () => void }
    ).closeSubmenu();
  }
}
