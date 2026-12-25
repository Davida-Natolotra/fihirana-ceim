import {Component, inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {THEMES} from '../../data/themes';
import {PlaylistsfbService} from '../../../Playlist/api/playlistfb/playlistsfb.service';

export interface ThemePickerData {
  playlistId: string;
  current: string | null | undefined;
}

@Component({
  selector: 'app-theme-picker.dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './theme-picker.dialog.html',
  styleUrl: './theme-picker.dialog.css',
})
export class ThemePickerDialog {
  data: ThemePickerData = inject(MAT_DIALOG_DATA);
  dialogRef = inject(MatDialogRef<ThemePickerDialog>);
  private playlistsfbService = inject(PlaylistsfbService);

  protected readonly themes = THEMES;

  select(themeId: string | null) {
    if (themeId === (this.data.current ?? null)) {
      this.dialogRef.close();
      return;
    }
    this.playlistsfbService
      .setPlaylistTheme(this.data.playlistId, themeId)
      .subscribe(() => this.dialogRef.close(themeId));
  }
}
