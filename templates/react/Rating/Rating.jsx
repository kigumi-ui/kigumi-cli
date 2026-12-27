import React from 'react';
import clsx from 'clsx';
import './Rating.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/rating/rating.js'));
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

export const Rating = React.forwardRef(
  ({ className, onChange, onHover, onInvalid, ...props }, ref) => {
    const ratingRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: (options) => ratingRef.current?.focus?.(options),
        blur: () => ratingRef.current?.blur?.(),
        get element() {
          return ratingRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = ratingRef.current;
      if (!el) return;

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onChange?.(e);
      };
      const handleHover = (e) => {
        if (e.target !== e.currentTarget) return;
        onHover?.(e);
      };

      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e);
      };

      el.addEventListener('change', handleChange);
      el.addEventListener('wa-hover', handleHover);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-hover', handleHover);
        el.removeEventListener('wa-invalid', handleInvalid);
      };
    }, [onChange, onHover, onInvalid]);

    return (
      <wa-rating
        ref={ratingRef}
        class={clsx('Rating', className)}
        {...hostProps(props)}
      />
    );
  }
);

Rating.displayName = 'Rating';
