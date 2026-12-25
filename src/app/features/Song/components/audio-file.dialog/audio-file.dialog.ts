import {Component, DestroyRef, inject, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {DecimalPipe} from '@angular/common';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {LyricInterface} from '../../../Lyrics/models/lyric.interface';
import {ExtraLyricInterface} from '../../../Lyrics/models/extra-lyric.interface';
import {SongService} from '../../state/song/song.service';
import {SongfbApi} from '../../api/songfb/songfb.api';
import {isMp3, MAX_AUDIO_SIZE, SongAudioApi} from '../../api/songaudiofb/song-audio.api';

@Component({
  selector: 'app-audio-file.dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule, MatProgressBarModule, DecimalPipe],
  templateUrl: './audio-file.dialog.html',
  styleUrl: './audio-file.dialog.css',
})
export class AudioFileDialog {
  data: LyricInterface | ExtraLyricInterface = inject(MAT_DIALOG_DATA);
  dialogRef = inject(MatDialogRef<AudioFileDialog>);
  private songService = inject(SongService);
  private songApi = inject(SongfbApi);
  private audioApi = inject(SongAudioApi);
  private destroyRef = inject(DestroyRef);

  protected readonly maxSizeMb = MAX_AUDIO_SIZE / 1024 / 1024;

  file = signal<File | null>(null);
  error = signal<string | null>(null);
  progress = signal<number | null>(null); // null = not uploading
  busy = signal(false);

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    input.value = ''; // allow choosing the same file again
    this.error.set(null);
    if (!file) return;
    if (!isMp3(file)) {
      this.file.set(null);
      this.error.set('Seuls les fichiers MP3 sont acceptés.');
      return;
    }
    if (file.size > MAX_AUDIO_SIZE) {
      this.file.set(null);
      this.error.set(`Le fichier dépasse ${this.maxSizeMb} Mo.`);
      return;
    }
    this.file.set(file);
  }

  upload() {
    const file = this.file();
    if (!file || this.busy()) return;
    const previousId = this.data?.audio?.id;
    this.busy.set(true);
    this.error.set(null);
    this.progress.set(0);

    this.audioApi
      .uploadAudio({songId: this.data?.id || '', isExtra: this.songService.songIsExtra(), file})
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (event) => {
          if (event.state === 'progress') {
            this.progress.set(event.percent);
            return;
          }
          this.saveAudio(event.audio);
          // One file per song: the new file replaces the previous one, which is deleted
          if (previousId && previousId !== event.audio.id) {
            this.audioApi.deleteAudio(previousId).catch((e) => console.warn('Old audio not deleted:', e));
          }
          this.dialogRef.close(event.audio);
        },
        error: (err) => {
          console.error('Audio upload failed:', err);
          this.busy.set(false);
          this.progress.set(null);
          this.error.set(this.describeError(err));
        },
      });
  }

  async remove() {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await this.audioApi.deleteAudio(this.data?.audio?.id);
      this.saveAudio(null);
      this.dialogRef.close(null);
    } catch (err) {
      console.error('Audio delete failed:', err);
      this.busy.set(false);
      this.error.set(this.describeError(err));
    }
  }

  private saveAudio(audio: LyricInterface['audio']) {
    this.songApi.updateSong({
      songId: this.data?.id || '',
      data: {...this.data, audio},
      isExtra: this.songService.songIsExtra(),
    });
  }

  private describeError(err: any): string {
    const code: string = err?.code ?? '';
    if (code === 'permission-denied') {
      return "Envoi refusé par les règles Firestore.";
    }
    if (code === 'resource-exhausted') {
      return 'Quota Firebase atteint. Réessayez plus tard.';
    }
    if (code === 'unavailable') {
      return 'Connexion interrompue. Réessayez.';
    }
    return "L'opération a échoué. Réessayez.";
  }
}
