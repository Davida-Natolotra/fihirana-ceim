import {Component, DestroyRef, inject, Input, OnInit, signal, WritableSignal,} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router} from '@angular/router';
import {PlaylistsService} from '../../state/playlists/playlists.service';
import {PlaylistInterface, Song} from '../../models/playlist.interface';
import {PlaylistsfbService} from '../../api/playlistfb/playlistsfb.service';
import {MatListModule} from '@angular/material/list';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem,} from '@angular/cdk/drag-drop';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {MatTabsModule} from '@angular/material/tabs';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatTableModule} from '@angular/material/table';
import {LyricsService} from '../../../Lyrics/state/lyrics/lyrics.service';
import {MatSortModule} from '@angular/material/sort';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {DragLists} from '../drag-lists/drag-lists';
import {ExtralyricsService} from '../../../Lyrics/state/extra/extralyrics.service';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {environment} from '../../../../../environments/environment.development';
import {SongService} from '../../../Song/state/song/song.service';
import {EditSonglistService} from '../../services/edit-songlist.service';
import {DatePipe} from '@angular/common';
import {Timestamp} from '@angular/fire/firestore';
import {Lyricsfb} from '../../../Lyrics/api/lyricsfb/lyricsfb.service';
import {ExtrafbService} from '../../../Lyrics/api/extralyricfb/extrafb.service';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {PlElementList} from '../../../PlElement/components/pl-element-list/pl-element-list';
import {lightShade} from '../../../../shared/color-shade.fn';

@Component({
  selector: 'app-playlist-edit-songlist',
  imports: [
    MatListModule,
    DragDropModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatTabsModule,
    MatInputModule,
    MatFormFieldModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    DragLists,
    MatProgressSpinnerModule,
    DatePipe,
    MatCheckboxModule,
    PlElementList,
  ],
  templateUrl: './playlist-edit-songlist.html',
  styleUrl: './playlist-edit-songlist.css',
  standalone: true
})
export class PlaylistEditSonglist implements OnInit {
  playlistsService = inject(PlaylistsService);
  lyricService = inject(LyricsService);
  extraLyricService = inject(ExtralyricsService);
  editSonglistService = inject(EditSonglistService)
  // Signal to track loading and playlist state
  isLoading: WritableSignal<boolean> = signal(true);
  currentPlaylist: WritableSignal<PlaylistInterface | null> = signal(null);
  error: WritableSignal<string | null> = signal(null);
  isEditing: Boolean = false;
  // Positions of the checked entries in the song list (edit mode)
  selected = signal<Set<number>>(new Set());
  isLocked: Boolean = false;
  playlistsfbService = inject(PlaylistsfbService);
  songService = inject(SongService);
  private lyricsfbService = inject(Lyricsfb);
  private extrafbService = inject(ExtrafbService);
  private destroyRef = inject(DestroyRef);
  @Input() isAdmin: boolean = false;
  protected readonly open = open;
  private route = inject(ActivatedRoute);
  playlist_id = this.route.snapshot.paramMap.get('id');
  private router = inject(Router);

  ngOnInit() {
    this.isLoading.set(true);
    this.error.set(null);
    this.lyricsfbService.getLyrics()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((lyrics) => this.lyricService.lyricsSig.set(lyrics));

    this.extrafbService.getExtraLyrics()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((lyrics) => this.extraLyricService.loadExtraLyric(lyrics));

    this.playlistsfbService.getPlaylistLive(this.playlist_id!)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
      next: (playlist) => {
        this.currentPlaylist.set(playlist);
        this.playlistsService.setCurrentPlaylist(playlist);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading playlist:', err);
        this.error.set('Failed to load playlist');
        this.isLoading.set(false);
      },
    });
  }

  getFormattedDate(date: Date | Timestamp | undefined): Date | null {
    if (!date) return null;
    return date instanceof Timestamp ? date.toDate() : date;
  }

  setEditing(isEditing: boolean) {
    this.isEditing = isEditing;
    this.clearSelection();
  }

  isSelected(index: number): boolean {
    return this.selected().has(index);
  }

  toggleSelected(index: number, checked: boolean) {
    const next = new Set(this.selected());
    if (checked) {
      next.add(index);
    } else {
      next.delete(index);
    }
    this.selected.set(next);
  }

  clearSelection() {
    this.selected.set(new Set());
  }

  combine() {
    if (this.selected().size < 2) return;
    this.editSonglistService.combine(this.selected(), this.playlist_id);
    this.clearSelection();
  }

  uncombine() {
    if (this.selected().size < 2) return;
    this.editSonglistService.uncombine(this.selected(), this.playlist_id);
    this.clearSelection();
  }

  removeSong(index: number) {
    this.editSonglistService.removeSong(index, this.playlist_id);
    this.clearSelection();
  }

  // Combined entries get the lavender shade, elements their own light shade, songs the default grey
  rowBackground(song: Song): string | null {
    if (song.groupId) return null; // handled by the .combined class
    if (song.isElement) return lightShade(song.color);
    return null; // default grey from the stylesheet
  }

  drop(event: CdkDragDrop<Song[], any, any>) {
    // Positions change when the list is reordered, so the selection no longer applies
    this.clearSelection();
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
      this.UpdateSongOrder(event.container.data);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
      this.UpdateSongOrder(event.container.data);
    }
  }

  UpdateSongOrder(data: Song[]) {
    const updatedPlaylist = {
      ...this.currentPlaylist(),
      songs: data,
      updatedAt: Timestamp.now(),
    } as PlaylistInterface;

    this.playlistsfbService
      .updatePlaylist(this.playlist_id!, updatedPlaylist)
      .subscribe({
        next: () => {
          console.log('Playlist updated successfully');
          this.currentPlaylist.set(updatedPlaylist);
        },
        error: (err) => {
          console.error('Error updating playlist:', err);
        }
      });
  }


  goBackAdmin() {
    if (this.isAdmin) {
      this.router.navigate([environment.adminLink]);
    } else {
      this.router.navigate(['louange']);
    }
  }

  openSongRead(songId: string, isExtra: boolean) {
    if (
      this.route.snapshot.url.some((segment) =>
        segment.path.includes('playlist-edit'),
      )
    ) {
      this.songService.setSongAdmin(true);
    } else {
      this.songService.setSongAdmin(false);
    }
    if (isExtra) {
      this.router.navigate(['song/extralyric', songId]);
    } else {
      this.router.navigate(['song', songId]);
    }
  }

  // Method to truncate title for display - only on mobile screens
  getTruncatedTitle(title: string): string {
    // Check if it's a mobile screen (typically 768px or less)
    const isMobile = window.innerWidth <= 768;

    if (isMobile && title.length > 20) {
      return title.substring(0, 20) + '...';
    }
    return title;
  }
}
