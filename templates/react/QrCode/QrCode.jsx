import React from 'react';
import clsx from 'clsx';
import './QrCode.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/qr-code/qr-code.js'));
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
 * Generates QR codes for encoding text, URLs, or data
 *
 * @typedef {Object} QrCodeProps
 * @property {string} [value] - The data to encode
 * @property {string} [label] - Accessible label
 * @property {number} [size] - Size in pixels
 * @property {string} [fill] - Deprecated: Set the CSS color property on the QR code instead.
 * @property {string} [background] - Deprecated: Set the CSS background-color property on the QR code instead.
 * @property {number} [radius] - Corner radius
 * @property {string} [error-correction] - Error correction level: L | M | Q | H
 * @property {string} [image] - URL or data URI of an image, such as a logo, drawn in the centre of the code
 * @property {string} [image-background] - Colour filled behind the centre image
 * @property {number} [image-coverage] - Share of the error-correction capacity the centre image may take, 0 to 1
 */

export const QrCode = React.forwardRef(({ className, ...props }, ref) => {
  React.useEffect(() => {
    ensureLoaded();
  }, []);

  return (
    <wa-qr-code
      ref={ref}
      class={clsx('QrCode', className)}
      {...hostProps(props)}
    />
  );
});

QrCode.displayName = 'QrCode';
