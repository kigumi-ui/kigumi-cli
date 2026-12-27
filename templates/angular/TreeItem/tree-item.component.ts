import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  ChangeDetectorRef,
  AfterViewInit,
  inject,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import type WaElement from '@awesome.me/webawesome/dist/components/tree-item/tree-item.js';
import type WaTreeItem from '@awesome.me/webawesome/dist/components/tree-item/tree-item.js';
import type { WaAfterCollapseEvent } from '@awesome.me/webawesome/dist/events/after-collapse.js';
import type { WaAfterExpandEvent } from '@awesome.me/webawesome/dist/events/after-expand.js';
import type { WaCollapseEvent } from '@awesome.me/webawesome/dist/events/collapse.js';
import type { WaExpandEvent } from '@awesome.me/webawesome/dist/events/expand.js';
import type { WaLazyChangeEvent } from '@awesome.me/webawesome/dist/events/lazy-change.js';
import type { WaLazyLoadEvent } from '@awesome.me/webawesome/dist/events/lazy-load.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tree-item/tree-item.js'));
}

/**
 * Tree items are used inside trees to represent hierarchical items
 *
 * @see https://webawesome.com/docs/components/tree-item
 *
 * @remarks Inside `<k-tree>`, write `<wa-tree-item>` with this component imported. The `<k-tree-item>` tag is deprecated, because its parent does not recognise it, and is removed in the next major.
 */
@Component({
  selector: 'k-tree-item, wa-tree-item:not([data-kigumi])',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.expanded]': "hostAttribute('expanded', expanded || null)",
    '[attr.selected]': "hostAttribute('selected', selected || null)",
    '[attr.disabled]': "hostAttribute('disabled', disabled || null)",
    '[attr.lazy]': "hostAttribute('lazy', lazy || null)",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (isElement) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <wa-tree-item
        #element
        data-kigumi
        [attr.expanded]="expanded || null"
        [attr.selected]="selected || null"
        [attr.disabled]="disabled || null"
        [attr.lazy]="lazy || null"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </wa-tree-item>
    }
  `,
  styleUrl: './tree-item.component.css',
})
export class TreeItemComponent implements AfterViewInit, OnDestroy {
  private hostRef = inject(ElementRef<HTMLElement>);
  private changeDetector = inject(ChangeDetectorRef);
  /** Whether the consumer wrote `<wa-tree-item>`, so this host is the element. */
  protected isElement = this.hostRef.nativeElement.localName === 'wa-tree-item';
  @ViewChild('element') private innerRef?: ElementRef<WaElement>;
  /** The `wa-tree-item` element, on either tag. */
  get elementRef(): ElementRef<WaElement> {
    if (this.isElement) return this.hostRef;
    // Read before the first change detection: render the element now
    if (!this.innerRef) this.changeDetector.detectChanges();
    return this.innerRef ?? this.hostRef;
  }

  /** Expands the item */
  @Input() expanded?: boolean;
  /** Selects the item */
  @Input() selected?: boolean;
  /** Disables the item */
  @Input() disabled?: boolean;
  /** Enables lazy loading */
  @Input() lazy?: boolean;

  @Output() expand = new EventEmitter<WaExpandEvent>();
  @Output() afterExpand = new EventEmitter<WaAfterExpandEvent>();
  @Output() collapse = new EventEmitter<WaCollapseEvent>();
  @Output() afterCollapse = new EventEmitter<WaAfterCollapseEvent>();
  @Output() lazyChange = new EventEmitter<WaLazyChangeEvent>();
  @Output() lazyLoad = new EventEmitter<WaLazyLoadEvent>();

  private cleanups: (() => void)[] = [];

  /** On `<k-tree-item>`, what the consumer wrote there stays as it is. */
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

    const handleExpand = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.expand.emit(e as WaExpandEvent);
    };
    el.addEventListener('wa-expand', handleExpand);
    this.cleanups.push(() => el.removeEventListener('wa-expand', handleExpand));
    const handleAfterExpand = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.afterExpand.emit(e as WaAfterExpandEvent);
    };
    el.addEventListener('wa-after-expand', handleAfterExpand);
    this.cleanups.push(() =>
      el.removeEventListener('wa-after-expand', handleAfterExpand)
    );
    const handleCollapse = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.collapse.emit(e as WaCollapseEvent);
    };
    el.addEventListener('wa-collapse', handleCollapse);
    this.cleanups.push(() =>
      el.removeEventListener('wa-collapse', handleCollapse)
    );
    const handleAfterCollapse = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.afterCollapse.emit(e as WaAfterCollapseEvent);
    };
    el.addEventListener('wa-after-collapse', handleAfterCollapse);
    this.cleanups.push(() =>
      el.removeEventListener('wa-after-collapse', handleAfterCollapse)
    );
    const handleLazyChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.lazyChange.emit(e as WaLazyChangeEvent);
    };
    el.addEventListener('wa-lazy-change', handleLazyChange);
    this.cleanups.push(() =>
      el.removeEventListener('wa-lazy-change', handleLazyChange)
    );
    const handleLazyLoad = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.lazyLoad.emit(e as WaLazyLoadEvent);
    };
    el.addEventListener('wa-lazy-load', handleLazyLoad);
    this.cleanups.push(() =>
      el.removeEventListener('wa-lazy-load', handleLazyLoad)
    );
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  getChildrenItems(options?: { includeDisabled?: boolean }): WaTreeItem[] {
    return (
      this.elementRef.nativeElement as unknown as {
        getChildrenItems: (options?: {
          includeDisabled?: boolean;
        }) => WaTreeItem[];
      }
    ).getChildrenItems(options);
  }
}
