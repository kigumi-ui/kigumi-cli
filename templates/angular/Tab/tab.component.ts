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
import type WaElement from '@awesome.me/webawesome/dist/components/tab/tab.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tab/tab.js'));
}

/**
 * Tabs are used inside tab groups to represent selectable tabs
 *
 * @see https://webawesome.com/docs/components/tab
 *
 * @remarks Inside `<k-tab-group>`, write `<wa-tab>` with this component imported. The `<k-tab>` tag is deprecated, because its parent does not recognise it, and is removed in the next major.
 */
@Component({
  selector: 'k-tab, wa-tab:not([data-kigumi])',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.panel]': "hostAttribute('panel', panel)",
    '[attr.disabled]': "hostAttribute('disabled', disabled || null)",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (isElement) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <wa-tab
        #element
        data-kigumi
        [attr.panel]="panel"
        [attr.disabled]="disabled || null"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </wa-tab>
    }
  `,
  styleUrl: './tab.component.css',
})
export class TabComponent implements AfterViewInit {
  private hostRef = inject(ElementRef<HTMLElement>);
  private changeDetector = inject(ChangeDetectorRef);
  /** Whether the consumer wrote `<wa-tab>`, so this host is the element. */
  protected isElement = this.hostRef.nativeElement.localName === 'wa-tab';
  @ViewChild('element') private innerRef?: ElementRef<WaElement>;
  /** The `wa-tab` element, on either tag. */
  get elementRef(): ElementRef<WaElement> {
    if (this.isElement) return this.hostRef;
    // Read before the first change detection: render the element now
    if (!this.innerRef) this.changeDetector.detectChanges();
    return this.innerRef ?? this.hostRef;
  }

  /** Associated panel name */
  @Input() panel?: string;
  /** Disables the tab */
  @Input() disabled?: boolean;

  /** On `<k-tab>`, what the consumer wrote there stays as it is. */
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
