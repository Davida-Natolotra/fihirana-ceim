import {Component, computed, inject} from '@angular/core';
import {DomSanitizer} from '@angular/platform-browser';
import {Router} from '@angular/router';
import {PlaylistsService} from '../../../features/Playlist/state/playlists/playlists.service';
import {SongRead} from '../../../features/Song/components/song-read/song-read';
import {MatAnchor, MatButtonModule} from '@angular/material/button';
import {SongService} from '../../../features/Song/state/song/song.service';
import {MatIconModule, MatIconRegistry} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {linkPlatform, normalizeWebLink} from '../../../shared/web-link.fn';
import {registerBrandIcons} from '../../../shared/brand-icons';
import {AudioPlayer} from '../../../features/Song/components/audio-player/audio-player';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {MatCardModule} from '@angular/material/card';

@Component({
  selector: 'app-song',
  imports: [SongRead, MatButtonModule, MatAnchor, MatIconModule, MatTab, MatTabGroup, MatCardModule, MatTooltipModule, AudioPlayer],
  templateUrl: './song.html',
  styleUrl: './song.css',
})
export class Song {
  currentPlaylist = inject(PlaylistsService).currentPlaylist;
  songService = inject(SongService);

  private router = inject(Router);

  // Web link of the song and the site it points to (YouTube, Spotify, Facebook...)
  webLink = computed(() => normalizeWebLink(this.songService.currentSong()?.webLink));
  linkPlatform = computed(() => linkPlatform(this.webLink()));

  constructor() {
    registerBrandIcons(inject(MatIconRegistry), inject(DomSanitizer));
  }


  goBack() {
    if (this.songService.songIsAdmin()) {
      this.router.navigate(['playlist-edit', this.currentPlaylist()!.id]);
    } else {
      this.router.navigate(['playlist', this.currentPlaylist()!.id]);
    }
  }
}
