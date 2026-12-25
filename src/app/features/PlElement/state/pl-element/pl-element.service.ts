import {Injectable, signal} from '@angular/core';
import {PlElementInterface} from '../../models/pl-element.interface';

@Injectable({
  providedIn: 'root',
})
export class PlElementService {
  plElementsSig = signal<PlElementInterface[]>([]);

  loadPlElements(elements: PlElementInterface[]) {
    this.plElementsSig.set(
      [...elements].sort((a, b) => (a.type ?? '').localeCompare(b.type ?? '', 'fr')),
    );
  }
}
