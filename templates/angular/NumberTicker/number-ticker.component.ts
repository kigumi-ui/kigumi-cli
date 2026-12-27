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
import type WaElement from '@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js';
import type { WaFinishEvent } from '@awesome.me/webawesome/dist/events/finish.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js'));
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
 * Runs a number up or down to its value once it scrolls into view
 *
 * @see https://webawesome.com/docs/components/number-ticker
 */
@Component({
  selector: 'k-number-ticker',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-number-ticker
      #element
      [attr.value]="value"
      [attr.start-value]="startValue"
      [attr.duration]="duration"
      [attr.delay]="delay"
      [attr.easing]="easing"
      [attr.eager]="eager || null"
      [attr.type]="type"
      [attr.without-grouping]="withoutGrouping || null"
      [attr.currency]="currency"
      [attr.currency-display]="currencyDisplay"
      [attr.minimum-integer-digits]="minimumIntegerDigits"
      [attr.minimum-fraction-digits]="minimumFractionDigits"
      [attr.maximum-fraction-digits]="maximumFractionDigits"
      [attr.minimum-significant-digits]="minimumSignificantDigits"
      [attr.maximum-significant-digits]="maximumSignificantDigits"
    >
      <ng-content />
    </wa-number-ticker>
  `,
  styleUrl: './number-ticker.component.css',
})
export class NumberTickerComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Number to arrive at; a later change runs from the number on show to the new one */
  @Input() value?: number;
  /** Number the first run and restart() begin with */
  @Input() startValue?: number;
  /** Longest time a run takes, in milliseconds; 0 shows the value at once */
  @Input() duration?: number;
  /** Milliseconds to wait before a run that begins at start-value */
  @Input() delay?: number;
  /** Pace of the run, as a CSS easing function */
  @Input() easing?: string;
  /** Runs straight away, also while out of view */
  @Input() eager?: boolean;
  /** Shows the number as a plain number, an amount of money or a percentage (0.5 is 50%) */
  @Input() type?: 'currency' | 'decimal' | 'percent';
  /** Leaves out thousands separators */
  @Input() withoutGrouping?: boolean;
  /** ISO 4217 code of the currency, such as EUR */
  @Input() currency?: string;
  /** Writes the currency as a symbol, a code or a name */
  @Input() currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name';
  /** Fewest digits before the decimal point, from 1 to 21 */
  @Input() minimumIntegerDigits?: number;
  /** Fewest digits after the decimal point, from 0 to 100; also the most when maximum-fraction-digits is unset */
  @Input() minimumFractionDigits?: number;
  /** Most digits after the decimal point, from 0 to 100; also the fewest when minimum-fraction-digits is unset */
  @Input() maximumFractionDigits?: number;
  /** Fewest significant digits, from 1 to 21 */
  @Input() minimumSignificantDigits?: number;
  /** Most significant digits, from 1 to 21 */
  @Input() maximumSignificantDigits?: number;
  /** Turns the number into the text on show, also while it runs, so round it; type, currency and the digit props no longer apply */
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

  restart(): void {
    (
      this.elementRef.nativeElement as unknown as { restart: () => void }
    ).restart();
  }
}
