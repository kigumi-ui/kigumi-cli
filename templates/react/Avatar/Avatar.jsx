import React from 'react';
import clsx from 'clsx';
import './Avatar.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/avatar/avatar.js'));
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
 * Avatars are used to represent a person or object
 *
 * @example
 * ```jsx
 * // With image
 * <Avatar image="https://example.com/avatar.jpg" label="User avatar" />
 *
 * // With initials
 * <Avatar initials="JD" label="John Doe" />
 *
 * // With custom icon
 * <Avatar label="Settings">
 *   <wa-icon slot="icon" name="gear" />
 * </Avatar>
 * ```
 *
 * @typedef {Object} AvatarProps
 * @property {string} [image] - The image source to use for the avatar
 * @property {string} label - A label for assistive devices (required)
 * @property {string} [initials] - Initials to use as fallback
 * @property {string} [loading] - How the browser should load the image
 * @property {string} [shape] - The shape of the avatar
 * @property {function} [onError] - Event fired when image fails to load
 */

export const Avatar = React.forwardRef(
  ({ children, className, onError, ...props }, ref) => {
    const elementRef = React.useRef(null);

    React.useImperativeHandle(ref, () => elementRef.current, []);

    React.useEffect(() => {
      ensureLoaded();
      const el = elementRef.current;
      if (!el || !onError) return;

      const handleError = (e) => {
        if (e.target !== e.currentTarget) return;
        onError(e);
      };

      el.addEventListener('wa-error', handleError);

      return () => {
        el.removeEventListener('wa-error', handleError);
      };
    }, [onError]);

    return (
      <wa-avatar
        ref={elementRef}
        class={clsx('Avatar', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-avatar>
    );
  }
);

Avatar.displayName = 'Avatar';
