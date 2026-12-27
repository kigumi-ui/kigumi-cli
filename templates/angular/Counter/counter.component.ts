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
  OnChanges,
  type SimpleChanges,
} from '@angular/core';
import type WaElement from '@awesome.me/webawesome/dist/components/counter/counter.js';
import type { WaFinishEvent } from '@awesome.me/webawesome/dist/events/finish.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/counter/counter.js'));
}

/**
 * Give a property only JavaScript can set back to the element's own default,
 * after the wrapper set it: before the element registers, the wrapper's value
 * is removed; after that, a new instance holds the default.
 */
function restoreProperty<E extends HTMLElement>(el: E, name: keyof E): void {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = (document.createElement(el.localName) as E)[name];
  }
}

/**
 * Write a date as text: a new `Date` for the same moment then leaves the
 * element alone. An invalid one stays readable rather than throwing.
 */
function dateAttribute(date: string | Date | undefined): string | undefined {
  if (!(date instanceof Date)) return date;
  return Number.isNaN(date.getTime()) ? String(date) : date.toISOString();
}

/**
 * Shows the time left until a date, or the time since one, in units from years to seconds
 *
 * @see https://webawesome.com/docs/components/counter
 */
@Component({
  selector: 'k-counter',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-counter
      #element
      [attr.date]="dateAttribute(date)"
      [attr.duration]="duration"
      [attr.direction]="direction"
      [attr.label]="label"
      [attr.largest-unit]="largestUnit"
      [attr.smallest-unit]="smallestUnit"
      [attr.format]="format"
      [attr.without-labels]="withoutLabels || null"
      [attr.delimiter]="delimiter"
      [attr.paused]="paused || null"
    >
      <ng-content />
    </wa-counter>
  `,
  styleUrl: './counter.component.css',
})
export class CounterComponent implements AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  protected dateAttribute = dateAttribute;

  /** Moment to count to or from, as a Date or as text; write text in ISO 8601 with a time zone. Without it, duration applies */
  @Input() date?: string | Date;
  /** Length of a countdown without a date, in milliseconds; it starts when the counter appears and starts over when the value changes */
  @Input() duration?: number;
  /** Counts down to the date, or up from it */
  @Input() direction?: 'down' | 'up';
  /** Accessible name, such as what the countdown is for */
  @Input() label?: string;
  /** Biggest unit on show; longer times count on in it, such as 36 hours with hours */
  @Input() largestUnit?:
    'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds';
  /** Smallest unit on show; anything below it is left out */
  @Input() smallestUnit?:
    'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds';
  /** Length of the unit names */
  @Input() format?: 'long' | 'short' | 'narrow';
  /** Shows the numbers without their unit names */
  @Input() withoutLabels?: boolean;
  /** Text between two units, such as a colon */
  @Input() delimiter?: string;
  /** Holds the count; it goes on from the same reading when turned off */
  @Input() paused?: boolean;
  /** Turns the number of a unit into the text on show, given the number and its unit; without it, numbers have two digits. Screen readers announce the plain number */
  @Input() valueFormatter?: WaElement['valueFormatter'];

  @Output() finish = new EventEmitter<WaFinishEvent>();

  private cleanups: (() => void)[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    const el = this.elementRef.nativeElement;
    // Only JavaScript can set these: no attribute carries them.
    const valueFormatterChange = changes['valueFormatter'];
    if (valueFormatterChange) {
      if (this.valueFormatter !== undefined)
        el.valueFormatter = this.valueFormatter;
      else if (!valueFormatterChange.firstChange)
        restoreProperty(el, 'valueFormatter');
    }
  }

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

    const handleFinish = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.finish.emit(e as WaFinishEvent);
    };
    el.addEventListener('wa-finish', handleFinish);
    this.cleanups.push(() => el.removeEventListener('wa-finish', handleFinish));
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }
}
