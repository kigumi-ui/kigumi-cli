import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  ChangeDetectorRef,
  AfterViewInit,
  inject,
  Input,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import type WaElement from '@awesome.me/webawesome/dist/components/breadcrumb-item/breadcrumb-item.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/breadcrumb-item/breadcrumb-item.js'));
}

/**
 * Breadcrumb Items are used inside breadcrumbs to represent different links
 *
 * @see https://webawesome.com/docs/components/breadcrumb-item
 *
 * @remarks Inside `<k-breadcrumb>`, write `<wa-breadcrumb-item>` with this component imported. The `<k-breadcrumb-item>` tag is deprecated, because its parent does not recognise it, and is removed in the next major.
 */
@Component({
  selector: 'k-breadcrumb-item, wa-breadcrumb-item:not([data-kigumi])',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.href]': "hostAttribute('href', href)",
    '[attr.target]': "hostAttribute('target', target)",
    '[attr.rel]': "hostAttribute('rel', rel)",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (isElement) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <wa-breadcrumb-item
        #element
        data-kigumi
        [attr.href]="href"
        [attr.target]="target"
        [attr.rel]="rel"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </wa-breadcrumb-item>
    }
  `,
  styleUrl: './breadcrumb-item.component.css',
})
export class BreadcrumbItemComponent implements AfterViewInit {
  private hostRef = inject(ElementRef<HTMLElement>);
  private changeDetector = inject(ChangeDetectorRef);
  /** Whether the consumer wrote `<wa-breadcrumb-item>`, so this host is the element. */
  protected isElement =
    this.hostRef.nativeElement.localName === 'wa-breadcrumb-item';
  @ViewChild('element') private innerRef?: ElementRef<WaElement>;
  /** The `wa-breadcrumb-item` element, on either tag. */
  get elementRef(): ElementRef<WaElement> {
    if (this.isElement) return this.hostRef;
    // Read before the first change detection: render the element now
    if (!this.innerRef) this.changeDetector.detectChanges();
    return this.innerRef ?? this.hostRef;
  }

  /** Optional URL to direct the user to when activated */
  @Input() href?: string;
  /** Tells the browser where to open the link */
  @Input() target?: '_blank' | '_parent' | '_self' | '_top';
  /** The rel attribute to use on the link */
  @Input() rel?: string;

  /** On `<k-breadcrumb-item>`, what the consumer wrote there stays as it is. */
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
  }
}
