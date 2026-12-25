import {inject, Injectable} from '@angular/core';
import {addDoc, collection, collectionData, deleteDoc, doc, Firestore, setDoc,} from '@angular/fire/firestore';
import {from, Observable} from 'rxjs';
import {Notification} from '../../../../services/notification/notification.service';
import {PlElementInterface} from '../../models/pl-element.interface';

@Injectable({
  providedIn: 'root',
})
export class PlElementfbService {
  firestore = inject(Firestore);
  PlElementsCollection = collection(this.firestore, 'pl-elements');
  private notifications = inject(Notification);

  getPlElements(): Observable<PlElementInterface[]> {
    return collectionData(this.PlElementsCollection, {
      idField: 'id',
    }) as Observable<PlElementInterface[]>;
  }

  addPlElement(element: Omit<PlElementInterface, 'id'>): Observable<string> {
    const promise = addDoc(this.PlElementsCollection, {
      type: element.type,
      color: element.color,
      createdAt: new Date(),
    })
      .then((docRef) => {
        this.notifications.showSuccess('Élément ajouté');
        return docRef.id;
      })
      .catch((error) => {
        this.notifications.showError(`Erreur lors de l'ajout: ${error.message}`);
        throw error;
      });
    return from(promise);
  }

  updatePlElement(id: string, element: Pick<PlElementInterface, 'type' | 'color'>): Observable<void> {
    const elementDoc = doc(this.firestore, 'pl-elements', id);
    return from(
      setDoc(
        elementDoc,
        {type: element.type, color: element.color, updatedAt: new Date()},
        {merge: true},
      )
        .then(() => {
          this.notifications.showSuccess('Élément modifié');
        })
        .catch((error) => {
          this.notifications.showError(`Erreur lors de la modification: ${error.message}`);
          throw error;
        }),
    );
  }

  removePlElement(id: string): Observable<void> {
    const elementDoc = doc(this.firestore, 'pl-elements', id);
    return from(
      deleteDoc(elementDoc)
        .then(() => {
          this.notifications.showSuccess('Élément supprimé');
        })
        .catch((error) => {
          this.notifications.showError(`Erreur lors de la suppression: ${error.message}`);
          throw error;
        }),
    );
  }
}
