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
import type WaQrCode from '@awesome.me/webawesome/dist/components/qr-code/qr-code.js';
import './QrCode.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/qr-code/qr-code.js'));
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
 * Generates QR codes for encoding text, URLs, or data
 *
 * @example
 * ```tsx
 * // Basic usage
 * <QrCode />
 *
 * // With event handlers
 * <QrCode />
 *
 * ```
 */
export interface QrCodeProps extends Omit<HTMLAttributes<HTMLElement>, 'dir'> {
  /** The data to encode */
  value?: string;

  /** Accessible label */
  label?: string;

  /** Size in pixels */
  size?: number;

  /**
   * Fill color
   *
   * @deprecated Set the CSS color property on the QR code instead.
   */
  fill?: string;

  /**
   * Background color
   *
   * @deprecated Set the CSS background-color property on the QR code instead.
   */
  background?: string;

  /** Corner radius */
  radius?: number;

  /** Error correction level */
  'error-correction'?: 'L' | 'M' | 'Q' | 'H';

  /** URL or data URI of an image, such as a logo, drawn in the centre of the code */
  image?: string;

  /** Colour filled behind the centre image, so the code does not show through a transparent one */
  'image-background'?: string;

  /** Share of the code's error-correction capacity the centre image may take, from 0 to 1 (0.5 when unset); higher values scan less reliably */
  'image-coverage'?: number;
}

export interface QrCodeRef {
  /** Reference to the underlying HTML element */
  element: WaQrCode | null;
}

export const QrCode = forwardRef<QrCodeRef, QrCodeProps>(
  ({ children, className, ...props }, ref) => {
    const qrcodeRef = useRef<WaQrCode | null>(null);
    const setQrCodeRef = useCallback((el: WaQrCode | null) => {
      qrcodeRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return qrcodeRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-qr-code
        ref={setQrCodeRef}
        class={clsx('QrCode', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-qr-code>
    );
  }
);

QrCode.displayName = 'QrCode';
