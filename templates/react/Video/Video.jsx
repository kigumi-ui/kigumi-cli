import React from 'react';
import clsx from 'clsx';
import './Video.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/video/video.js'));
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
 * Displays a video player with customizable controls, captions, and thumbnails
 *
 * @example
 * ```jsx
 * // Basic usage
 * <Video src="/demo.mp4" poster="/demo.jpg" title="Demo" controls="full" />
 *
 * // Using ref methods
 * const videoRef = React.useRef(null);
 * <button onClick={() => videoRef.current?.play()}>Play</button>
 * <Video ref={videoRef} src="/demo.mp4" />
 * ```
 *
 * @typedef {Object} VideoProps
 * @property {string} [controls] - The set of controls to display: none | standard | full
 * @property {string} [src] - The video source URL
 * @property {string} [poster] - Picture to show until the video starts
 * @property {string} [title] - The video title
 * @property {string} [thumbnails] - WebVTT file with the preview pictures for the timeline
 * @property {boolean} [playing] - True while the video plays; the element sets it, so use play() and pause()
 * @property {boolean} [muted] - Turns the sound off
 * @property {number} [volume] - Volume, from 0 (silent) to 1 (full)
 * @property {boolean} [autoplay] - Starts the video as soon as it is on the page
 * @property {boolean} [loop] - Starts over at the end
 * @property {boolean} [autoplay-muted] - Mutes the video from the start, as browsers require for autoplay
 * @property {boolean} [autoplay-on-visible] - Goes on playing when the user scrolls back to it
 * @property {string} [preload] - The browser preload strategy: auto | metadata | none
 * @property {string} [icon-library] - Icon library for the player's buttons
 * @property {function} [onTimeupdate] - Fires as the playback position moves
 * @property {function} [onPlay] - Event fired when playback begins
 * @property {function} [onPause] - Event fired when playback stops
 * @property {function} [onVolumechange] - Fires on a new volume or mute state
 * @property {function} [onError] - Fires when the video cannot be loaded or played
 * @property {function} [onEnded] - Event fired when playback ends
 * @property {function} [onLoadedmetadata] - Fires when length and dimensions are known
 */

export const Video = React.forwardRef(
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
    const videoRef = React.useRef(null);

    React.useImperativeHandle(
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
        seek: (time) => {
          if (videoRef.current && typeof videoRef.current.seek === 'function') {
            videoRef.current.seek(time);
          }
        },
        setVolume: (volume) => {
          if (
            videoRef.current &&
            typeof videoRef.current.setVolume === 'function'
          ) {
            videoRef.current.setVolume(volume);
          }
        },
        setPlaybackRate: (rate) => {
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

    React.useEffect(() => {
      ensureLoaded();
      const el = videoRef.current;
      if (!el) return;

      const handleTimeupdate = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onTimeupdate) onTimeupdate(e);
      };

      const handlePlay = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onPlay) onPlay(e);
      };

      const handlePause = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onPause) onPause(e);
      };

      const handleVolumechange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onVolumechange) onVolumechange(e);
      };

      const handleError = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onError) onError(e);
      };

      const handleEnded = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onEnded) onEnded(e);
      };

      const handleLoadedmetadata = (e) => {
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
        ref={videoRef}
        class={clsx('Video', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-video>
    );
  }
);

Video.displayName = 'Video';
