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
import type WaElement from '@awesome.me/webawesome/dist/components/step/step.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/step/step.js'));
}

/**
 * Steps are the individual stages of a stepper, each with a label and a status
 *
 * @see https://webawesome.com/docs/components/step
 *
 * @remarks Inside `<k-stepper>`, write `<wa-step>` with this component imported. The `<k-step>` tag is deprecated, because its parent does not recognise it, and is removed in the next major.
 */
@Component({
  selector: 'k-step, wa-step:not([data-kigumi])',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.name]': "hostAttribute('name', name)",
    '[attr.completed]': "hostAttribute('completed', completed || null)",
    '[attr.loading]': "hostAttribute('loading', loading || null)",
    '[attr.disabled]': "hostAttribute('disabled', disabled || null)",
    '[attr.variant]': "hostAttribute('variant', variant)",
    '[attr.attention]': "hostAttribute('attention', attention)",
    '[attr.active]': "hostAttribute('active', active || null)",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (isElement) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <wa-step
        #element
        data-kigumi
        [attr.name]="name"
        [attr.completed]="completed || null"
        [attr.loading]="loading || null"
        [attr.disabled]="disabled || null"
        [attr.variant]="variant"
        [attr.attention]="attention"
        [attr.active]="active || null"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </wa-step>
    }
  `,
  styleUrl: './step.component.css',
})
export class StepComponent implements AfterViewInit {
  private hostRef = inject(ElementRef<HTMLElement>);
  private changeDetector = inject(ChangeDetectorRef);
  /** Whether the consumer wrote `<wa-step>`, so this host is the element. */
  protected isElement = this.hostRef.nativeElement.localName === 'wa-step';
  @ViewChild('element') private innerRef?: ElementRef<WaElement>;
  /** The `wa-step` element, on either tag. */
  get elementRef(): ElementRef<WaElement> {
    if (this.isElement) return this.hostRef;
    // Read before the first change detection: render the element now
    if (!this.innerRef) this.changeDetector.detectChanges();
    return this.innerRef ?? this.hostRef;
  }

  /** The step's identifier; the stepper's active and its events use it */
  @Input() name?: string;
  /** Marks the step done and shows a checkmark */
  @Input() completed?: boolean;
  /** Shows a spinner in place of the step number */
  @Input() loading?: boolean;
  /** Makes the step unreachable and non-interactive */
  @Input() disabled?: boolean;
  /** Semantic color of the step marker */
  @Input() variant?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
  /** Animates the marker to draw attention to the step */
  @Input() attention?: 'none' | 'pulse' | 'bounce';
  /** Whether this is the current step; set by the stepper */
  @Input() active?: boolean;

  /** On `<k-step>`, what the consumer wrote there stays as it is. */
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
