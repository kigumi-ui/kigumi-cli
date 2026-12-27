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
import type WaElement from '@awesome.me/webawesome/dist/components/date-input/date-input.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaClearEvent } from '@awesome.me/webawesome/dist/events/clear.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-input/date-input.js'));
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
 * A segmented date field with an optional popup calendar, for use in forms
 *
 * @see https://webawesome.com/docs/components/date-input
 */
@Component({
  selector: 'k-date-input',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-date-input
      #element
      [attr.name]="name"
      [attr.value]="value"
      [attr.mode]="mode"
      [attr.label]="label"
      [attr.hint]="hint"
      [attr.size]="size"
      [attr.appearance]="appearance"
      [attr.pill]="pill || null"
      [attr.required]="required || null"
      [attr.readonly]="readonly || null"
      [attr.disabled]="disabled || null"
      [attr.autocomplete]="autocomplete"
      [attr.with-clear]="withClear || null"
      [attr.min]="min"
      [attr.max]="max"
      [attr.today]="today"
      [attr.first-day-of-week]="firstDayOfWeek"
      [attr.disabled-dates]="disabledDates"
      [attr.disabled-days-of-week]="disabledDaysOfWeek"
      [attr.disable-past]="disablePast || null"
      [attr.disable-future]="disableFuture || null"
      [attr.min-range]="minRange"
      [attr.max-range]="maxRange"
      [attr.months]="months"
      [attr.page-by]="pageBy"
      [attr.with-outside-days]="withOutsideDays || null"
      [attr.with-week-numbers]="withWeekNumbers || null"
      [attr.weekday-format]="weekdayFormat"
      [attr.open]="open || null"
      [attr.placement]="placement"
      [attr.distance]="distance"
      [attr.custom-error]="customError"
    >
      <ng-content />
    </wa-date-input>
  `,
  styleUrl: './date-input.component.css',
})
export class DateInputComponent implements AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** The name of the form control, submitted with form data */
  @Input() name?: string;
  /** The current value; ISO date or range */
  @Input() value?: string;
  /** Pick a single day or a range */
  @Input() mode?: 'single' | 'range';
  /** The input label (use the label slot for HTML) */
  @Input() label?: string;
  /** The hint text (use the hint slot for HTML) */
  @Input() hint?: string;
  /** Size of the control */
  @Input() size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  /** The visual appearance */
  @Input() appearance?: 'filled' | 'outlined' | 'filled-outlined';
  /** Fully rounds the ends of the field */
  @Input() pill?: boolean;
  /** The form cannot be submitted without a date */
  @Input() required?: boolean;
  /** Shows the date but lets nobody change it */
  @Input() readonly?: boolean;
  /** Disables the input */
  @Input() disabled?: boolean;
  /** Autofill hint for the browser, such as "bday" */
  @Input() autocomplete?: string;
  /** Adds a button that empties the field once it has a date */
  @Input() withClear?: boolean;
  /** First day that can be picked */
  @Input() min?: string;
  /** Last day that can be picked */
  @Input() max?: string;
  /** Date to treat as today (YYYY-MM-DD) */
  @Input() today?: string;
  /** Weekday the calendar rows start with */
  @Input() firstDayOfWeek?:
    'auto' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
  /** Days to block, as YYYY-MM-DD separated by spaces */
  @Input() disabledDates?: string;
  /** Weekdays to block, such as "sat sun" */
  @Input() disabledDaysOfWeek?: string;
  /** Blocks every day before today */
  @Input() disablePast?: boolean;
  /** Blocks every day after today */
  @Input() disableFuture?: boolean;
  /** Fewest days a range may span; 0 allows any */
  @Input() minRange?: number;
  /** Most days a range may span; 0 allows any */
  @Input() maxRange?: number;
  /** How many months the calendar shows at once */
  @Input() months?: '1' | '2';
  /** How far the arrows move: all visible months or a single one */
  @Input() pageBy?: 'months' | 'single';
  /** Fills the calendar grid with days of the months before and after */
  @Input() withOutsideDays?: boolean;
  /** Adds the ISO week number to each calendar row */
  @Input() withWeekNumbers?: boolean;
  /** Length of the weekday names in the calendar */
  @Input() weekdayFormat?: 'narrow' | 'short' | 'long';
  /** Opens or closes the calendar */
  @Input() open?: boolean;
  /** Side of the field the calendar opens on */
  @Input() placement?:
    'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end';
  /** Gap between field and calendar, in pixels */
  @Input() distance?: number;
  /** Custom validation message; the control is invalid while it is set */
  @Input() customError?: string;
  /** Blocks each day of the popup calendar it returns true for, on top of min, max and the other disabling props. A typed date is not checked, so validate it as well */
  @Input() isDateDisabled?: WaElement['isDateDisabled'];
  /** Returns what a day in the popup calendar shows in place of its number: trusted HTML, a Lit template, or null to keep the number. Screen readers announce only the date */
  @Input() dayContent?: WaElement['dayContent'];

  @Output() inputEvent = new EventEmitter<InputEvent>();
  @Output() change = new EventEmitter<Event>();
  @Output() focusEvent = new EventEmitter<FocusEvent>();
  @Output() blurEvent = new EventEmitter<FocusEvent>();
  @Output() clearEvent = new EventEmitter<WaClearEvent>();
  @Output() showEvent = new EventEmitter<WaShowEvent>();
  @Output() afterShow = new EventEmitter<WaAfterShowEvent>();
  @Output() hideEvent = new EventEmitter<WaHideEvent>();
  @Output() afterHide = new EventEmitter<WaAfterHideEvent>();
  @Output() invalid = new EventEmitter<WaInvalidEvent>();

  private cleanups: (() => void)[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    const el = this.elementRef.nativeElement;
    // Only JavaScript can set these: no attribute carries them.
    const isDateDisabledChange = changes['isDateDisabled'];
    if (isDateDisabledChange) {
      if (this.isDateDisabled !== undefined)
        el.isDateDisabled = this.isDateDisabled;
      else if (!isDateDisabledChange.firstChange)
        restoreProperty(el, 'isDateDisabled');
    }
    const dayContentChange = changes['dayContent'];
    if (dayContentChange) {
      if (this.dayContent !== undefined) el.dayContent = this.dayContent;
      else if (!dayContentChange.firstChange) restoreProperty(el, 'dayContent');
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

    const handleInputEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.inputEvent.emit(e as InputEvent);
    };
    el.addEventListener('input', handleInputEvent);
    this.cleanups.push(() => el.removeEventListener('input', handleInputEvent));
    const handleChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.change.emit(e);
    };
    el.addEventListener('change', handleChange);
    this.cleanups.push(() => el.removeEventListener('change', handleChange));
    const handleFocusEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.focusEvent.emit(e as FocusEvent);
    };
    el.addEventListener('focus', handleFocusEvent);
    this.cleanups.push(() => el.removeEventListener('focus', handleFocusEvent));
    const handleBlurEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.blurEvent.emit(e as FocusEvent);
    };
    el.addEventListener('blur', handleBlurEvent);
    this.cleanups.push(() => el.removeEventListener('blur', handleBlurEvent));
    const handleClearEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.clearEvent.emit(e as WaClearEvent);
    };
    el.addEventListener('wa-clear', handleClearEvent);
    this.cleanups.push(() =>
      el.removeEventListener('wa-clear', handleClearEvent)
    );
    const handleShowEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.showEvent.emit(e as WaShowEvent);
    };
    el.addEventListener('wa-show', handleShowEvent);
    this.cleanups.push(() =>
      el.removeEventListener('wa-show', handleShowEvent)
    );
    const handleAfterShow = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.afterShow.emit(e as WaAfterShowEvent);
    };
    el.addEventListener('wa-after-show', handleAfterShow);
    this.cleanups.push(() =>
      el.removeEventListener('wa-after-show', handleAfterShow)
    );
    const handleHideEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.hideEvent.emit(e as WaHideEvent);
    };
    el.addEventListener('wa-hide', handleHideEvent);
    this.cleanups.push(() =>
      el.removeEventListener('wa-hide', handleHideEvent)
    );
    const handleAfterHide = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.afterHide.emit(e as WaAfterHideEvent);
    };
    el.addEventListener('wa-after-hide', handleAfterHide);
    this.cleanups.push(() =>
      el.removeEventListener('wa-after-hide', handleAfterHide)
    );
    const handleInvalid = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.invalid.emit(e as WaInvalidEvent);
    };
    el.addEventListener('wa-invalid', handleInvalid);
    this.cleanups.push(() =>
      el.removeEventListener('wa-invalid', handleInvalid)
    );
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  focus(options?: FocusOptions): void {
    (
      this.elementRef.nativeElement as unknown as {
        focus: (options?: FocusOptions) => void;
      }
    ).focus(options);
  }
  blur(): void {
    (this.elementRef.nativeElement as unknown as { blur: () => void }).blur();
  }
  show(): Promise<void> {
    return (
      this.elementRef.nativeElement as unknown as { show: () => Promise<void> }
    ).show();
  }
  hide(): Promise<void> {
    return (
      this.elementRef.nativeElement as unknown as { hide: () => Promise<void> }
    ).hide();
  }
  clear(): void {
    (this.elementRef.nativeElement as unknown as { clear: () => void }).clear();
  }
  setCustomValidity(message: string): void {
    (
      this.elementRef.nativeElement as unknown as {
        setCustomValidity: (message: string) => void;
      }
    ).setCustomValidity(message);
  }
  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback(state: string | File | FormData | null): void {
    (
      this.elementRef.nativeElement as unknown as {
        formStateRestoreCallback: (
          state: string | File | FormData | null
        ) => void;
      }
    ).formStateRestoreCallback(state);
  }
  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity(): void {
    (
      this.elementRef.nativeElement as unknown as { resetValidity: () => void }
    ).resetValidity();
  }
}
