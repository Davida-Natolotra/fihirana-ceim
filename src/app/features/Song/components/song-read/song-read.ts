import {ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit,} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';

import {PlaylistsService} from '../../../Playlist/state/playlists/playlists.service';
import {PlaylistsfbService} from '../../../Playlist/api/playlistfb/playlistsfb.service';
import {SongService} from '../../state/song/song.service';
import {ActivatedRoute} from '@angular/router';
import {Lyric} from '../../../Lyrics/components/lyric/lyric';
import {MatFabButton} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatMenuModule} from '@angular/material/menu';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatButtonModule} from '@angular/material/button';
import {LyricTextSizeService} from '../../../Lyrics/state/text-size/lyric-text-size.service';
import {LyricInterface} from '../../../Lyrics/models/lyric.interface';
import {ExtraLyricInterface} from '../../../Lyrics/models/extra-lyric.interface';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {EditKeyDialog} from '../edit-key.dialog/edit-key.dialog';
import {EditStructureDialog} from '../edit-structure.dialog/edit-structure.dialog';
import {WebLinkDialog} from '../web-link.dialog/web-link.dialog';
import {AudioFileDialog} from '../audio-file.dialog/audio-file.dialog';
import {SongfbApi} from '../../api/songfb/songfb.api';
import {TitleState} from '../../../appbar/state/title.state';

@Component({
  selector: 'app-song-read',
  imports: [Lyric, MatIconModule, MatDialogModule, MatFabButton, MatMenuModule, MatTooltipModule, MatButtonModule],
  templateUrl: './song-read.html',
  styleUrl: './song-read.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SongRead implements OnInit {

  currentPlaylist = inject(PlaylistsService).currentPlaylist;
  playlistFbService = inject(PlaylistsfbService);
  songService = inject(SongService);
  songApi = inject(SongfbApi)
  readonly dialog = inject(MatDialog);
  readonly textSize = inject(LyricTextSizeService);
  appTitle = inject(TitleState)
  private destroyRef = inject(DestroyRef);
  private route = inject(ActivatedRoute);
  id = this.route.snapshot.paramMap.get('id');
  extra = this.route.snapshot.url.some((segment) =>
    segment.path.includes('extralyric')
  );

  ngOnInit(): void {
    if (this.id) {
      this.songApi
        .fetchSong({songId: this.id, isExtra: this.extra})
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((song) => {
          this.songService.setCurrentSong(song);
          this.appTitle.setAppTitle(song.title)
        });
      this.songService.setSongExtra(this.extra);
    }
  }

  editKeyDialog() {
    this.dialog.open(EditKeyDialog, {
      data: this.songService.currentSong() as LyricInterface | ExtraLyricInterface,
    });
  }

  editStructureDialog() {
    this.dialog.open(EditStructureDialog, {
      data: this.songService.currentSong() as LyricInterface | ExtraLyricInterface,
    });
  }

  webLinkDialog() {
    this.dialog.open(WebLinkDialog, {
      data: this.songService.currentSong() as LyricInterface | ExtraLyricInterface,
    });
  }

  audioFileDialog() {
    this.dialog.open(AudioFileDialog, {
      data: this.songService.currentSong() as LyricInterface | ExtraLyricInterface,
      disableClose: true, // keep the dialog open while a file is uploading
    });
  }
}
