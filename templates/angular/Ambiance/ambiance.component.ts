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
import type WaElement from '@awesome.me/webawesome/dist/components/ambiance/ambiance.js';
import type { WaErrorEvent } from '@awesome.me/webawesome/dist/events/error.js';
import type { WaLoadEvent } from '@awesome.me/webawesome/dist/events/load.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/ambiance/ambiance.js'));
}

/**
 * Takes colors from an image inside it and hands them to its content as CSS custom properties
 *
 * @see https://webawesome.com/docs/components/ambiance
 */
@Component({
  selector: 'k-ambiance',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-ambiance #element [attr.recolor]="recolor">
      <ng-content />
    </wa-ambiance>
  `,
  styleUrl: './ambiance.component.css',
})
export class AmbianceComponent implements AfterViewInit, OnDestroy {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Set to brand to give brand components, links and focus rings inside the image's accent color */
  @Input() recolor?: 'brand';

  @Output() load = new EventEmitter<WaLoadEvent>();
  @Output() error = new EventEmitter<WaErrorEvent>();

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

    const handleLoad = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.load.emit(e as WaLoadEvent);
    };
    el.addEventListener('wa-load', handleLoad);
    this.cleanups.push(() => el.removeEventListener('wa-load', handleLoad));
    const handleError = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.error.emit(e as WaErrorEvent);
    };
    el.addEventListener('wa-error', handleError);
    this.cleanups.push(() => el.removeEventListener('wa-error', handleError));
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }
}
