import React from 'react';
import clsx from 'clsx';
import './VideoPlaylist.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/video-playlist/video-playlist.js'));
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
 * Several videos in one player, with a list to choose from
 *
 * @example
 * ```jsx
 * // Basic usage
 * <VideoPlaylist>
 *   <Video src="/intro.mp4" title="Intro" />
 *   <Video src="/deep-dive.mp4" title="Deep Dive" />
 * </VideoPlaylist>
 *
 * // Using ref methods
 * const playlistRef = React.useRef(null);
 * <button onClick={() => playlistRef.current?.next()}>Next</button>
 * <VideoPlaylist ref={playlistRef}>…</VideoPlaylist>
 * ```
 *
 * @typedef {Object} VideoPlaylistProps
 * @property {string} [controls] - Controls every video in the list shows: none | standard | full
 * @property {string} [icon-library] - Icon library for the playlist's own icons, such as next and previous
 * @property {function} [onVideoChange] - Fires when another video is selected
 */

export const VideoPlaylist = React.forwardRef(
  ({ children, className, onVideoChange, ...props }, ref) => {
    const videoplaylistRef = React.useRef(null);

    React.useImperativeHandle(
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
        goTo: (index) => {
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

    React.useEffect(() => {
      ensureLoaded();
      const el = videoplaylistRef.current;
      if (!el) return;

      const handleVideoChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onVideoChange) onVideoChange(e);
      };

      el.addEventListener('wa-video-change', handleVideoChange);

      return () => {
        el.removeEventListener('wa-video-change', handleVideoChange);
      };
    }, [onVideoChange]);

    return (
      <wa-video-playlist
        ref={videoplaylistRef}
        class={clsx('VideoPlaylist', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-video-playlist>
    );
  }
);

VideoPlaylist.displayName = 'VideoPlaylist';
