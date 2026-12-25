import {Timestamp} from '@angular/fire/firestore';

// A structure element of a playlist (e.g. "Prière", "Annonces"), stored in the "pl-elements" collection
export interface PlElementInterface {
  id: string; // Firestore document ID
  type: string; // Element name shown in the lists (e.g. "Vavaka")
  color: string; // Hex color, e.g. "#7b1fa2"
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}
