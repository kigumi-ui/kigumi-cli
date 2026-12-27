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
} from '@angular/core';
import type WaElement from '@awesome.me/webawesome/dist/components/code-highlighter/code-highlighter.js';
import type { WaErrorEvent } from '@awesome.me/webawesome/dist/events/error.js';
import type { WaLoadEvent } from '@awesome.me/webawesome/dist/events/load.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/code-highlighter/code-highlighter.js'));
}

/**
 * Shows a piece of code in color, with a button that copies it
 *
 * @see https://webawesome.com/docs/components/code-highlighter
 */
@Component({
  selector: 'k-code-highlighter',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-code-highlighter
      #element
      [attr.code]="code"
      [attr.language]="language"
      [attr.label]="label"
      [attr.without-copy]="withoutCopy || null"
      [attr.without-dedent]="withoutDedent || null"
      [attr.wrap]="wrap || null"
    >
      <ng-content />
    </wa-code-highlighter>
  `,
  styleUrl: './code-highlighter.component.css',
})
export class CodeHighlighterComponent implements AfterViewInit, OnDestroy {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Code to show, exactly as given; wins over code written between the tags and needs no escaping */
  @Input() code?: string;
  /** Language to color the code in, such as html, css, js, ts or json; any other has to be registered first. Plain text when empty */
  @Input() language?: string;
  /** Accessible name of the code block; a translated word for code when left out */
  @Input() label?: string;
  /** Leaves out the copy button */
  @Input() withoutCopy?: boolean;
  /** Keeps the indentation of code written between the tags; code from the code prop is never changed */
  @Input() withoutDedent?: boolean;
  /** Breaks long lines rather than letting the block scroll sideways */
  @Input() wrap?: boolean;

  @Output() load = new EventEmitter<WaLoadEvent>();
  @Output() error = new EventEmitter<WaErrorEvent>();

  private cleanups: (() => void)[] = [];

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

    const handleLoad = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.load.emit(e as WaLoadEvent);
    };
    el.addEventListener('wa-load', handleLoad);
    this.cleanups.push(() => el.removeEventListener('wa-load', handleLoad));
    const handleError = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.error.emit(e as WaErrorEvent);
    };
    el.addEventListener('wa-error', handleError);
    this.cleanups.push(() => el.removeEventListener('wa-error', handleError));
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }
}
