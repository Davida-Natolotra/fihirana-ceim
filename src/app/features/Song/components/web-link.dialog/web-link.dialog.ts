import {Component, computed, inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule, MatIconRegistry} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {DomSanitizer} from '@angular/platform-browser';
import {LyricInterface} from '../../../Lyrics/models/lyric.interface';
import {ExtraLyricInterface} from '../../../Lyrics/models/extra-lyric.interface';
import {SongService} from '../../state/song/song.service';
import {SongfbApi} from '../../api/songfb/songfb.api';
import {linkPlatform, normalizeWebLink} from '../../../../shared/web-link.fn';
import {registerBrandIcons} from '../../../../shared/brand-icons';

function webLinkValidator(control: AbstractControl): ValidationErrors | null {
  const value = (control.value ?? '').trim();
  return !value || normalizeWebLink(value) ? null : {webLink: true};
}

@Component({
  selector: 'app-web-link.dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatInputModule, MatIconModule, MatButtonModule],
  templateUrl: './web-link.dialog.html',
  styleUrl: './web-link.dialog.css',
})
export class WebLinkDialog {
  data: LyricInterface | ExtraLyricInterface = inject(MAT_DIALOG_DATA);
  songService = inject(SongService);
  songApi = inject(SongfbApi);
  dialogRef = inject(MatDialogRef<WebLinkDialog>);

  form = inject(FormBuilder).group({
    link: [this.data?.webLink || '', [webLinkValidator]],
  });

  // Site detected from what is typed, shown as a preview
  private linkValue = toSignal(this.form.controls.link.valueChanges, {initialValue: this.form.controls.link.value});
  platform = computed(() => linkPlatform(this.linkValue()));

  constructor() {
    registerBrandIcons(inject(MatIconRegistry), inject(DomSanitizer));
  }

  submit() {
    if (this.form.invalid) return;
    const webLink = normalizeWebLink(this.form.controls.link.value);
    this.save(webLink);
  }

  remove() {
    this.save(null);
  }

  private save(webLink: string | null) {
    this.songApi.updateSong({
      songId: this.data?.id || '',
      data: {...this.data, webLink},
      isExtra: this.songService.songIsExtra(),
    });
    this.dialogRef.close(webLink);
  }
}
