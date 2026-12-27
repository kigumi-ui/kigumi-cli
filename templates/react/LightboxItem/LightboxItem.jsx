import React from 'react';
import clsx from 'clsx';
import './LightboxItem.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/lightbox-item/lightbox-item.js'));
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
 * One image or video of a lightbox, wrapped around the thumbnail that opens it
 *
 * @example
 * ```jsx
 * <LightboxItem src="/harbour.jpg" caption="The harbour at dawn">
 *   <img src="/harbour-small.jpg" alt="Boats in a harbour" />
 * </LightboxItem>
 * ```
 */
export const LightboxItem = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    const lightboxItemRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: (options) => lightboxItemRef.current?.focus?.(options),
        get element() {
          return lightboxItemRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-lightbox-item
        ref={lightboxItemRef}
        class={clsx('LightboxItem', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-lightbox-item>
    );
  }
);

LightboxItem.displayName = 'LightboxItem';
