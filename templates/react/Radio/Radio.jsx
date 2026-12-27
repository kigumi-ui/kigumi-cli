import React from 'react';
import clsx from 'clsx';
import './Radio.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/radio/radio.js'));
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

export const Radio = React.forwardRef(
  ({ children, className, onBlur, onFocus, ...props }, ref) => {
    const radioRef = React.useRef(null);
    React.useImperativeHandle(ref, () => radioRef.current, []);

    React.useEffect(() => {
      ensureLoaded();
      const el = radioRef.current;
      if (!el) return;

      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e);
      };

      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e);
      };

      el.addEventListener('blur', handleBlur);
      el.addEventListener('focus', handleFocus);

      return () => {
        el.removeEventListener('blur', handleBlur);
        el.removeEventListener('focus', handleFocus);
      };
    }, [onBlur, onFocus]);

    return (
      <wa-radio
        ref={radioRef}
        class={clsx('Radio', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-radio>
    );
  }
);

Radio.displayName = 'Radio';
