import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  AfterViewInit,
  inject,
  Input,
} from '@angular/core';
import type WaElement from '@awesome.me/webawesome/dist/components/timeline-item/timeline-item.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/timeline-item/timeline-item.js'));
}

/**
 * One event of a timeline, with a marker, its content and an optional opposite side
 *
 * @see https://webawesome.com/docs/components/timeline-item
 *
 * @remarks Inside `<k-timeline>`, write `<wa-timeline-item>` with this component imported.
 */
@Component({
  selector: 'wa-timeline-item',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.variant]': 'variant',
  },
  template: ` <ng-content /> `,
  styleUrl: './timeline-item.component.css',
})
export class TimelineItemComponent implements AfterViewInit {
  elementRef = inject<ElementRef<WaElement>>(ElementRef);

  /** Semantic color of the marker; add an icon or text, since color alone carries no meaning */
  @Input() variant?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

  ngAfterViewInit(): void {
    ensureLoaded();
  }
}
