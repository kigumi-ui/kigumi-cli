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
import type WaElement from '@awesome.me/webawesome/dist/components/accordion-item/accordion-item.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/accordion-item/accordion-item.js'));
}

/**
 * Accordion items are the individual disclosure panels placed inside an accordion
 *
 * @see https://webawesome.com/docs/components/accordion-item
 *
 * @remarks Inside `<k-accordion>`, write `<wa-accordion-item>` with this component imported. The `<k-accordion-item>` tag is deprecated, because its parent does not recognise it, and is removed in the next major.
 */
@Component({
  selector: 'k-accordion-item, wa-accordion-item:not([data-kigumi])',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.label]': "hostAttribute('label', label)",
    '[attr.expanded]': "hostAttribute('expanded', expanded || null)",
    '[attr.disabled]': "hostAttribute('disabled', disabled || null)",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (isElement) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <wa-accordion-item
        #element
        data-kigumi
        [attr.label]="label"
        [attr.expanded]="expanded || null"
        [attr.disabled]="disabled || null"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </wa-accordion-item>
    }
  `,
  styleUrl: './accordion-item.component.css',
})
export class AccordionItemComponent implements AfterViewInit {
  private hostRef = inject(ElementRef<HTMLElement>);
  private changeDetector = inject(ChangeDetectorRef);
  /** Whether the consumer wrote `<wa-accordion-item>`, so this host is the element. */
  protected isElement =
    this.hostRef.nativeElement.localName === 'wa-accordion-item';
  @ViewChild('element') private innerRef?: ElementRef<WaElement>;
  /** The `wa-accordion-item` element, on either tag. */
  get elementRef(): ElementRef<WaElement> {
    if (this.isElement) return this.hostRef;
    // Read before the first change detection: render the element now
    if (!this.innerRef) this.changeDetector.detectChanges();
    return this.innerRef ?? this.hostRef;
  }

  /** The header text. Use the `label` slot for markup-rich headers. */
  @Input() label?: string;
  /** Whether the item is expanded */
  @Input() expanded?: boolean;
  /** Whether the item is disabled and cannot be toggled */
  @Input() disabled?: boolean;

  /** On `<k-accordion-item>`, what the consumer wrote there stays as it is. */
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

  expand(): void {
    (
      this.elementRef.nativeElement as unknown as { expand: () => void }
    ).expand();
  }
  collapse(): void {
    (
      this.elementRef.nativeElement as unknown as { collapse: () => void }
    ).collapse();
  }
  toggle(): void {
    (
      this.elementRef.nativeElement as unknown as { toggle: () => void }
    ).toggle();
  }
  focus(options?: FocusOptions): void {
    (
      this.elementRef.nativeElement as unknown as {
        focus: (options?: FocusOptions) => void;
      }
    ).focus(options);
  }
}
