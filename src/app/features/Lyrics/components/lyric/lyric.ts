import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Input,
  OnChanges,
  signal,
} from '@angular/core';
import {LyricTextSizeService} from '../../state/text-size/lyric-text-size.service';
import {LyricInterface} from '../../models/lyric.interface';
import {MatCardModule} from '@angular/material/card';
import {MatDividerModule} from '@angular/material/divider';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatListModule} from '@angular/material/list';
import {MatToolbarModule} from '@angular/material/toolbar';

@Component({
  selector: 'app-lyric',
  imports: [
    MatCardModule,
    MatDividerModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatToolbarModule,
  ],
  templateUrl: './lyric.html',
  styleUrl: './lyric.css',
  host: {
    '[style.--lyric-font-size]': "fontSize() + 'px'",
  },
})
export class Lyric implements OnChanges {
  @Input({required: true}) lyric!: LyricInterface;
  @Input({required: true}) extra!: boolean;
  @Input({required: true}) louange!: boolean;
  @Input({required: true}) carder!: boolean;

  private host: ElementRef<HTMLElement> = inject(ElementRef);
  private textSize = inject(LyricTextSizeService);

  // Largest size at which every line of the song fits on one row
  private fitSize = signal(MAX_FONT_SIZE);
  // Final size: the automatic size, adjusted by the user's "Taille du texte" setting
  fontSize = computed(() => Math.round(this.fitSize() * this.textSize.scale() * 10) / 10);

  private canvas?: CanvasRenderingContext2D | null;
  private frame = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.scheduleFit());
      observer.observe(this.host.nativeElement);
      document.fonts?.ready.then(() => this.scheduleFit());
      this.scheduleFit();
      destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(this.frame);
      });
    });
  }

  ngOnChanges(): void {
    // New song: measure again once its lines are on the page
    this.scheduleFit();
  }

  private scheduleFit() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.fit());
  }

  // Measures each line at a reference size and finds the size where the longest one just fits its block
  private fit() {
    const blocks = this.host.nativeElement.querySelectorAll<HTMLElement>('.lyric-lines, .lyric-lines-chorus');
    if (!blocks.length) return;
    this.canvas ??= document.createElement('canvas').getContext('2d');
    const ctx = this.canvas;
    if (!ctx) return;

    let size = MAX_FONT_SIZE;
    blocks.forEach((block) => {
      const style = getComputedStyle(block);
      const available =
        block.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - SAFETY_PX;
      if (available <= 0) return;
      ctx.font = `${style.fontStyle} ${style.fontWeight} ${REFERENCE_SIZE}px ${style.fontFamily}`;
      // Letter spacing is set in em by the theme, so it grows with the font size
      const fontPx = parseFloat(style.fontSize) || REFERENCE_SIZE;
      const spacingEm = (parseFloat(style.letterSpacing) || 0) / fontPx;
      block.querySelectorAll<HTMLElement>('.lyric-line').forEach((line) => {
        const text = (line.textContent ?? '').trim();
        if (!text) return;
        const widthPerPx = ctx.measureText(text).width / REFERENCE_SIZE + spacingEm * text.length;
        size = Math.min(size, available / widthPerPx);
      });
    });

    const fitted = Math.max(MIN_FONT_SIZE, Math.floor(size * 10) / 10);
    if (Math.abs(fitted - this.fitSize()) >= 0.1) this.fitSize.set(fitted);
  }
}

const MAX_FONT_SIZE = 17; // Largest automatic size; short songs are not blown up
const MIN_FONT_SIZE = 11; // Below this a very long line wraps rather than becoming unreadable
const REFERENCE_SIZE = 100;
const SAFETY_PX = 4;
