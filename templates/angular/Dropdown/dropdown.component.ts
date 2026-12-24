import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  AfterViewInit,
  inject,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
} from '@angular/core';
import type WaElement from '@awesome.me/webawesome/dist/components/dropdown/dropdown.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaSelectEvent } from '@awesome.me/webawesome/dist/events/select.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/dropdown/dropdown.js'));
}

/**
 * Dropdowns expose additional content that pops up when the user interacts with a trigger
 *
 * @see https://webawesome.com/docs/components/dropdown
 */
@Component({
  selector: 'k-dropdown',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-dropdown
      #element
      [attr.open]="open || null"
      [attr.placement]="placement"
      [attr.disabled]="disabled || null"
      [attr.stay-open-on-select]="stayOpenOnSelect || null"
      [attr.distance]="distance"
      [attr.skidding]="skidding"
      [attr.hoist]="hoist || null"
      [attr.size]="size"
    >
      <ng-content />
    </wa-dropdown>
  `,
  styleUrl: './dropdown.component.css',
})
export class DropdownComponent implements AfterViewInit, OnDestroy {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Indicates whether the dropdown is open */
  @Input() open?: boolean;
  /** Preferred placement of the dropdown panel */
  @Input() placement?:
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
  /**
   * Has no effect: wa-dropdown does not declare it
   *
   * @deprecated Disable the trigger button instead. Removed in the next major.
   */
  @Input() disabled?: boolean;
  /**
   * Has no effect: wa-dropdown does not declare it
   *
   * @deprecated Call preventDefault() on the select event to keep the dropdown open. Removed in the next major.
   */
  @Input() stayOpenOnSelect?: boolean;
  /** Distance from the panel to the trigger */
  @Input() distance?: number;
  /** Offset along the trigger */
  @Input() skidding?: number;
  /**
   * Has no effect: wa-dropdown does not declare it
   *
   * @deprecated The panel already renders in the top layer, where no ancestor can clip it, so remove this prop. Removed in the next major.
   */
  @Input() hoist?: boolean;
  /**
   * Dropdown size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  @Input() size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  @Output() show = new EventEmitter<WaShowEvent>();
  @Output() afterShow = new EventEmitter<WaAfterShowEvent>();
  @Output() hide = new EventEmitter<WaHideEvent>();
  @Output() afterHide = new EventEmitter<WaAfterHideEvent>();
  @Output() select = new EventEmitter<WaSelectEvent>();

  private cleanups: (() => void)[] = [];

  ngAfterViewInit(): void {
    ensureLoaded();
    const el = this.elementRef.nativeElement;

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

    const handleShow = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.show.emit(e as WaShowEvent);
    };
    el.addEventListener('wa-show', handleShow);
    this.cleanups.push(() => el.removeEventListener('wa-show', handleShow));
    const handleAfterShow = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.afterShow.emit(e as WaAfterShowEvent);
    };
    el.addEventListener('wa-after-show', handleAfterShow);
    this.cleanups.push(() =>
      el.removeEventListener('wa-after-show', handleAfterShow)
    );
    const handleHide = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.hide.emit(e as WaHideEvent);
    };
    el.addEventListener('wa-hide', handleHide);
    this.cleanups.push(() => el.removeEventListener('wa-hide', handleHide));
    const handleAfterHide = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.afterHide.emit(e as WaAfterHideEvent);
    };
    el.addEventListener('wa-after-hide', handleAfterHide);
    this.cleanups.push(() =>
      el.removeEventListener('wa-after-hide', handleAfterHide)
    );
    const handleSelect = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.select.emit(e as WaSelectEvent);
    };
    el.addEventListener('wa-select', handleSelect);
    this.cleanups.push(() => el.removeEventListener('wa-select', handleSelect));
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }
}
