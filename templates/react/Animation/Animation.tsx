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
import type WaAnimation from '@awesome.me/webawesome/dist/components/animation/animation.js';
import type { WaCancelEvent } from '@awesome.me/webawesome/dist/events/cancel.js';
import type { WaFinishEvent } from '@awesome.me/webawesome/dist/events/finish.js';
import type { WaStartEvent } from '@awesome.me/webawesome/dist/events/start.js';
import './Animation.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/animation/animation.js'));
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
 * Animate elements declaratively with nearly 100 baked-in presets, or roll your own with custom keyframes
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Animation />
 *
 * // With event handlers
 * <Animation
 *   onCancel={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<AnimationRef>(null);
 * <button onClick={() => ref.current?.cancel()}>Call Method</button>
 * <Animation ref={ref} />
 * ```
 */
export interface AnimationProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onCancel' | 'onFinish' | 'onStart' | 'dir'
> {
  /** The name of the built-in animation to use */
  name?: string;

  /** Plays the animation. When omitted, the animation will be paused */
  play?: boolean;

  /** The number of milliseconds to delay the start of the animation */
  delay?: number;

  /** Determines the direction of playback */
  direction?: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';

  /** The number of milliseconds each iteration takes to complete */
  duration?: number;

  /** The easing function to use */
  easing?: string;

  /** The number of milliseconds to delay after the active period */
  'end-delay'?: number;

  /** Sets how the animation applies styles before and after execution */
  fill?: 'auto' | 'backwards' | 'both' | 'forwards' | 'none';

  /** The number of iterations to run before completing */
  iterations?: number;

  /** The offset at which to start the animation */
  'iteration-start'?: number;

  /** Sets the animation's playback rate */
  'playback-rate'?: number;

  /** Your own keyframes, as the Web Animations API takes them; they replace the built-in animation. Pass the same array on every render: a new one restarts the animation */
  keyframes?: WaAnimation['keyframes'];

  /** Emitted when the animation is canceled. */
  onCancel?: (event: WaCancelEvent) => void;

  /** Emitted when the animation finishes. */
  onFinish?: (event: WaFinishEvent) => void;

  /** Emitted when the animation starts or restarts. */
  onStart?: (event: WaStartEvent) => void;
}

export interface AnimationRef {
  /** Clears all keyframe effects caused by this animation and aborts its playback. */
  cancel: () => void;

  /** Sets the playback time to the end of the animation corresponding to the current playback direction. */
  finish: () => void;
  /** Reference to the underlying HTML element */
  element: WaAnimation | null;
}

export const Animation = forwardRef<AnimationRef, AnimationProps>(
  (
    { children, className, onCancel, onFinish, onStart, keyframes, ...props },
    ref
  ) => {
    const animationRef = useRef<WaAnimation | null>(null);
    const setAnimationRef = useCallback((el: WaAnimation | null) => {
      animationRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        cancel: () => {
          if (
            animationRef.current &&
            typeof animationRef.current.cancel === 'function'
          ) {
            animationRef.current.cancel();
          }
        },
        finish: () => {
          if (
            animationRef.current &&
            typeof animationRef.current.finish === 'function'
          ) {
            animationRef.current.finish();
          }
        },
        get element() {
          return animationRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = animationRef.current;
      if (!el) return;

      const handleWaCancel = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onCancel) onCancel(e as WaCancelEvent);
      };

      const handleWaFinish = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFinish) onFinish(e as WaFinishEvent);
      };

      const handleWaStart = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onStart) onStart(e as WaStartEvent);
      };

      el.addEventListener('wa-cancel', handleWaCancel);
      el.addEventListener('wa-finish', handleWaFinish);
      el.addEventListener('wa-start', handleWaStart);

      return () => {
        el.removeEventListener('wa-cancel', handleWaCancel);
        el.removeEventListener('wa-finish', handleWaFinish);
        el.removeEventListener('wa-start', handleWaStart);
      };
    }, [onCancel, onFinish, onStart]);

    const keyframesSet = useRef(false);
    useEffect(() => {
      const el = animationRef.current;
      if (!el) return;
      if (keyframes !== undefined) {
        el.keyframes = keyframes;
        keyframesSet.current = true;
      } else if (keyframesSet.current) {
        restoreProperty(el, 'keyframes');
        keyframesSet.current = false;
      }
    }, [keyframes]);

    return (
      <wa-animation
        ref={setAnimationRef}
        class={clsx('Animation', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-animation>
    );
  }
);

Animation.displayName = 'Animation';
