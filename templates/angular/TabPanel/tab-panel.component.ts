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
import type WaElement from '@awesome.me/webawesome/dist/components/tab-panel/tab-panel.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tab-panel/tab-panel.js'));
}

/**
 * Tab panels are used inside tab groups to display content for each tab
 *
 * @see https://webawesome.com/docs/components/tab-panel
 *
 * @remarks Inside `<k-tab-group>`, write `<wa-tab-panel>` with this component imported. The `<k-tab-panel>` tag is deprecated, because its parent does not recognise it, and is removed in the next major.
 */
@Component({
  selector: 'k-tab-panel, wa-tab-panel:not([data-kigumi])',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.name]': "hostAttribute('name', name)",
    '[attr.active]': "hostAttribute('active', active || null)",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (isElement) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <wa-tab-panel
        #element
        data-kigumi
        [attr.name]="name"
        [attr.active]="active || null"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </wa-tab-panel>
    }
  `,
  styleUrl: './tab-panel.component.css',
})
export class TabPanelComponent implements AfterViewInit {
  private hostRef = inject(ElementRef<HTMLElement>);
  private changeDetector = inject(ChangeDetectorRef);
  /** Whether the consumer wrote `<wa-tab-panel>`, so this host is the element. */
  protected isElement = this.hostRef.nativeElement.localName === 'wa-tab-panel';
  @ViewChild('element') private innerRef?: ElementRef<WaElement>;
  /** The `wa-tab-panel` element, on either tag. */
  get elementRef(): ElementRef<WaElement> {
    if (this.isElement) return this.hostRef;
    // Read before the first change detection: render the element now
    if (!this.innerRef) this.changeDetector.detectChanges();
    return this.innerRef ?? this.hostRef;
  }

  /** The panel name */
  @Input() name?: string;
  /** Whether the panel is shown */
  @Input() active?: boolean;

  /** On `<k-tab-panel>`, what the consumer wrote there stays as it is. */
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
