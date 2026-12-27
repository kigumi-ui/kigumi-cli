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
import type WaMutationObserver from '@awesome.me/webawesome/dist/components/mutation-observer/mutation-observer.js';
import type { WaMutationEvent } from '@awesome.me/webawesome/dist/events/mutation.js';
import './MutationObserver.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/mutation-observer/mutation-observer.js'));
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
 * Observes changes to a target element and emits events when they occur
 *
 * @example
 * ```tsx
 * // Basic usage
 * <MutationObserver />
 *
 * // With event handlers
 * <MutationObserver
 *   onMutation={(e) => console.log(e)} />
 *
 * ```
 */
export interface MutationObserverProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onMutation' | 'dir'
> {
  /** Space-separated list of attributes to observe */
  attr?: string;

  /** Records previous attribute values */
  'attr-old-value'?: boolean;

  /** Observes character data changes */
  'char-data'?: boolean;

  /** Records previous character data */
  'char-data-old-value'?: boolean;

  /** Observes child node changes */
  'child-list'?: boolean;

  /** Disables the observer */
  disabled?: boolean;

  /**
   * Has no effect: wa-mutation-observer does not declare it
   *
   * @deprecated The observer always watches the whole subtree, so remove this prop. Removed in the next major.
   */
  subtree?: boolean;

  /** Emitted when a mutation occurs. */
  onMutation?: (event: WaMutationEvent) => void;
}

export interface MutationObserverRef {
  /** Reference to the underlying HTML element */
  element: WaMutationObserver | null;
}

export const MutationObserver = forwardRef<
  MutationObserverRef,
  MutationObserverProps
>(({ children, className, onMutation, ...props }, ref) => {
  const mutationobserverRef = useRef<WaMutationObserver | null>(null);
  const setMutationObserverRef = useCallback(
    (el: WaMutationObserver | null) => {
      mutationobserverRef.current = el;
    },
    []
  );

  useImperativeHandle(
    ref,
    () => ({
      get element() {
        return mutationobserverRef.current;
      },
    }),
    []
  );

  useEffect(() => {
    ensureLoaded();
    const el = mutationobserverRef.current;
    if (!el) return;

    const handleWaMutation = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      if (onMutation) onMutation(e as WaMutationEvent);
    };

    el.addEventListener('wa-mutation', handleWaMutation);

    return () => {
      el.removeEventListener('wa-mutation', handleWaMutation);
    };
  }, [onMutation]);

  return (
    <wa-mutation-observer
      ref={setMutationObserverRef}
      class={clsx('MutationObserver', className)}
      {...hostProps({ suppressHydrationWarning: true, ...props })}
    >
      {children}
    </wa-mutation-observer>
  );
});

MutationObserver.displayName = 'MutationObserver';
