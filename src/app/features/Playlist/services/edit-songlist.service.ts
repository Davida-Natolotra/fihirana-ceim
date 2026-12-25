import {inject, Injectable} from '@angular/core';
import {PlaylistInterface, Song} from '../models/playlist.interface';
import {PlaylistsfbService} from '../api/playlistfb/playlistsfb.service';
import {PlaylistsService} from '../state/playlists/playlists.service';
import {PlElementInterface} from '../../PlElement/models/pl-element.interface';

@Injectable({
  providedIn: 'root'
})
export class EditSonglistService {
  private playlistsfbService = inject(PlaylistsfbService);
  private playlistsService = inject(PlaylistsService);

  // Removes the entry at the given position (an element can appear several times in a playlist)
  removeSong(index: number, playlist_id: string | null) {
    this.saveSongs(playlist_id, (songs) => songs.filter((_, i) => i !== index));
  }

  addElement(element: PlElementInterface, playlist_id: string | null) {
    const entry: Song = {
      id: element.id,
      isExtra: false,
      isElement: true,
      title: element.type,
      color: element.color,
    };
    this.saveSongs(playlist_id, (songs) => [...songs, entry]);
  }

  // Gives the selected entries a shared group id
  combine(indexes: Iterable<number>, playlist_id: string | null) {
    const selected = new Set(indexes);
    const groupId = this.newGroupId();
    this.saveSongs(playlist_id, (songs) =>
      songs.map((song, i) => (selected.has(i) ? {...song, groupId} : song)),
    );
  }

  // Removes the group from the selected entries (back to the default background)
  uncombine(indexes: Iterable<number>, playlist_id: string | null) {
    const selected = new Set(indexes);
    this.saveSongs(playlist_id, (songs) =>
      songs.map((song, i) => {
        if (!selected.has(i)) return song;
        // Firestore rejects undefined values, so drop the field instead of setting it to undefined
        const {groupId, ...rest} = song;
        return rest;
      }),
    );
  }

  private saveSongs(playlist_id: string | null, change: (songs: Song[]) => Song[]) {
    const currentPlaylist = this.playlistsService.currentPlaylist();
    if (!currentPlaylist || !playlist_id) {
      console.error('Cannot update songs: no playlist loaded');
      return;
    }
    const updatedPlaylist: PlaylistInterface = {
      ...currentPlaylist,
      songs: change(currentPlaylist.songs || []),
    };
    this.playlistsfbService
      .updatePlaylist(playlist_id, updatedPlaylist)
      .subscribe({
        next: () => {
          this.playlistsService.setCurrentPlaylist(updatedPlaylist);
        },
        error: (err) => {
          console.error('Error updating playlist songs:', err);
        },
      });
  }

  private newGroupId(): string {
    return typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
}
