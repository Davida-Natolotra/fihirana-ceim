import {ThemeInterface} from '../models/theme.interface';

export const THEMES: ThemeInterface[] = [
  {id: 'dimanche-matin', label: 'Dimanche matin', image: 'themes/dimanche-matin.svg'},
  {id: 'croix-colline', label: 'Croix sur la colline', image: 'themes/croix-colline.svg'},
  {id: 'noel', label: 'Noël', image: 'themes/noel.svg'},
  {id: 'paques', label: 'Pâques', image: 'themes/paques.svg'},
  {id: 'pentecote', label: 'Pentecôte', image: 'themes/pentecote.svg'},
  {id: 'sainte-cene', label: 'Sainte Cène', image: 'themes/sainte-cene.svg'},
];

export function findTheme(id: string | null | undefined): ThemeInterface | undefined {
  return id ? THEMES.find((theme) => theme.id === id) : undefined;
}
