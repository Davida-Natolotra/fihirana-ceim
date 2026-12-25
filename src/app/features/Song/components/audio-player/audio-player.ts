import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatSliderModule} from '@angular/material/slider';
import {SongAudioApi} from '../../api/songaudiofb/song-audio.api';

const VOLUME_KEY = 'audio-player-volume';

@Component({
  selector: 'app-audio-player',
  imports: [MatButtonModule, MatIconModule, MatSliderModule, MatProgressSpinnerModule],
  templateUrl: './audio-player.html',
  styleUrl: './audio-player.css',
})
export class AudioPlayer implements OnDestroy {
  audioId = input.required<string>();
  name = input<string>('');

  private audioApi = inject(SongAudioApi);
  private audioRef = viewChild.required<ElementRef<HTMLAudioElement>>('audio');

  src = signal<string | null>(null);
  loading = signal(true);
  failed = signal(false);
  playing = signal(false);
  current = signal(0);
  duration = signal(0);
  volume = signal(this.savedVolume());
  muted = signal(false);
  private seeking = false;

  volumeIcon = computed(() => {
    const volume = this.muted() ? 0 : this.volume();
    if (volume === 0) return 'volume_off';
    return volume < 0.5 ? 'volume_down' : 'volume_up';
  });

  constructor() {
    // Load the MP3 whenever the song's file changes (only audioId is tracked, not the player state)
    effect((onCleanup) => {
      const id = this.audioId();
      let active = true;
      untracked(() => this.reset());
      this.audioApi
        .loadAudio(id)
        .then((blob) => {
          if (!active) return;
          this.src.set(URL.createObjectURL(blob));
          this.loading.set(false);
        })
        .catch((error) => {
          console.error('Audio not loaded:', error);
          if (!active) return;
          this.loading.set(false);
          this.failed.set(true);
        });
      onCleanup(() => {
        active = false;
      });
    });

    effect(() => {
      const audio = this.audioRef().nativeElement;
      audio.volume = this.volume();
      audio.muted = this.muted();
    });
  }

  toggle() {
    const audio = this.audioRef().nativeElement;
    if (audio.paused) {
      audio.play().catch((error) => console.error('Playback failed:', error));
    } else {
      audio.pause();
    }
  }

  onLoadedMetadata() {
    const audio = this.audioRef().nativeElement;
    this.duration.set(Number.isFinite(audio.duration) ? audio.duration : 0);
    if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
      navigator.mediaSession.metadata = new MediaMetadata({title: this.name(), artist: 'Fihirana CEIM'});
    }
  }

  onTimeUpdate() {
    if (!this.seeking) this.current.set(this.audioRef().nativeElement.currentTime);
  }

  onEnded() {
    this.playing.set(false);
    this.current.set(0);
    this.audioRef().nativeElement.currentTime = 0;
  }

  startSeek() {
    this.seeking = true;
  }

  seek(seconds: number) {
    this.seeking = false;
    this.current.set(seconds);
    this.audioRef().nativeElement.currentTime = seconds;
  }

  setVolume(volume: number) {
    this.volume.set(volume);
    this.muted.set(volume === 0);
    localStorage.setItem(VOLUME_KEY, String(volume));
  }

  toggleMute() {
    if (this.muted() || this.volume() === 0) {
      if (this.volume() === 0) this.setVolume(0.8);
      this.muted.set(false);
    } else {
      this.muted.set(true);
    }
  }

  format(seconds: number): string {
    const total = Math.max(0, Math.floor(seconds));
    const m = Math.floor(total / 60);
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  ngOnDestroy(): void {
    this.audioRef().nativeElement.pause();
    this.revoke();
  }

  private reset() {
    this.revoke();
    this.loading.set(true);
    this.failed.set(false);
    this.playing.set(false);
    this.current.set(0);
    this.duration.set(0);
  }

  private revoke() {
    const url = this.src();
    if (url) URL.revokeObjectURL(url);
    this.src.set(null);
  }

  private savedVolume(): number {
    const saved = Number(localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(saved) && saved >= 0 && saved <= 1 && localStorage.getItem(VOLUME_KEY) !== null ? saved : 0.8;
  }
}
