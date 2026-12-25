import {Timestamp} from '@angular/fire/firestore';

export interface PlaylistInterface {
  id: string; // Firestore document ID
  name: string;
  description?: string;
  songs: Song[]; // Array of LyricInterface IDs
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  isRemoved?: boolean;
  updatedBy?: string;
  theme?: string | null; // Background theme id (see features/Theme/data/themes.ts)
}

export interface Song {
  id: string;
  isExtra: boolean;
  key?: string;
  title: string;
  structure?: string
  isElement?: boolean; // true when the entry is a structure element (pl-elements), not a song
  color?: string; // Element color (hex), only for structure elements
  groupId?: string; // Entries sharing the same groupId are combined together
}
