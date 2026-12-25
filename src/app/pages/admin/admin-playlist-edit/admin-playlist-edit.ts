import {Component, computed, inject, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {PlaylistEditSonglist} from '../../../features/Playlist/components/playlist-edit-songlist/playlist-edit-songlist';
import {TitleState} from '../../../features/appbar/state/title.state';
import {PlaylistsService} from '../../../features/Playlist/state/playlists/playlists.service';
import {findTheme} from '../../../features/Theme/data/themes';

@Component({
  selector: 'app-admin-playlist-edit',
  imports: [PlaylistEditSonglist],
  templateUrl: './admin-playlist-edit.html',
  styleUrl: './admin-playlist-edit.css',
})
export class AdminPlaylistEdit implements OnInit {
  private appTitle = inject(TitleState);
  private playlistsService = inject(PlaylistsService);
  private playlistId = inject(ActivatedRoute).snapshot.paramMap.get('id');

  // Background theme of the playlist shown on this page (ignores a playlist left over from another page)
  theme = computed(() => {
    const playlist = this.playlistsService.currentPlaylist();
    return playlist?.id === this.playlistId ? findTheme(playlist.theme) : undefined;
  });

  ngOnInit(): void {
    this.appTitle.setAppTitle('Playlist');
  }
}
