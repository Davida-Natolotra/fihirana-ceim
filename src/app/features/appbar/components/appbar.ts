import {Component, computed, inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {MatDialog} from '@angular/material/dialog';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
// Angular Material Imports
import {MatMenuModule} from '@angular/material/menu';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, NavigationEnd, Router} from '@angular/router'; // For routerLink and navigation
import {MatDividerModule} from '@angular/material/divider'; // For mat-divider in menu
// Services
import {AuthService} from '../../../services/auth/auth.service';
import {Notification} from '../../../services/notification/notification.service';

// RxJS
import {Observable} from 'rxjs';
import {filter, map} from 'rxjs/operators';
import {User} from '@angular/fire/auth';
import {PlaylistsService} from '../../Playlist/state/playlists/playlists.service';
import {TitleState} from '../state/title.state';
import {ThemePickerDialog, ThemePickerData} from '../../Theme/components/theme-picker.dialog/theme-picker.dialog';

@Component({
  selector: 'app-appbar',
  imports: [
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    CommonModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule,
  ],
  templateUrl: './appbar.html',
  styleUrl: './appbar.css',
})
export class Appbar {
  router = inject(Router);

  Playlist = inject(PlaylistsService);

  appTitle = inject(TitleState);

  private dialog = inject(MatDialog);

  // Current URL, kept up to date on every navigation (the app bar lives outside the router outlet)
  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    {initialValue: this.router.url},
  );

  // The playlist shown on the current page, once it is loaded (theme button is only shown there)
  themeablePlaylist = computed(() => {
    const match = /^\/playlist(?:-edit)?\/([^/?#]+)/.exec(this.currentUrl());
    const playlist = this.Playlist.currentPlaylist();
    return match && playlist?.id === match[1] ? playlist : null;
  });

  url_playlist: boolean = false;

  user$: Observable<User | null> | undefined;
  userInitial$: Observable<string> | undefined;

  constructor(
    private authService: AuthService,
    private notificationService: Notification,
    private route: ActivatedRoute,
  ) {
    // These observables are derived from AuthService and will be used in the template
    this.user$ = this.authService.getCurrentUser();
    this.userInitial$ = this.user$.pipe(
      map((user) => {
        if (user) {
          const name = user.displayName || user.email;
          return name ? name.charAt(0).toUpperCase() : '';
        }
        return '';
      }),
    );

    this.url_playlist = this.route.snapshot.url.some((segment) =>
      segment.path.includes('playlist'),
    );

    if (this.url_playlist) {
      this.Playlist.setIsPlaylist(true);
    } else {
      this.Playlist.setIsPlaylist(false);
    }
  }

  openThemePicker() {
    const playlist = this.themeablePlaylist();
    if (!playlist) return;
    this.dialog.open<ThemePickerDialog, ThemePickerData>(ThemePickerDialog, {
      data: {playlistId: playlist.id, current: playlist.theme},
      width: '640px',
      maxWidth: '95vw',
    });
  }

  goBack() {
    this.router.navigate(['']);
  }

  gotoLouange() {
    this.router.navigate(['louange']);
  }

  ngOnInit(): void {
    // No specific initialization needed for this simple component
  }

  getTruncatedTitle(title: string): string {
    // Check if it's a mobile screen (typically 768px or less)
    const isMobile = window.innerWidth <= 768;

    if (isMobile && title.length > 30) {
      return title.substring(0, 20) + '...';
    }
    return title;
  }

  async onLogout(): Promise<void> {
    this.notificationService
      .openConfirmDialog({
        title: 'Confirm Logout',
        message: 'Are you sure you want to log out?',
        confirmButtonText: 'Yes, Logout',
        cancelButtonText: 'No, Stay',
      })
      .subscribe(async (confirmed) => {
        if (confirmed) {
          try {
            await this.authService.logout().toPromise();
            this.notificationService.showSuccess('You have been logged out.');
            this.router.navigateByUrl('/login'); // Redirect to login page after logout
          } catch (error) {
            console.error('Logout error:', error);
            this.notificationService.showError(
              'Failed to log out. Please try again.',
            );
          }
        }
      });
  }
}
