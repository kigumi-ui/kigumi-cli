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
import type WaElement from '@awesome.me/webawesome/dist/components/date-picker/date-picker.js';
import type { WaFocusDayEvent } from '@awesome.me/webawesome/dist/events/focus-day.js';
import type { WaViewChangeEvent } from '@awesome.me/webawesome/dist/events/view-change.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-picker/date-picker.js'));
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
 * An inline calendar for selecting a single date or a date range
 *
 * @see https://webawesome.com/docs/components/date-picker
 */
@Component({
  selector: 'k-date-picker',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-date-picker
      #element
      [attr.mode]="mode"
      [attr.value]="value"
      [attr.min]="min"
      [attr.max]="max"
      [attr.today]="today"
      [attr.focused-date]="focusedDate"
      [attr.view]="view"
      [attr.months]="months"
      [attr.page-by]="pageBy"
      [attr.first-day-of-week]="firstDayOfWeek"
      [attr.with-outside-days]="withOutsideDays || null"
      [attr.with-week-numbers]="withWeekNumbers || null"
      [attr.weekday-format]="weekdayFormat"
      [attr.disabled]="disabled || null"
      [attr.readonly]="readonly || null"
      [attr.disabled-dates]="disabledDates"
      [attr.disabled-days-of-week]="disabledDaysOfWeek"
      [attr.disable-past]="disablePast || null"
      [attr.disable-future]="disableFuture || null"
      [attr.min-range]="minRange"
      [attr.max-range]="maxRange"
      [attr.size]="size"
      [attr.locale]="locale"
    >
      <ng-content />
    </wa-date-picker>
  `,
  styleUrl: './date-picker.component.css',
})
export class DatePickerComponent
  implements AfterViewInit, OnDestroy, OnChanges
{
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** The selection mode */
  @Input() mode?: 'single' | 'range';
  /** The selected date(s) in ISO format */
  @Input() value?: string;
  /** The earliest selectable date (YYYY-MM-DD) */
  @Input() min?: string;
  /** The latest selectable date (YYYY-MM-DD) */
  @Input() max?: string;
  /** Overrides the date considered "today" */
  @Input() today?: string;
  /** The currently focused date */
  @Input() focusedDate?: string;
  /** The current calendar view */
  @Input() view?: 'months' | 'days' | 'years';
  /** The number of months rendered side-by-side */
  @Input() months?: '1' | '2';
  /** Whether prev/next advances by the visible range or one month */
  @Input() pageBy?: 'single' | 'months';
  /** The first day of the week */
  @Input() firstDayOfWeek?:
    'auto' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
  /** Show leading/trailing days from adjacent months */
  @Input() withOutsideDays?: boolean;
  /** Show the ISO week-number column */
  @Input() withWeekNumbers?: boolean;
  /** The weekday header format */
  @Input() weekdayFormat?: 'narrow' | 'short' | 'long';
  /** Disables the entire picker */
  @Input() disabled?: boolean;
  /** Displays the value without allowing changes */
  @Input() readonly?: boolean;
  /** Whitespace-separated ISO dates to disable */
  @Input() disabledDates?: string;
  /** Space-separated 3-letter weekday names to disable */
  @Input() disabledDaysOfWeek?: string;
  /** Disable all dates before today */
  @Input() disablePast?: boolean;
  /** Disable all dates after today */
  @Input() disableFuture?: boolean;
  /** Minimum range length in days (range mode); 0 disables the check */
  @Input() minRange?: number;
  /** Maximum range length in days (range mode); 0 disables the check */
  @Input() maxRange?: number;
  /** The visual size */
  @Input() size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  /** A BCP-47 locale override */
  @Input() locale?: string;
  /** Blocks each day it returns true for, on top of min, max and the other disabling props */
  @Input() isDateDisabled?: WaElement['isDateDisabled'];
  /** Returns what a day shows in place of its number: trusted HTML, a Lit template, or null to keep the number. Screen readers announce only the date */
  @Input() dayContent?: WaElement['dayContent'];

  @Output() inputEvent = new EventEmitter<InputEvent>();
  @Output() change = new EventEmitter<Event>();
  @Output() focusDay = new EventEmitter<WaFocusDayEvent>();
  @Output() viewChange = new EventEmitter<WaViewChangeEvent>();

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
    const handleFocusDay = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.focusDay.emit(e as WaFocusDayEvent);
    };
    el.addEventListener('wa-focus-day', handleFocusDay);
    this.cleanups.push(() =>
      el.removeEventListener('wa-focus-day', handleFocusDay)
    );
    const handleViewChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.viewChange.emit(e as WaViewChangeEvent);
    };
    el.addEventListener('wa-view-change', handleViewChange);
    this.cleanups.push(() =>
      el.removeEventListener('wa-view-change', handleViewChange)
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
  goToDate(date: string | Date): void {
    (
      this.elementRef.nativeElement as unknown as {
        goToDate: (date: string | Date) => void;
      }
    ).goToDate(date);
  }
  goToToday(): void {
    (
      this.elementRef.nativeElement as unknown as { goToToday: () => void }
    ).goToToday();
  }
  clear(): void {
    (this.elementRef.nativeElement as unknown as { clear: () => void }).clear();
  }
}
