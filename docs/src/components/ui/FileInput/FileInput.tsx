import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/file-input/file-input.js';
import './FileInput.css';
import type { WaInvalidEvent } from '@awesome.me/webawesome-pro/dist/events/invalid.js';

/**
 * File inputs allow users to select and upload files from their device
 *
 * @example
 * ```tsx
 * // Basic usage
 * <FileInput />
 *
 * // With event handlers
 * <FileInput
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<FileInputRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <FileInput ref={ref} />
 * ```
 */
export interface FileInputProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onInput' | 'onChange' | 'onFocus' | 'onBlur' | 'onInvalid' | 'dir'
> {
  /** Accessible label for the input */
  label?: string;

  /** Descriptive hint text */
  hint?: string;

  /** Accepted file types (MIME types or extensions) */
  accept?: string;

  /** Camera or mic to open directly on phones and tablets: user (front) or environment (rear) */
  capture?: 'user' | 'environment';

  /** Allow multiple file selection */
  multiple?: boolean;

  /** Disables the input */
  disabled?: boolean;

  /** Makes field mandatory */
  required?: boolean;

  /**
   * Input size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** The name of the control, submitted with form data */
  name?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Fires when the user picks, drops or removes a file. */
  onInput?: (event: Event) => void;

  /** Fires when the list of files is different. */
  onChange?: (event: Event) => void;

  /** Fires when the drop area gets focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Fires when focus leaves the drop area. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface FileInputRef {
  /** Moves focus to the drop area. */
  focus: (options: FocusOptions) => void;

  /** Takes focus away from the drop area. */
  blur: () => void;
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
}

export const FileInput = forwardRef<FileInputRef, FileInputProps>(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onFocus,
      onBlur,
      onInvalid,
      ...props
    },
    ref
  ) => {
    const fileinputRef = useRef<
      HTMLElement & {
        focus?: (options: FocusOptions) => void;
        blur?: () => void;
      }
    >(null);

    const setFileinputRef = useCallback((el: typeof fileinputRef.current) => {
      fileinputRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options: FocusOptions) => {
          if (
            fileinputRef.current &&
            typeof fileinputRef.current.focus === 'function'
          ) {
            fileinputRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            fileinputRef.current &&
            typeof fileinputRef.current.blur === 'function'
          ) {
            fileinputRef.current.blur();
          }
        },
        get element() {
          return fileinputRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      const el = fileinputRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focus', handleFocus);
      el.addEventListener('blur', handleBlur);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focus', handleFocus);
        el.removeEventListener('blur', handleBlur);
        el.removeEventListener('wa-invalid', handleInvalid);
      };
    }, [onInput, onChange, onFocus, onBlur, onInvalid]);

    return (
      <wa-file-input
        ref={setFileinputRef}
        class={clsx('FileInput', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-file-input>
    );
  }
);

FileInput.displayName = 'FileInput';
