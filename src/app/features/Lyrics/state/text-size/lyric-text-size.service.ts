import {computed, Injectable, signal} from '@angular/core';

const STORAGE_KEY = 'lyric-text-scale';
export const MIN_TEXT_SCALE = 0.7;
export const MAX_TEXT_SCALE = 2;
const STEP = 0.1;

// User's lyric text size, relative to the automatic size (1 = auto-fit, no wrapped lines).
// Saved on the device so it is kept between visits.
@Injectable({
  providedIn: 'root',
})
export class LyricTextSizeService {
  readonly scale = signal(this.load());
  readonly percent = computed(() => Math.round(this.scale() * 100));
  readonly canDecrease = computed(() => this.scale() > MIN_TEXT_SCALE + 0.001);
  readonly canIncrease = computed(() => this.scale() < MAX_TEXT_SCALE - 0.001);
  readonly isAuto = computed(() => Math.abs(this.scale() - 1) < 0.001);

  increase() {
    this.set(this.scale() + STEP);
  }

  decrease() {
    this.set(this.scale() - STEP);
  }

  reset() {
    this.set(1);
  }

  private set(value: number) {
    const scale = Math.round(Math.min(MAX_TEXT_SCALE, Math.max(MIN_TEXT_SCALE, value)) * 10) / 10;
    this.scale.set(scale);
    localStorage.setItem(STORAGE_KEY, String(scale));
  }

  private load(): number {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    return saved >= MIN_TEXT_SCALE && saved <= MAX_TEXT_SCALE ? saved : 1;
  }
}
