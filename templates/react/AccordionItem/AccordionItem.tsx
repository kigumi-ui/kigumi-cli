import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  version,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaAccordionItem from '@awesome.me/webawesome/dist/components/accordion-item/accordion-item.js';
import './AccordionItem.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/accordion-item/accordion-item.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props: Record<string, unknown>): Record<string, unknown> {
  if (Number.parseInt(version, 10) >= 19) return props;
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name, value]) => value !== false || KEEPS_FALSE.test(name)
    )
  );
}

/**
 * Accordion items are the individual disclosure panels placed inside an accordion
 *
 * @example
 * ```tsx
 * // Basic usage
 * <AccordionItem />
 *
 * // With event handlers
 * <AccordionItem />
 *
 * // With ref methods
 * const ref = useRef<AccordionItemRef>(null);
 * <button onClick={() => ref.current?.expand()}>Call Method</button>
 * <AccordionItem ref={ref} />
 * ```
 */
export interface AccordionItemProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** The header text. Use the `label` slot for markup-rich headers. */
  label?: string;

  /** Whether the item is expanded */
  expanded?: boolean;

  /** Whether the item is disabled and cannot be toggled */
  disabled?: boolean;
}

export interface AccordionItemRef {
  /** Expands the accordion item with animation. */
  expand: () => void;

  /** Collapses the accordion item with animation. */
  collapse: () => void;

  /** Toggles the accordion item's expanded state. */
  toggle: () => void;

  /** Focuses the accordion item's trigger button. */
  focus: (options?: FocusOptions) => void;
  /** Reference to the underlying HTML element */
  element: WaAccordionItem | null;
}

export const AccordionItem = forwardRef<AccordionItemRef, AccordionItemProps>(
  ({ children, className, ...props }, ref) => {
    const accordionitemRef = useRef<WaAccordionItem | null>(null);
    const setAccordionItemRef = useCallback((el: WaAccordionItem | null) => {
      accordionitemRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        expand: () => {
          if (
            accordionitemRef.current &&
            typeof accordionitemRef.current.expand === 'function'
          ) {
            accordionitemRef.current.expand();
          }
        },
        collapse: () => {
          if (
            accordionitemRef.current &&
            typeof accordionitemRef.current.collapse === 'function'
          ) {
            accordionitemRef.current.collapse();
          }
        },
        toggle: () => {
          if (
            accordionitemRef.current &&
            typeof accordionitemRef.current.toggle === 'function'
          ) {
            accordionitemRef.current.toggle();
          }
        },
        focus: (options?: FocusOptions) => {
          if (
            accordionitemRef.current &&
            typeof accordionitemRef.current.focus === 'function'
          ) {
            accordionitemRef.current.focus(options);
          }
        },
        get element() {
          return accordionitemRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-accordion-item
        ref={setAccordionItemRef}
        class={clsx('AccordionItem', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-accordion-item>
    );
  }
);

AccordionItem.displayName = 'AccordionItem';
