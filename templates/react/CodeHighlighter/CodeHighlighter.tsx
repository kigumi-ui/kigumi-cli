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
import type WaCodeHighlighter from '@awesome.me/webawesome/dist/components/code-highlighter/code-highlighter.js';
import type { WaErrorEvent } from '@awesome.me/webawesome/dist/events/error.js';
import type { WaLoadEvent } from '@awesome.me/webawesome/dist/events/load.js';
import './CodeHighlighter.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/code-highlighter/code-highlighter.js'));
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
 * Shows a piece of code in color, with a button that copies it
 *
 * @example
 * ```tsx
 * // Basic usage
 * <CodeHighlighter />
 *
 * // With event handlers
 * <CodeHighlighter
 *   onLoad={(e) => console.log(e)} />
 *
 * ```
 */
export interface CodeHighlighterProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onLoad' | 'onError' | 'dir'
> {
  /** Code to show, exactly as given; wins over code written between the tags and needs no escaping */
  code?: string;

  /** Language to color the code in, such as html, css, js, ts or json; any other has to be registered first. Plain text when empty */
  language?: string;

  /** Accessible name of the code block; a translated word for code when left out */
  label?: string;

  /** Leaves out the copy button */
  'without-copy'?: boolean;

  /** Keeps the indentation of code written between the tags; code from the code prop is never changed */
  'without-dedent'?: boolean;

  /** Breaks long lines rather than letting the block scroll sideways */
  wrap?: boolean;

  /** Emitted when the grammar for the current language has loaded and the code has been highlighted. */
  onLoad?: (event: WaLoadEvent) => void;

  /** Emitted when no grammar exists for the current language. The code renders as plain text. */
  onError?: (event: WaErrorEvent) => void;
}

export interface CodeHighlighterRef {
  /** Reference to the underlying HTML element */
  element: WaCodeHighlighter | null;
}

export const CodeHighlighter = forwardRef<
  CodeHighlighterRef,
  CodeHighlighterProps
>(({ children, className, onLoad, onError, ...props }, ref) => {
  const codehighlighterRef = useRef<WaCodeHighlighter | null>(null);
  const setCodeHighlighterRef = useCallback((el: WaCodeHighlighter | null) => {
    codehighlighterRef.current = el;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      get element() {
        return codehighlighterRef.current;
      },
    }),
    []
  );

  useEffect(() => {
    ensureLoaded();
    const el = codehighlighterRef.current;
    if (!el) return;

    const handleWaLoad = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      if (onLoad) onLoad(e as WaLoadEvent);
    };

    const handleWaError = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      if (onError) onError(e as WaErrorEvent);
    };

    el.addEventListener('wa-load', handleWaLoad);
    el.addEventListener('wa-error', handleWaError);

    return () => {
      el.removeEventListener('wa-load', handleWaLoad);
      el.removeEventListener('wa-error', handleWaError);
    };
  }, [onLoad, onError]);

  return (
    <wa-code-highlighter
      ref={setCodeHighlighterRef}
      class={clsx('CodeHighlighter', className)}
      {...hostProps({ suppressHydrationWarning: true, ...props })}
    >
      {children}
    </wa-code-highlighter>
  );
});

CodeHighlighter.displayName = 'CodeHighlighter';
