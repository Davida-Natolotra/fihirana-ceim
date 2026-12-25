import {LyricSection, SongAudio} from './lyric.interface';

export interface ExtraLyricInterface {
  id?: string; // Firestore document ID
  title: string;
  searchTitle?: string; // Lowercase, stripped version for search
  allLyricsText?: string; // Flat text (for full-text search indexing)
  sections: LyricSection[];
  structure?: string;
  createdAt?: Date;
  updatedAt?: Date;
  key?: string; // Musical key of the song
  webLink?: string | null; // Link to the song on the web (YouTube, Spotify, Facebook...)
  audio?: SongAudio | null; // Uploaded MP3 (one per song)
}
