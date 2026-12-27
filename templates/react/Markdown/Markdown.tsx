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
import type WaMarkdown from '@awesome.me/webawesome/dist/components/markdown/markdown.js';
import './Markdown.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/markdown/markdown.js'));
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
 * Renders markdown content in plain HTML
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Markdown />
 *
 * // With event handlers
 * <Markdown />
 *
 * // With ref methods
 * const ref = useRef<MarkdownRef>(null);
 * <button onClick={() => ref.current?.renderMarkdown()}>Call Method</button>
 * <Markdown ref={ref} />
 * ```
 */
export interface MarkdownProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Tab stop width for whitespace normalization */
  'tab-size'?: number;
}

export interface MarkdownRef {
  /** Reads the script content, normalizes whitespace, parses markdown, and injects the result. */
  renderMarkdown: () => void;
  /** Reference to the underlying HTML element */
  element: WaMarkdown | null;
}

export const Markdown = forwardRef<MarkdownRef, MarkdownProps>(
  ({ children, className, ...props }, ref) => {
    const markdownRef = useRef<WaMarkdown | null>(null);
    const setMarkdownRef = useCallback((el: WaMarkdown | null) => {
      markdownRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        renderMarkdown: () => {
          if (
            markdownRef.current &&
            typeof markdownRef.current.renderMarkdown === 'function'
          ) {
            markdownRef.current.renderMarkdown();
          }
        },
        get element() {
          return markdownRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-markdown
        ref={setMarkdownRef}
        class={clsx('Markdown', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-markdown>
    );
  }
);

Markdown.displayName = 'Markdown';
