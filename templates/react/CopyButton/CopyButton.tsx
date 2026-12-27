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
import type WaCopyButton from '@awesome.me/webawesome/dist/components/copy-button/copy-button.js';
import type { WaCopyEvent } from '@awesome.me/webawesome/dist/events/copy.js';
import type { WaErrorEvent } from '@awesome.me/webawesome/dist/events/error.js';
import './CopyButton.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/copy-button/copy-button.js'));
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
 * Copies text data to the clipboard when clicked
 *
 * @example
 * ```tsx
 * // Basic usage
 * <CopyButton />
 *
 * // With event handlers
 * <CopyButton
 *   onCopy={(e) => console.log(e)} />
 *
 * ```
 */
export interface CopyButtonProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onCopy' | 'onError' | 'dir'
> {
  /** The text to copy */
  value?: string;

  /** Element selector to copy text from */
  from?: string;

  /** Disables the button */
  disabled?: boolean;

  /** Tooltip label for copy state */
  'copy-label'?: string;

  /** Tooltip label for success state */
  'success-label'?: string;

  /** Tooltip label for error state */
  'error-label'?: string;

  /** Duration of feedback state in milliseconds */
  'feedback-duration'?: number;

  /** When the tooltip shows: full (on hover, focus and after copying), copy (only after copying) or none */
  tooltip?: 'full' | 'copy' | 'none';

  /** Tooltip position */
  'tooltip-placement'?: 'top' | 'right' | 'bottom' | 'left';

  /** Emitted when the data has been copied. */
  onCopy?: (event: WaCopyEvent) => void;

  /** Emitted when the data could not be copied. */
  onError?: (event: WaErrorEvent) => void;
}

export interface CopyButtonRef {
  /** Reference to the underlying HTML element */
  element: WaCopyButton | null;
}

export const CopyButton = forwardRef<CopyButtonRef, CopyButtonProps>(
  ({ children, className, onCopy, onError, ...props }, ref) => {
    const copybuttonRef = useRef<WaCopyButton | null>(null);
    const setCopyButtonRef = useCallback((el: WaCopyButton | null) => {
      copybuttonRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return copybuttonRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = copybuttonRef.current;
      if (!el) return;

      const handleWaCopy = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onCopy) onCopy(e as WaCopyEvent);
      };

      const handleWaError = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onError) onError(e as WaErrorEvent);
      };

      el.addEventListener('wa-copy', handleWaCopy);
      el.addEventListener('wa-error', handleWaError);

      return () => {
        el.removeEventListener('wa-copy', handleWaCopy);
        el.removeEventListener('wa-error', handleWaError);
      };
    }, [onCopy, onError]);

    return (
      <wa-copy-button
        ref={setCopyButtonRef}
        class={clsx('CopyButton', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-copy-button>
    );
  }
);

CopyButton.displayName = 'CopyButton';
