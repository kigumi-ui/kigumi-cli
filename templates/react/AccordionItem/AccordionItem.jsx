import React from 'react';
import clsx from 'clsx';
import './AccordionItem.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/accordion-item/accordion-item.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props) {
  if (Number.parseInt(React.version, 10) >= 19) return props;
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
 * ```jsx
 * // Basic usage
 * <AccordionItem label="Section title">Content</AccordionItem>
 *
 * // With ref methods
 * const ref = React.useRef(null);
 * <button onClick={() => ref.current?.expand()}>Expand</button>
 * <AccordionItem ref={ref} label="Section title">Content</AccordionItem>
 * ```
 *
 * @param {Object} props
 * @param {string} [props.label] - The header text. Use the `label` slot for markup-rich headers.
 * @param {boolean} [props.expanded] - Whether the item is expanded
 * @param {boolean} [props.disabled] - Whether the item is disabled and cannot be toggled
 * @param {string} [props.className] - Additional CSS classes
 * @param {React.ReactNode} [props.children] - Item content
 * @param {React.Ref} ref - Ref with methods: expand(), collapse(), toggle(), focus(options)
 */
export const AccordionItem = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    const accordionitemRef = React.useRef(null);
    const setAccordionItemRef = React.useCallback((el) => {
      accordionitemRef.current = el;
    }, []);

    React.useImperativeHandle(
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
        focus: (options) => {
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

    React.useEffect(() => {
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
