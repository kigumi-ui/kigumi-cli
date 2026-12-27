import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/video-playlist/video-playlist.js';
import './VideoPlaylist.css';
import type { WaVideoChangeEvent } from '@awesome.me/webawesome-pro/dist/events/video-change.js';

/**
 * Groups multiple videos into a playlist with next/previous navigation
 *
 * @example
 * ```tsx
 * <VideoPlaylist>
 *   <Video src="/intro.mp4" title="Intro" />
 *   <Video src="/deep-dive.mp4" title="Deep Dive" />
 * </VideoPlaylist>
 * ```
 */
export interface VideoPlaylistProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** The set of controls forwarded to each child video */
  controls?: 'none' | 'standard' | 'full';

  /** Icon library for the playlist's own icons, such as next and previous */
  'icon-library'?: string;

  /** Fires when another video is selected. */
  onVideoChange?: (event: WaVideoChangeEvent) => void;
}

export interface VideoPlaylistRef {
  /** Moves on to the following video. */
  next: () => void;

  /** Goes back one video. */
  previous: () => void;

  /** Selects a video by its position in the list. */
  goTo: (index: number) => void;
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
}

export const VideoPlaylist = forwardRef<VideoPlaylistRef, VideoPlaylistProps>(
  ({ children, className, onVideoChange, ...props }, ref) => {
    const videoplaylistRef = useRef<
      HTMLElement & {
        next?: () => void;
        previous?: () => void;
        goTo?: (index: number) => void;
      }
    >(null);

    const setVideoplaylistRef = useCallback(
      (el: typeof videoplaylistRef.current) => {
        videoplaylistRef.current = el;
      },
      []
    );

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
      const el = videoplaylistRef.current;
      if (!el) return;

      const handleVideoChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onVideoChange) onVideoChange(e as WaVideoChangeEvent);
      };

      el.addEventListener('wa-video-change', handleVideoChange);

      return () => {
        el.removeEventListener('wa-video-change', handleVideoChange);
      };
    }, [onVideoChange]);

    return (
      <wa-video-playlist
        ref={setVideoplaylistRef}
        class={clsx('VideoPlaylist', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-video-playlist>
    );
  }
);

VideoPlaylist.displayName = 'VideoPlaylist';
