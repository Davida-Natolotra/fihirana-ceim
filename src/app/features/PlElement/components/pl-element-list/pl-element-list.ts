import {Component, DestroyRef, inject, Input, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatTooltipModule} from '@angular/material/tooltip';
import {PlElementfbService} from '../../api/plelementfb/plelementfb.service';
import {PlElementService} from '../../state/pl-element/pl-element.service';
import {PlElementInterface} from '../../models/pl-element.interface';
import {EditSonglistService} from '../../../Playlist/services/edit-songlist.service';
import {Notification} from '../../../../services/notification/notification.service';
import {DEFAULT_ELEMENT_COLOR, lightShade} from '../../../../shared/color-shade.fn';

@Component({
  selector: 'app-pl-element-list',
  imports: [
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTooltipModule,
  ],
  templateUrl: './pl-element-list.html',
  styleUrl: './pl-element-list.css',
})
export class PlElementList implements OnInit {
  @Input() playlistId: string | null = null;

  plElementService = inject(PlElementService);
  private plElementfb = inject(PlElementfbService);
  private editSonglistService = inject(EditSonglistService);
  private notifications = inject(Notification);
  private destroyRef = inject(DestroyRef);

  protected readonly lightShade = lightShade;

  // Create form
  newType = '';
  newColor = DEFAULT_ELEMENT_COLOR;

  // Inline edit
  editingId: string | null = null;
  editType = '';
  editColor = DEFAULT_ELEMENT_COLOR;

  ngOnInit(): void {
    this.plElementfb
      .getPlElements()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((elements) => this.plElementService.loadPlElements(elements));
  }

  create() {
    const type = this.newType.trim();
    if (!type) return;
    this.plElementfb.addPlElement({type, color: this.newColor}).subscribe(() => {
      this.newType = '';
      this.newColor = DEFAULT_ELEMENT_COLOR;
    });
  }

  startEdit(element: PlElementInterface) {
    this.editingId = element.id;
    this.editType = element.type;
    this.editColor = element.color || DEFAULT_ELEMENT_COLOR;
  }

  cancelEdit() {
    this.editingId = null;
  }

  saveEdit(element: PlElementInterface) {
    const type = this.editType.trim();
    if (!type) return;
    this.plElementfb
      .updatePlElement(element.id, {type, color: this.editColor})
      .subscribe(() => (this.editingId = null));
  }

  remove(element: PlElementInterface) {
    this.notifications
      .openConfirmDialog({
        title: "Supprimer l'élément",
        message: `Supprimer « ${element.type} » ? Les playlists qui l'utilisent gardent leur copie.`,
        confirmButtonText: 'Supprimer',
        cancelButtonText: 'Annuler',
      })
      .subscribe((confirmed) => {
        if (confirmed) {
          this.plElementfb.removePlElement(element.id).subscribe();
        }
      });
  }

  addToPlaylist(element: PlElementInterface) {
    this.editSonglistService.addElement(element, this.playlistId);
  }
}
