import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  AfterViewInit,
  inject,
  Input,
} from '@angular/core';
import type WaElement from '@awesome.me/webawesome/dist/components/lightbox-item/lightbox-item.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/lightbox-item/lightbox-item.js'));
}

/**
 * One image or video of a lightbox, wrapped around the thumbnail that opens it
 *
 * @see https://webawesome.com/docs/components/lightbox-item
 */
@Component({
  selector: 'k-lightbox-item',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-lightbox-item
      #element
      [attr.type]="type"
      [attr.src]="src"
      [attr.srcset]="srcset"
      [attr.sizes]="sizes"
      [attr.alt]="alt"
      [attr.caption]="caption"
      [attr.thumbnail]="thumbnail"
      [attr.width]="width"
      [attr.height]="height"
    >
      <ng-content />
    </wa-lightbox-item>
  `,
  styleUrl: './lightbox-item.component.css',
})
export class LightboxItemComponent implements AfterViewInit {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Whether the item is a picture or a video; a video gets a play button on its thumbnail */
  @Input() type?: 'image' | 'video';
  /** Address of the full-size file; also where the thumbnail links to without JavaScript */
  @Input() src?: string;
  /** Full-size image in several resolutions, written like the srcset of an img */
  @Input() srcset?: string;
  /** Display width that goes with srcset; worked out from the viewport and the zoom when left out */
  @Input() sizes?: string;
  /** Text alternative for the full-size media; falls back to the thumbnail's own alt */
  @Input() alt?: string;
  /** Text shown with the item in the viewer */
  @Input() caption?: string;
  /** Address of a small preview, for an item without an img inside */
  @Input() thumbnail?: string;
  /** Natural width of the full-size media in pixels; with height it reserves the space before loading */
  @Input() width?: number;
  /** Natural height of the full-size media in pixels */
  @Input() height?: number;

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

  focus(options?: FocusOptions): void {
    (
      this.elementRef.nativeElement as unknown as {
        focus: (options?: FocusOptions) => void;
      }
    ).focus(options);
  }
}
