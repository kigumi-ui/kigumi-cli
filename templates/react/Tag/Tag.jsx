import React, { useRef, useImperativeHandle, useEffect } from 'react';
import clsx from 'clsx';
import './Tag.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tag/tag.js'));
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

export const Tag = React.forwardRef(
  ({ children, className, onRemove, ...props }, ref) => {
    const tagRef = useRef(null);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return tagRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = tagRef.current;
      if (!el) return;

      const handleRemove = (e) => {
        if (e.target !== e.currentTarget) return;
        onRemove?.(e);
      };

      el.addEventListener('wa-remove', handleRemove);

      return () => {
        el.removeEventListener('wa-remove', handleRemove);
      };
    }, [onRemove]);

    return (
      <wa-tag ref={tagRef} class={clsx('Tag', className)} {...hostProps(props)}>
        {children}
      </wa-tag>
    );
  }
);

Tag.displayName = 'Tag';
