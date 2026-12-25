import {inject, Injectable} from '@angular/core';
import {addDoc, collection, collectionData, doc, docData, Firestore, setDoc,} from '@angular/fire/firestore';
import {combineLatest, from, map, Observable, of, switchMap} from 'rxjs';
import {Notification} from '../../../../services/notification/notification.service';
import {PlaylistInterface, Song} from '../../models/playlist.interface';
import {DeviceIdService} from '../../../../services/device-id/device-id.service';

@Injectable({
  providedIn: 'root',
})
export class PlaylistsfbService {
  firestore = inject(Firestore);
  PlaylistsCollection = collection(this.firestore, 'playlists');
  private notifications = inject(Notification);
  private deviceIdService = inject(DeviceIdService)

  getPlaylists(): Observable<PlaylistInterface[]> {
    return collectionData(this.PlaylistsCollection, {
      idField: 'id',
    }) as Observable<PlaylistInterface[]>;
  }

  getPlaylist(id: string): Observable<PlaylistInterface> {
    const lyricDoc = doc(this.firestore, 'playlists', id);
    return docData(lyricDoc, {
      idField: 'id',
    }) as Observable<PlaylistInterface>;
  }

  addPlaylist(playlist: PlaylistInterface): Observable<string> {
    const promise = addDoc(this.PlaylistsCollection, {
      ...playlist,
      createdAt: new Date(),
      updatedBy: this.deviceIdService.devId()
    })
      .then((docRef) => {
        this.notifications.showSuccess('Playlist added successfully');
        return docRef.id;
      })
      .catch((error) => {
        this.notifications.showError(`Error adding playlist: ${error.message}`);
        throw error; // Re-throw the error to allow further handling if needed
      });
    return from(promise);
  }


  updatePlaylist(id: string, playlist: PlaylistInterface): Observable<void> {
    const playlistDoc = doc(this.firestore, 'playlists', id);
    return from(
      setDoc(
        playlistDoc,
        {...playlist, updatedAt: new Date(), updatedBy: this.deviceIdService.devId()},
        {merge: true}
      )
        .then(() => {
          this.notifications.showSuccess('Playlist updated successfully');
        })
        .catch((error) => {
          this.notifications.showError(
            `Error updating playlist: ${error.message}`
          );
          throw error; // Re-throw the error to allow further handling if needed
        })
    );
  }

  // Only writes the theme, so the song list is left untouched
  setPlaylistTheme(id: string, theme: string | null): Observable<void> {
    const playlistDoc = doc(this.firestore, 'playlists', id);
    return from(
      setDoc(
        playlistDoc,
        {theme, updatedAt: new Date(), updatedBy: this.deviceIdService.devId()},
        {merge: true}
      )
        .then(() => {
          this.notifications.showSuccess('Thème mis à jour');
        })
        .catch((error) => {
          this.notifications.showError(`Erreur lors du changement de thème: ${error.message}`);
          throw error;
        })
    );
  }

  getPlaylistLive(playlistId: string): Observable<PlaylistInterface | null> {
    const playlistDocRef = doc(this.firestore, `playlists/${playlistId}`);

    // 1. Listen to the specific Playlist document
    return docData(playlistDocRef, {idField: 'id'}).pipe(
      switchMap((playlist: any) => {
        if (!playlist || !playlist.songs || playlist.songs.length === 0) {
          return of(playlist || null);
        }

        // 2. Map the songs array to an array of Lyric document Observables
        const songDetailStreams$ = playlist.songs.map((song: Song) => {
          if (song.isElement) {
            // Structure element: keep its name and color in sync with the pl-elements collection
            const elementDocRef = doc(this.firestore, `pl-elements/${song.id}`);
            return docData(elementDocRef).pipe(
              map((elementData) => ({
                ...song,
                title: elementData?.['type'] ?? song.title,
                color: elementData?.['color'] ?? song.color,
              })),
            );
          }
          let lyricDocRef;
          if (song.isExtra) {
            // If it's an extra song, fetch from extra_lyrics collection
            lyricDocRef = doc(this.firestore, `extra_lyrics/${song.id}`);
          } else {
            lyricDocRef = doc(this.firestore, `lyrics/${song.id}`);
          }

          return docData(lyricDocRef).pipe(
            map((lyricData) => ({
              ...song,
              // Overwrite songlist data with live data from the Lyrics collection
              title: lyricData?.['title'] ?? song.title,
              key: lyricData?.['key'] ?? song.key, // Maps 'key' from Lyrics to 'key' in Song
            })),
            switchMap((updatedSong) =>
              updatedSong ? of(updatedSong) : of(song)
            )
          );
        });

        // 3. Combine them back into the playlist object
        return combineLatest(songDetailStreams$).pipe(
          map((hydratedSongs) => ({
            ...playlist,
            songs: hydratedSongs,
          }))
        );
      })
    );
  }
}
