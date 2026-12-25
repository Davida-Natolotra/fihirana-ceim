import {inject, Injectable} from '@angular/core';
import {
  Bytes,
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from '@angular/fire/firestore';
import {Observable} from 'rxjs';
import {SongAudio} from '../../../Lyrics/models/lyric.interface';

// MP3 files are kept in Firestore (available on the current Firebase plan, unlike Storage):
//   song-audio/{audioId}                 -> name, size, chunk count, song it belongs to
//   song-audio/{audioId}/chunks/{index}  -> one piece of the file (Firestore documents are limited to 1 MiB)
export const MAX_AUDIO_SIZE = 15 * 1024 * 1024;
const CHUNK_SIZE = 900_000;

export type AudioUploadEvent =
  | { state: 'progress'; percent: number }
  | { state: 'done'; audio: SongAudio };

export function isMp3(file: File): boolean {
  return file.type === 'audio/mpeg' || /\.mp3$/i.test(file.name);
}

@Injectable({
  providedIn: 'root',
})
export class SongAudioApi {
  private firestore = inject(Firestore);

  // Saves the file chunk by chunk and reports progress; a failed upload leaves nothing behind
  uploadAudio({songId, isExtra, file}: { songId: string; isExtra: boolean; file: File }): Observable<AudioUploadEvent> {
    return new Observable<AudioUploadEvent>((subscriber) => {
      let cancelled = false;
      const audioRef = doc(collection(this.firestore, 'song-audio'));
      const chunkCount = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));

      (async () => {
        let written = 0;
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          for (let index = 0; index < chunkCount; index++) {
            if (cancelled) throw new Error('cancelled');
            const piece = bytes.subarray(index * CHUNK_SIZE, (index + 1) * CHUNK_SIZE);
            await setDoc(doc(audioRef, 'chunks', String(index)), {index, data: Bytes.fromUint8Array(piece)});
            written++;
            subscriber.next({state: 'progress', percent: (written / chunkCount) * 100});
          }
          await setDoc(audioRef, {
            name: file.name,
            size: file.size,
            mimeType: 'audio/mpeg',
            chunkCount,
            songId,
            collection: isExtra ? 'extra_lyrics' : 'lyrics',
            createdAt: new Date(),
          });
          subscriber.next({state: 'done', audio: {id: audioRef.id, name: file.name, size: file.size}});
          subscriber.complete();
        } catch (error) {
          await this.deleteChunks(audioRef.id, written).catch(() => undefined);
          if (!cancelled) subscriber.error(error);
        }
      })();

      return () => {
        cancelled = true;
      };
    });
  }

  // Rebuilds the MP3 from its chunks
  async loadAudio(audioId: string): Promise<Blob> {
    const chunks = await getDocs(query(collection(this.firestore, 'song-audio', audioId, 'chunks'), orderBy('index')));
    if (chunks.empty) throw new Error('Audio file not found');
    const parts = chunks.docs.map((d) => (d.data()['data'] as Bytes).toUint8Array() as BlobPart);
    return new Blob(parts, {type: 'audio/mpeg'});
  }

  // Removes the file completely: every chunk, then its description
  async deleteAudio(audioId: string | undefined): Promise<void> {
    if (!audioId) return;
    const audioRef = doc(this.firestore, 'song-audio', audioId);
    const meta = await getDoc(audioRef);
    const chunkCount = (meta.data()?.['chunkCount'] as number | undefined) ?? 0;
    await this.deleteChunks(audioId, chunkCount);
    // Chunks left over from an interrupted upload or delete
    const leftovers = await getDocs(collection(this.firestore, 'song-audio', audioId, 'chunks'));
    await Promise.all(leftovers.docs.map((d) => deleteDoc(d.ref)));
    await deleteDoc(audioRef);
  }

  private async deleteChunks(audioId: string, count: number) {
    await Promise.all(
      Array.from({length: count}, (_, index) =>
        deleteDoc(doc(this.firestore, 'song-audio', audioId, 'chunks', String(index))),
      ),
    );
  }
}
