import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/dialog/dialog.js';
import './Dialog.css';
import type { WaAfterHideEvent } from '@awesome.me/webawesome-pro/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome-pro/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome-pro/dist/events/hide.js';
import type { WaShowEvent } from '@awesome.me/webawesome-pro/dist/events/show.js';

/**
 * Dialogs display important prompts and information
 *
 * @example
 * ```tsx
 * // Using open prop (recommended)
 * import { useState } from 'react';
 *
 * function App() {
 *   const [open, setOpen] = useState(false);
 *
 *   return (
 *     <>
 *       <Button onClick={() => setOpen(true)}>Open Dialog</Button>
 *       <Dialog open={open} label="Dialog Title" onHide={() => setOpen(false)}>
 *         <p>Dialog content</p>
 *         <Button slot="footer" variant="brand" onClick={() => setOpen(false)}>
 *           Close
 *         </Button>
 *       </Dialog>
 *     </>
 *   );
 * }
 *
 * // Using ref methods (alternative)
 * import { useRef } from 'react';
 * const dialogRef = useRef<DialogRef>(null);
 *
 * <Button onClick={() => dialogRef.current?.show()}>Open Dialog</Button>
 * <Dialog ref={dialogRef} label="Dialog Title">
 *   <p>Dialog content</p>
 *   <Button slot="footer" variant="brand" onClick={() => dialogRef.current?.hide()}>
 *     Close
 *   </Button>
 * </Dialog>
 * ```
 */
export interface DialogProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onShow' | 'onAfterShow' | 'onHide' | 'onAfterHide' | 'dir'
> {
  /** Indicates whether or not the dialog is open */
  open?: boolean;

  /** The dialog's label as displayed in the header */
  label: string;

  /** Disables the header and removes the default close button */
  'without-header'?: boolean;

  /** When enabled, the dialog will be closed when the user clicks outside of it */
  'light-dismiss'?: boolean;

  /** Emitted when the dialog opens. */
  onShow?: (event: WaShowEvent) => void;

  /** Emitted after the dialog opens and all animations are complete. */
  onAfterShow?: (event: WaAfterShowEvent) => void;

  /** Emitted when the dialog is requested to close. Calling `event.preventDefault()` will prevent the dialog from closing. You can inspect `event.detail.source` to see which element caused the dialog to close. If the source is the dialog element itself, the user has pressed [[Escape]] or the dialog has been closed programmatically. Avoid using this unless closing the dialog will result in destructive behavior such as data loss. */
  onHide?: (event: WaHideEvent) => void;

  /** Emitted after the dialog closes and all animations are complete. */
  onAfterHide?: (event: WaAfterHideEvent) => void;
}

export interface DialogRef {
  show: () => void;
  hide: () => void;
  requestClose: () => void;
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
}

export const Dialog = forwardRef<DialogRef, DialogProps>(
  (
    {
      children,
      className,
      open,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      ...props
    },
    ref
  ) => {
    const dialogRef = useRef<
      HTMLElement & {
        show?: () => void;
        requestClose?: () => void;
        open?: boolean;
        updateComplete?: Promise<boolean>;
      }
    >(null);

    const setDialogRef = useCallback((el: HTMLElement | null) => {
      dialogRef.current = el as typeof dialogRef.current;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        show: () => dialogRef.current?.show?.(),
        hide: () => dialogRef.current?.requestClose?.(),
        requestClose: () => dialogRef.current?.requestClose?.(),
        get element() {
          return dialogRef.current;
        },
      }),
      []
    );

    // Sync open prop with dialog element
    useEffect(() => {
      const el = dialogRef.current;
      if (!el || open === undefined) return;

      const isOpen = el.open ?? false;
      if (open && !isOpen) {
        // Mounted with `open` set, the element has not rendered its inner
        // <dialog> yet, so show() would throw (#311). Setting `open` instead
        // would open it without returning focus to the trigger on close.
        let cancelled = false;
        void Promise.resolve(el.updateComplete).then(() => {
          if (!cancelled) el.show?.();
        });
        return () => {
          cancelled = true;
        };
      } else if (!open && isOpen) {
        el.requestClose?.();
      }
    }, [open]);

    // Setup event listeners
    useEffect(() => {
      const el = dialogRef.current;
      if (!el) return;

      const handleShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        onShow?.(e as WaShowEvent);
      };
      const handleAfterShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        onAfterShow?.(e as WaAfterShowEvent);
      };
      const handleHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        onHide?.(e as WaHideEvent);
      };
      const handleAfterHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        onAfterHide?.(e as WaAfterHideEvent);
      };

      el.addEventListener('wa-show', handleShow);
      el.addEventListener('wa-after-show', handleAfterShow);
      el.addEventListener('wa-hide', handleHide);
      el.addEventListener('wa-after-hide', handleAfterHide);

      return () => {
        el.removeEventListener('wa-show', handleShow);
        el.removeEventListener('wa-after-show', handleAfterShow);
        el.removeEventListener('wa-hide', handleHide);
        el.removeEventListener('wa-after-hide', handleAfterHide);
      };
    }, [onShow, onAfterShow, onHide, onAfterHide]);

    return createPortal(
      <wa-dialog
        ref={setDialogRef}
        class={clsx('Dialog', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-dialog>,
      document.body
    );
  }
);

Dialog.displayName = 'Dialog';
