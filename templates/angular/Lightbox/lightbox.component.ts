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
import type WaElement from '@awesome.me/webawesome/dist/components/lightbox/lightbox.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaItemChangeEvent } from '@awesome.me/webawesome/dist/events/item-change.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/lightbox/lightbox.js'));
}

/**
 * Shows the images and videos of a gallery one at a time, full screen, with captions and zoom
 *
 * @see https://webawesome.com/docs/components/lightbox
 */
@Component({
  selector: 'k-lightbox',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-lightbox
      #element
      [attr.open]="open || null"
      [attr.index]="index"
      [attr.label]="label"
      [attr.loop]="loop || null"
      [attr.with-thumbnails]="withThumbnails || null"
      [attr.without-navigation]="withoutNavigation || null"
      [attr.without-counter]="withoutCounter || null"
      [attr.without-zoom]="withoutZoom || null"
    >
      <ng-content />
    </wa-lightbox>
  `,
  styleUrl: './lightbox.component.css',
})
export class LightboxComponent implements AfterViewInit, OnDestroy {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Whether the viewer is showing */
  @Input() open?: boolean;
  /** Position of the item to show, counted from 0; set it before opening to pick the first one */
  @Input() index?: number;
  /** Accessible name of the viewer, such as the name of the gallery */
  @Input() label?: string;
  /** Continues with the first item after the last one, and the other way round */
  @Input() loop?: boolean;
  /** Adds a row of thumbnails to jump to any item */
  @Input() withThumbnails?: boolean;
  /** Leaves out the previous and next buttons; swiping and arrow keys stay available */
  @Input() withoutNavigation?: boolean;
  /** Leaves out the position display, such as 3 of 12 */
  @Input() withoutCounter?: boolean;
  /** Turns zooming off, including its button */
  @Input() withoutZoom?: boolean;

  @Output() show = new EventEmitter<WaShowEvent>();
  @Output() afterShow = new EventEmitter<WaAfterShowEvent>();
  @Output() hide = new EventEmitter<WaHideEvent>();
  @Output() afterHide = new EventEmitter<WaAfterHideEvent>();
  @Output() itemChange = new EventEmitter<WaItemChangeEvent>();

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
    const handleItemChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.itemChange.emit(e as WaItemChangeEvent);
    };
    el.addEventListener('wa-item-change', handleItemChange);
    this.cleanups.push(() =>
      el.removeEventListener('wa-item-change', handleItemChange)
    );
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  next(): void {
    (this.elementRef.nativeElement as unknown as { next: () => void }).next();
  }
  previous(): void {
    (
      this.elementRef.nativeElement as unknown as { previous: () => void }
    ).previous();
  }
  zoomIn(): void {
    (
      this.elementRef.nativeElement as unknown as { zoomIn: () => void }
    ).zoomIn();
  }
  zoomOut(): void {
    (
      this.elementRef.nativeElement as unknown as { zoomOut: () => void }
    ).zoomOut();
  }
}
