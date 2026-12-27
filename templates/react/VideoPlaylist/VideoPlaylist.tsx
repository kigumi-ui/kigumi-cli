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
import type WaVideoPlaylist from '@awesome.me/webawesome/dist/components/video-playlist/video-playlist.js';
import type { WaVideoChangeEvent } from '@awesome.me/webawesome/dist/events/video-change.js';
import './VideoPlaylist.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/video-playlist/video-playlist.js'));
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
 * Several videos in one player, with a list to choose from
 *
 * @example
 * ```tsx
 * // Basic usage
 * <VideoPlaylist />
 *
 * // With event handlers
 * <VideoPlaylist
 *   onVideoChange={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<VideoPlaylistRef>(null);
 * <button onClick={() => ref.current?.next()}>Call Method</button>
 * <VideoPlaylist ref={ref} />
 * ```
 */
export interface VideoPlaylistProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onVideoChange' | 'dir'
> {
  /** Controls every video in the list shows */
  controls?: 'none' | 'standard' | 'full';

  /** Icon library for the playlist's own icons, such as next and previous */
  'icon-library'?: string;

  onVideoChange?: (event: WaVideoChangeEvent) => void;
}

export interface VideoPlaylistRef {
  next: () => void;

  previous: () => void;

  goTo: (index: number) => void;
  /** Reference to the underlying HTML element */
  element: WaVideoPlaylist | null;
}

export const VideoPlaylist = forwardRef<VideoPlaylistRef, VideoPlaylistProps>(
  ({ children, className, onVideoChange, ...props }, ref) => {
    const videoplaylistRef = useRef<WaVideoPlaylist | null>(null);
    const setVideoPlaylistRef = useCallback((el: WaVideoPlaylist | null) => {
      videoplaylistRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        next: () => {
          if (
            videoplaylistRef.current &&
            typeof videoplaylistRef.current.next === 'function'
          ) {
            videoplaylistRef.current.next();
          }
        },
        previous: () => {
          if (
            videoplaylistRef.current &&
            typeof videoplaylistRef.current.previous === 'function'
          ) {
            videoplaylistRef.current.previous();
          }
        },
        goTo: (index: number) => {
          if (
            videoplaylistRef.current &&
            typeof videoplaylistRef.current.goTo === 'function'
          ) {
            videoplaylistRef.current.goTo(index);
          }
        },
        get element() {
          return videoplaylistRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = videoplaylistRef.current;
      if (!el) return;

      const handleWaVideoChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onVideoChange) onVideoChange(e as WaVideoChangeEvent);
      };

      el.addEventListener('wa-video-change', handleWaVideoChange);

      return () => {
        el.removeEventListener('wa-video-change', handleWaVideoChange);
      };
    }, [onVideoChange]);

    return (
      <wa-video-playlist
        ref={setVideoPlaylistRef}
        class={clsx('VideoPlaylist', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-video-playlist>
    );
  }
);

VideoPlaylist.displayName = 'VideoPlaylist';
