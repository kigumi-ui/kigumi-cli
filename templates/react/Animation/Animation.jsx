import React from 'react';
import clsx from 'clsx';
import './Animation.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/animation/animation.js'));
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
 * Give a property only JavaScript can set back to the element's own default,
 * after the wrapper set it: before the element registers, the wrapper's value
 * is removed; after that, a new instance holds the default.
 */
function restoreProperty(el, name) {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = document.createElement(el.localName)[name];
  }
}

/**
 * Animate elements declaratively with nearly 100 baked-in presets, or roll your own with custom keyframes
 *
 * @example
 * ```jsx
 * // Using built-in animations
 * <Animation name="bounce" duration={2000} play>
 *   <div className="box">Bouncing!</div>
 * </Animation>
 *
 * // Using ref methods
 * const animRef = React.useRef(null);
 * <button onClick={() => animRef.current?.cancel()}>Cancel</button>
 * <Animation ref={animRef} name="pulse" iterations={3}>
 *   <div>Content</div>
 * </Animation>
 * ```
 *
 * @typedef {Object} AnimationProps
 * @property {string} [name] - The name of the built-in animation to use
 * @property {boolean} [play] - Plays the animation
 * @property {number} [delay] - Milliseconds to delay the start
 * @property {string} [direction] - Direction of playback
 * @property {number} [duration] - Milliseconds each iteration takes
 * @property {string} [easing] - The easing function to use
 * @property {number} [iterations] - Number of iterations to run
 * @property {number} [end-delay] - The number of milliseconds to delay after the active period
 * @property {string} [fill] - Sets how the animation applies styles before and after execution: auto | backwards | both | forwards | none
 * @property {number} [iteration-start] - The offset at which to start the animation
 * @property {number} [playback-rate] - Sets the animation's playback rate
 * @property {Keyframe[]} [keyframes] - Your own keyframes, in place of the built-in animation; a new array restarts it
 * @property {function} [onCancel] - Event fired when canceled
 * @property {function} [onFinish] - Event fired when finished
 * @property {function} [onStart] - Event fired when started
 */

export const Animation = React.forwardRef(
  (
    { children, className, onCancel, onFinish, onStart, keyframes, ...props },
    ref
  ) => {
    const animationRef = React.useRef(null);

    React.useImperativeHandle(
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

    React.useEffect(() => {
      ensureLoaded();
      const el = animationRef.current;
      if (!el) return;

      const handleCancel = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onCancel) onCancel(e);
      };

      const handleFinish = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFinish) onFinish(e);
      };

      const handleStart = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onStart) onStart(e);
      };

      el.addEventListener('wa-cancel', handleCancel);
      el.addEventListener('wa-finish', handleFinish);
      el.addEventListener('wa-start', handleStart);

      return () => {
        el.removeEventListener('wa-cancel', handleCancel);
        el.removeEventListener('wa-finish', handleFinish);
        el.removeEventListener('wa-start', handleStart);
      };
    }, [onCancel, onFinish, onStart]);

    // `keyframes` has no attribute: it is set on the element itself.
    const keyframesSet = React.useRef(false);
    React.useEffect(() => {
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
        ref={animationRef}
        class={clsx('Animation', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-animation>
    );
  }
);

Animation.displayName = 'Animation';
