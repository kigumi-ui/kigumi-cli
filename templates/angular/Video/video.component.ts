import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  ChangeDetectorRef,
  AfterViewInit,
  inject,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import type WaElement from '@awesome.me/webawesome/dist/components/video/video.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/video/video.js'));
}

/**
 * Displays a video player with customizable controls, captions, and thumbnails
 *
 * @see https://webawesome.com/docs/components/video
 *
 * @remarks Inside `<k-video-playlist>`, write `<wa-video>` with this component imported. `<k-video>` is for one on its own.
 */
@Component({
  selector: 'k-video, wa-video:not([data-kigumi])',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: {
    '[attr.controls]': "hostAttribute('controls', controls)",
    '[attr.src]': "hostAttribute('src', src)",
    '[attr.poster]': "hostAttribute('poster', poster)",
    '[attr.title]': "hostAttribute('title', title)",
    '[attr.thumbnails]': "hostAttribute('thumbnails', thumbnails)",
    '[attr.playing]': "hostAttribute('playing', playing || null)",
    '[attr.muted]': "hostAttribute('muted', muted || null)",
    '[attr.volume]': "hostAttribute('volume', volume)",
    '[attr.autoplay]': "hostAttribute('autoplay', autoplay || null)",
    '[attr.loop]': "hostAttribute('loop', loop || null)",
    '[attr.autoplay-muted]':
      "hostAttribute('autoplay-muted', autoplayMuted || null)",
    '[attr.autoplay-on-visible]':
      "hostAttribute('autoplay-on-visible', autoplayOnVisible || null)",
    '[attr.preload]': "hostAttribute('preload', preload)",
    '[attr.icon-library]': "hostAttribute('icon-library', iconLibrary)",
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @if (isElement) {
      <ng-container [ngTemplateOutlet]="content" />
    } @else {
      <wa-video
        #element
        data-kigumi
        [attr.controls]="controls"
        [attr.src]="src"
        [attr.poster]="poster"
        [attr.title]="title"
        [attr.thumbnails]="thumbnails"
        [attr.playing]="playing || null"
        [attr.muted]="muted || null"
        [attr.volume]="volume"
        [attr.autoplay]="autoplay || null"
        [attr.loop]="loop || null"
        [attr.autoplay-muted]="autoplayMuted || null"
        [attr.autoplay-on-visible]="autoplayOnVisible || null"
        [attr.preload]="preload"
        [attr.icon-library]="iconLibrary"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </wa-video>
    }
  `,
  styleUrl: './video.component.css',
})
export class VideoComponent implements AfterViewInit, OnDestroy {
  private hostRef = inject(ElementRef<HTMLElement>);
  private changeDetector = inject(ChangeDetectorRef);
  /** Whether the consumer wrote `<wa-video>`, so this host is the element. */
  protected isElement = this.hostRef.nativeElement.localName === 'wa-video';
  @ViewChild('element') private innerRef?: ElementRef<WaElement>;
  /** The `wa-video` element, on either tag. */
  get elementRef(): ElementRef<WaElement> {
    if (this.isElement) return this.hostRef;
    // Read before the first change detection: render the element now
    if (!this.innerRef) this.changeDetector.detectChanges();
    return this.innerRef ?? this.hostRef;
  }

  /** The set of controls to display */
  @Input() controls?: 'none' | 'standard' | 'full';
  /** The video source URL */
  @Input() src?: string;
  /** Picture to show until the video starts */
  @Input() poster?: string;
  /** The video title */
  @Input() title?: string;
  /** WebVTT file with the preview pictures for the timeline */
  @Input() thumbnails?: string;
  /** True while the video plays; the element sets it, so use play() and pause() */
  @Input() playing?: boolean;
  /** Turns the sound off */
  @Input() muted?: boolean;
  /** Volume, from 0 (silent) to 1 (full) */
  @Input() volume?: number;
  /** Starts the video as soon as it is on the page */
  @Input() autoplay?: boolean;
  /** Starts over at the end */
  @Input() loop?: boolean;
  /** Mutes the video from the start, as browsers require for autoplay */
  @Input() autoplayMuted?: boolean;
  /** Goes on playing when the user scrolls back to it */
  @Input() autoplayOnVisible?: boolean;
  /** The browser preload strategy */
  @Input() preload?: 'auto' | 'metadata' | 'none';
  /** Icon library for the player's buttons */
  @Input() iconLibrary?: string;

  @Output() timeupdate = new EventEmitter<Event>();
  @Output() playEvent = new EventEmitter<Event>();
  @Output() pauseEvent = new EventEmitter<Event>();
  @Output() volumechange = new EventEmitter<Event>();
  @Output() error = new EventEmitter<Event>();
  @Output() ended = new EventEmitter<Event>();
  @Output() loadedmetadata = new EventEmitter<Event>();

  private cleanups: (() => void)[] = [];

  /** On `<k-video>`, what the consumer wrote there stays as it is. */
  protected hostAttribute(name: string, value: unknown): unknown {
    return this.isElement
      ? value
      : this.hostRef.nativeElement.getAttribute(name);
  }

  ngAfterViewInit(): void {
    ensureLoaded();
    const el = this.elementRef.nativeElement;

    if (!this.isElement) {
      // Forward host attributes to inner wa-* element
      const host = this.hostRef.nativeElement;
      const hostStyle = host.getAttribute('style');
      if (hostStyle) {
        el.setAttribute('style', hostStyle);
        host.removeAttribute('style');
      }
      // When slotted, override display:contents so ::slotted() margins apply
      if (host.hasAttribute('slot')) {
        host.style.display = 'inline';
      }
    }

    const handlePlayEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.playEvent.emit(e);
    };
    el.addEventListener('play', handlePlayEvent);
    this.cleanups.push(() => el.removeEventListener('play', handlePlayEvent));
    const handlePauseEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.pauseEvent.emit(e);
    };
    el.addEventListener('pause', handlePauseEvent);
    this.cleanups.push(() => el.removeEventListener('pause', handlePauseEvent));
    // On <wa-video> Angular already calls these handlers for the DOM event
    if (!this.isElement) {
      const handleTimeupdate = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        this.timeupdate.emit(e);
      };
      el.addEventListener('timeupdate', handleTimeupdate);
      this.cleanups.push(() =>
        el.removeEventListener('timeupdate', handleTimeupdate)
      );
      const handleVolumechange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        this.volumechange.emit(e);
      };
      el.addEventListener('volumechange', handleVolumechange);
      this.cleanups.push(() =>
        el.removeEventListener('volumechange', handleVolumechange)
      );
      const handleError = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        this.error.emit(e);
      };
      el.addEventListener('error', handleError);
      this.cleanups.push(() => el.removeEventListener('error', handleError));
      const handleEnded = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        this.ended.emit(e);
      };
      el.addEventListener('ended', handleEnded);
      this.cleanups.push(() => el.removeEventListener('ended', handleEnded));
      const handleLoadedmetadata = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        this.loadedmetadata.emit(e);
      };
      el.addEventListener('loadedmetadata', handleLoadedmetadata);
      this.cleanups.push(() =>
        el.removeEventListener('loadedmetadata', handleLoadedmetadata)
      );
    }
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  play(): void {
    (this.elementRef.nativeElement as unknown as { play: () => void }).play();
  }
  pause(): void {
    (this.elementRef.nativeElement as unknown as { pause: () => void }).pause();
  }
  togglePlay(): void {
    (
      this.elementRef.nativeElement as unknown as { togglePlay: () => void }
    ).togglePlay();
  }
  toggleMute(): void {
    (
      this.elementRef.nativeElement as unknown as { toggleMute: () => void }
    ).toggleMute();
  }
  seek(time: number): void {
    (
      this.elementRef.nativeElement as unknown as {
        seek: (time: number) => void;
      }
    ).seek(time);
  }
  setVolume(volume: number): void {
    (
      this.elementRef.nativeElement as unknown as {
        setVolume: (volume: number) => void;
      }
    ).setVolume(volume);
  }
  setPlaybackRate(rate: number): void {
    (
      this.elementRef.nativeElement as unknown as {
        setPlaybackRate: (rate: number) => void;
      }
    ).setPlaybackRate(rate);
  }
  requestFullscreen(): Promise<void> {
    return (
      this.elementRef.nativeElement as unknown as {
        requestFullscreen: () => Promise<void>;
      }
    ).requestFullscreen();
  }
  exitFullscreen(): Promise<void> {
    return (
      this.elementRef.nativeElement as unknown as {
        exitFullscreen: () => Promise<void>;
      }
    ).exitFullscreen();
  }
  getVideoElement(): HTMLVideoElement | null {
    return (
      this.elementRef.nativeElement as unknown as {
        getVideoElement: () => HTMLVideoElement | null;
      }
    ).getVideoElement();
  }
  getState(): {
    playing: boolean;
    currentTime: number;
    duration: number;
    volume: number;
    muted: boolean;
    playbackRate: number;
  } {
    return (
      this.elementRef.nativeElement as unknown as {
        getState: () => {
          playing: boolean;
          currentTime: number;
          duration: number;
          volume: number;
          muted: boolean;
          playbackRate: number;
        };
      }
    ).getState();
  }
}
