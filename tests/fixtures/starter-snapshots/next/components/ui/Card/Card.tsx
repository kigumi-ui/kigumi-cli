'use client';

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
import type WaCard from '@awesome.me/webawesome/dist/components/card/card.js';
import './Card.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/card/card.js'));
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
 * Cards can be used to group related subjects in a container
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Card />
 *
 * // With event handlers
 * <Card />
 *
 * ```
 */
export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'dir'> {
  /** Visual appearance style */
  appearance?: 'outlined' | 'filled-outlined' | 'plain' | 'filled' | 'accent';

  /** Card layout orientation */
  orientation?: 'vertical' | 'horizontal';

  /** Adds header section (for SSR) */
  'with-header'?: boolean;

  /** Adds footer section (for SSR) */
  'with-footer'?: boolean;

  /** Adds media section (for SSR) */
  'with-media'?: boolean;
}

export interface CardRef {
  /** Reference to the underlying HTML element */
  element: WaCard | null;
}

export const Card = forwardRef<CardRef, CardProps>(
  ({ children, className, ...props }, ref) => {
    const cardRef = useRef<WaCard | null>(null);
    const setCardRef = useCallback((el: WaCard | null) => {
      cardRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return cardRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-card
        ref={setCardRef}
        class={clsx('Card', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-card>
    );
  }
);

Card.displayName = 'Card';
