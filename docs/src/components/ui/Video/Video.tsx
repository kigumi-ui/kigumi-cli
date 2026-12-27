import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/video/video.js';
import './Video.css';

/**
 * Displays a video player with customizable controls, captions, and thumbnails
 *
 * @example
 * ```tsx
 * <Video src="/demo.mp4" poster="/demo.jpg" title="Demo" controls="full" />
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

  /** The poster image URL shown before playback */
  poster?: string;

  /** The video title */
  title?: string;

  /** URL to a WebVTT file for timeline thumbnail previews */
  thumbnails?: string;

  /** Whether the video is currently playing */
  playing?: boolean;

  /** Whether the video is muted */
  muted?: boolean;

  /** The volume level from 0 to 1 */
  volume?: number;

  /** Automatically start playback when connected */
  autoplay?: boolean;

  /** Restart playback when the video ends */
  loop?: boolean;

  /** Autoplay in a muted state */
  'autoplay-muted'?: boolean;

  /** Resume playback when scrolled back into view */
  'autoplay-on-visible'?: boolean;

  /** The browser preload strategy */
  preload?: 'auto' | 'metadata' | 'none';

  /** The icon library used for built-in control icons */
  'icon-library'?: string;

  /** Fires as the playback position moves. */
  onTimeupdate?: (event: Event) => void;

  /** Fires when the video starts to play. */
  onPlay?: (event: Event) => void;

  /** Fires when the video is paused. */
  onPause?: (event: Event) => void;

  /** Fires on a new volume or mute state. */
  onVolumechange?: (event: Event) => void;

  /** Fires when the video cannot be loaded or played. */
  onError?: (event: Event) => void;

  /** Fires when the video reaches its end. */
  onEnded?: (event: Event) => void;

  /** Fires when length and dimensions are known. */
  onLoadedmetadata?: (event: Event) => void;
}

export interface VideoRef {
  /** Starts playback. */
  play: () => void;

  /** Pauses playback. */
  pause: () => void;

  /** Plays a paused video, pauses a playing one. */
  togglePlay: () => void;

  /** Toggles the muted state. */
  toggleMute: () => void;

  /** Jumps to a position, in seconds. */
  seek: (time: number) => void;

  /** Sets the volume level. */
  setVolume: (volume: number) => void;

  /** Changes the speed; 1 is normal. */
  setPlaybackRate: (rate: number) => void;

  /** Enters fullscreen mode. */
  requestFullscreen: () => void;

  /** Exits fullscreen mode. */
  exitFullscreen: () => void;

  /** The `<video>` element inside. */
  getVideoElement: () => void;

  /** Whether it plays, its position and volume. */
  getState: () => void;
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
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
    const videoRef = useRef<
      HTMLElement & {
        play?: () => void;
        pause?: () => void;
        togglePlay?: () => void;
        toggleMute?: () => void;
        seek?: (time: number) => void;
        setVolume?: (volume: number) => void;
        setPlaybackRate?: (rate: number) => void;
        requestFullscreen?: () => void;
        exitFullscreen?: () => void;
        getVideoElement?: () => void;
        getState?: () => void;
      }
    >(null);

    const setVideoRef = useCallback((el: typeof videoRef.current) => {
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
            videoRef.current.getVideoElement();
          }
        },
        getState: () => {
          if (
            videoRef.current &&
            typeof videoRef.current.getState === 'function'
          ) {
            videoRef.current.getState();
          }
        },
        get element() {
          return videoRef.current;
        },
      }),
      []
    );

    useEffect(() => {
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
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-video>
    );
  }
);

Video.displayName = 'Video';
