import React from 'react';
import clsx from 'clsx';
import './Lightbox.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/lightbox/lightbox.js'));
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
 * Shows the images and videos of a gallery one at a time, full screen, with captions and zoom
 *
 * @example
 * ```jsx
 * <Lightbox label="Harbour photos" with-thumbnails>
 *   <LightboxItem src="/dawn.jpg" caption="Dawn">
 *     <img src="/dawn-small.jpg" alt="Boats at dawn" />
 *   </LightboxItem>
 *   <LightboxItem src="/noon.jpg" caption="Noon">
 *     <img src="/noon-small.jpg" alt="Boats at noon" />
 *   </LightboxItem>
 * </Lightbox>
 * ```
 */
export const Lightbox = React.forwardRef(
  (
    {
      children,
      className,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onItemChange,
      ...props
    },
    ref
  ) => {
    const lightboxRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        next: () => lightboxRef.current?.next?.(),
        previous: () => lightboxRef.current?.previous?.(),
        zoomIn: () => lightboxRef.current?.zoomIn?.(),
        zoomOut: () => lightboxRef.current?.zoomOut?.(),
        get element() {
          return lightboxRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = lightboxRef.current;
      if (!el) return;

      const handleWaShow = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onShow) onShow(e);
      };

      const handleWaAfterShow = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterShow) onAfterShow(e);
      };

      const handleWaHide = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onHide) onHide(e);
      };

      const handleWaAfterHide = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterHide) onAfterHide(e);
      };

      const handleWaItemChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onItemChange) onItemChange(e);
      };

      el.addEventListener('wa-show', handleWaShow);
      el.addEventListener('wa-after-show', handleWaAfterShow);
      el.addEventListener('wa-hide', handleWaHide);
      el.addEventListener('wa-after-hide', handleWaAfterHide);
      el.addEventListener('wa-item-change', handleWaItemChange);

      return () => {
        el.removeEventListener('wa-show', handleWaShow);
        el.removeEventListener('wa-after-show', handleWaAfterShow);
        el.removeEventListener('wa-hide', handleWaHide);
        el.removeEventListener('wa-after-hide', handleWaAfterHide);
        el.removeEventListener('wa-item-change', handleWaItemChange);
      };
    }, [onShow, onAfterShow, onHide, onAfterHide, onItemChange]);

    return (
      <wa-lightbox
        ref={lightboxRef}
        class={clsx('Lightbox', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-lightbox>
    );
  }
);

Lightbox.displayName = 'Lightbox';
