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
import type WaVideo from '@awesome.me/webawesome/dist/components/video/video.js';
import './Video.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/video/video.js'));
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
 * Displays a video player with customizable controls, captions, and thumbnails
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Video />
 *
 * // With event handlers
 * <Video
 *   onTimeupdate={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<VideoRef>(null);
 * <button onClick={() => ref.current?.play()}>Call Method</button>
 * <Video ref={ref} />
 * ```
 */
export interface VideoProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onTimeupdate'
  | 'onPlay'
  | 'onPause'
  | 'onVolumechange'
  | 'onError'
  | 'onEnded'
  | 'onLoadedmetadata'
  | 'dir'
> {
  /** The set of controls to display */
  controls?: 'none' | 'standard' | 'full';

  /** The video source URL */
  src?: string;

  /** Picture to show until the video starts */
  poster?: string;

  /** The video title */
  title?: string;

  /** WebVTT file with the preview pictures for the timeline */
  thumbnails?: string;

  /** True while the video plays; the element sets it, so use play() and pause() */
  playing?: boolean;

  /** Turns the sound off */
  muted?: boolean;

  /** Volume, from 0 (silent) to 1 (full) */
  volume?: number;

  /** Starts the video as soon as it is on the page */
  autoplay?: boolean;

  /** Starts over at the end */
  loop?: boolean;

  /** Mutes the video from the start, as browsers require for autoplay */
  'autoplay-muted'?: boolean;

  /** Goes on playing when the user scrolls back to it */
  'autoplay-on-visible'?: boolean;

  /** The browser preload strategy */
  preload?: 'auto' | 'metadata' | 'none';

  /** Icon library for the player's buttons */
  'icon-library'?: string;

  onTimeupdate?: (event: Event) => void;

  onPlay?: (event: Event) => void;

  onPause?: (event: Event) => void;

  onVolumechange?: (event: Event) => void;

  onError?: (event: Event) => void;

  onEnded?: (event: Event) => void;

  onLoadedmetadata?: (event: Event) => void;
}

export interface VideoRef {
  play: () => void;

  pause: () => void;

  togglePlay: () => void;

  toggleMute: () => void;

  seek: (time: number) => void;

  setVolume: (volume: number) => void;

  setPlaybackRate: (rate: number) => void;

  requestFullscreen: () => void;

  exitFullscreen: () => void;

  getVideoElement: () => HTMLVideoElement | null | undefined;

  getState: () =>
    | {
        playing: boolean;
        currentTime: number;
        duration: number;
        volume: number;
        muted: boolean;
        playbackRate: number;
      }
    | undefined;
  /** Reference to the underlying HTML element */
  element: WaVideo | null;
}

export const Video = forwardRef<VideoRef, VideoProps>(
  (
    {
      children,
      className,
      onTimeupdate,
      onPlay,
      onPause,
      onVolumechange,
      onError,
      onEnded,
      onLoadedmetadata,
      ...props
    },
    ref
  ) => {
    const videoRef = useRef<WaVideo | null>(null);
    const setVideoRef = useCallback((el: WaVideo | null) => {
      videoRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          if (videoRef.current && typeof videoRef.current.play === 'function') {
            videoRef.current.play();
          }
        },
        pause: () => {
          if (
            videoRef.current &&
            typeof videoRef.current.pause === 'function'
          ) {
            videoRef.current.pause();
          }
        },
        togglePlay: () => {
          if (
            videoRef.current &&
            typeof videoRef.current.togglePlay === 'function'
          ) {
            videoRef.current.togglePlay();
          }
        },
        toggleMute: () => {
          if (
            videoRef.current &&
            typeof videoRef.current.toggleMute === 'function'
          ) {
            videoRef.current.toggleMute();
          }
        },
        seek: (time: number) => {
          if (videoRef.current && typeof videoRef.current.seek === 'function') {
            videoRef.current.seek(time);
          }
        },
        setVolume: (volume: number) => {
          if (
            videoRef.current &&
            typeof videoRef.current.setVolume === 'function'
          ) {
            videoRef.current.setVolume(volume);
          }
        },
        setPlaybackRate: (rate: number) => {
          if (
            videoRef.current &&
            typeof videoRef.current.setPlaybackRate === 'function'
          ) {
            videoRef.current.setPlaybackRate(rate);
          }
        },
        requestFullscreen: () => {
          if (
            videoRef.current &&
            typeof videoRef.current.requestFullscreen === 'function'
          ) {
            videoRef.current.requestFullscreen();
          }
        },
        exitFullscreen: () => {
          if (
            videoRef.current &&
            typeof videoRef.current.exitFullscreen === 'function'
          ) {
            videoRef.current.exitFullscreen();
          }
        },
        getVideoElement: () => {
          if (
            videoRef.current &&
            typeof videoRef.current.getVideoElement === 'function'
          ) {
            return videoRef.current.getVideoElement();
          }
          return undefined;
        },
        getState: () => {
          if (
            videoRef.current &&
            typeof videoRef.current.getState === 'function'
          ) {
            return videoRef.current.getState();
          }
          return undefined;
        },
        get element() {
          return videoRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = videoRef.current;
      if (!el) return;

      const handleTimeupdate = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onTimeupdate) onTimeupdate(e);
      };

      const handlePlay = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onPlay) onPlay(e);
      };

      const handlePause = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onPause) onPause(e);
      };

      const handleVolumechange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onVolumechange) onVolumechange(e);
      };

      const handleError = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onError) onError(e);
      };

      const handleEnded = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onEnded) onEnded(e);
      };

      const handleLoadedmetadata = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onLoadedmetadata) onLoadedmetadata(e);
      };

      el.addEventListener('timeupdate', handleTimeupdate);
      el.addEventListener('play', handlePlay);
      el.addEventListener('pause', handlePause);
      el.addEventListener('volumechange', handleVolumechange);
      el.addEventListener('error', handleError);
      el.addEventListener('ended', handleEnded);
      el.addEventListener('loadedmetadata', handleLoadedmetadata);

      return () => {
        el.removeEventListener('timeupdate', handleTimeupdate);
        el.removeEventListener('play', handlePlay);
        el.removeEventListener('pause', handlePause);
        el.removeEventListener('volumechange', handleVolumechange);
        el.removeEventListener('error', handleError);
        el.removeEventListener('ended', handleEnded);
        el.removeEventListener('loadedmetadata', handleLoadedmetadata);
      };
    }, [
      onTimeupdate,
      onPlay,
      onPause,
      onVolumechange,
      onError,
      onEnded,
      onLoadedmetadata,
    ]);

    return (
      <wa-video
        ref={setVideoRef}
        class={clsx('Video', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-video>
    );
  }
);

Video.displayName = 'Video';
