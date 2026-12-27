import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  AfterViewInit,
  inject,
  Input,
} from '@angular/core';
import type WaElement from '@awesome.me/webawesome/dist/components/timeline/timeline.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/timeline/timeline.js'));
}

/**
 * Lists events in the order they happened, along a line
 *
 * @see https://webawesome.com/docs/components/timeline
 */
@Component({
  selector: 'k-timeline',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-timeline
      #element
      [attr.orientation]="orientation"
      [attr.marker-placement]="markerPlacement"
      [attr.marker-alignment]="markerAlignment"
      [attr.label]="label"
    >
      <ng-content />
    </wa-timeline>
  `,
  styleUrl: './timeline.component.css',
})
export class TimelineComponent implements AfterViewInit {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Direction of the line; auto runs in a row where the items fit and in a column where they do not */
  @Input() orientation?: 'horizontal' | 'vertical' | 'auto';
  /** Side of the content the markers are on; alternate switches from item to item. Column layout only */
  @Input() markerPlacement?: 'start' | 'end' | 'alternate';
  /** Puts the marker at the first line of its item or at the middle of it. Column layout only */
  @Input() markerAlignment?: 'start' | 'center';
  /** Accessible name of the timeline; worth setting when a page has several */
  @Input() label?: string;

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
  }
}
