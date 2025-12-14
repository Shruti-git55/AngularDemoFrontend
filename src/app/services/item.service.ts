import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Item } from '../models/item.model';

@Injectable({
  providedIn: 'root'
})
export class ItemService {

  /* -------------------- Config -------------------- */

  private readonly apiUrl = 'http://localhost:5086/api/Items';
  private readonly http = inject(HttpClient);

  /* -------------------- State -------------------- */

  private readonly itemsSubject = new BehaviorSubject<Item[]>([]);
  readonly items = this.itemsSubject.asObservable();

  /** Keeps original dataset for reset */
  private allItems: Item[] = [];

  /* -------------------- API -------------------- */

  /**
   * 🔹 Load items from server (single API call)
   * 🔹 Updates local cache & observable state
   */
  loadItems(): Observable<Item[]> {
    return this.http.get<Item[]>(this.apiUrl).pipe(
      tap(items => {
        this.allItems = items;
        this.itemsSubject.next(items);
      })
    );
  }

  updateItem(item: Item): Observable<Item[]> {
    return this.http.put<Item[]>(`${this.apiUrl}/${item.id}`, item);
  }

  /* -------------------- Local Operations -------------------- */

  /**
   * 🔹 Client-side filter (NO API CALL)
   */
  filterByLabel(labelId: number): void {
    const filtered = this.allItems.filter(item =>
      item.itemLabels?.some(label => label.id === labelId)
    );

    this.itemsSubject.next(filtered);
  }

  /**
   * 🔹 Reset to original dataset
   */
  reset(): void {
    this.itemsSubject.next(this.allItems);
  }
}
