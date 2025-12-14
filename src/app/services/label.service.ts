import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { AssignRemoveLabel, Label } from '../models/label.model';

@Injectable({
  providedIn: 'root'
})
export class LabelService {

  /* =====================================================
     Section: Dependencies & Configuration
  ====================================================== */

  private readonly apiUrl = 'http://localhost:5086/api/Labels';
  private readonly http = inject(HttpClient);

  /* =====================================================
     Section: Events
  ====================================================== */

  addLabel$ = new Subject();

  /* =====================================================
     Section: CRUD APIs
  ====================================================== */

  getAllLabels(): Observable<Label[]> {
    return this.http.get<Label[]>(this.apiUrl);
  }

  createLabel(label: Label): Observable<Label> {
    return this.http.post<Label>(this.apiUrl, label);
  }

  updateLabel(id: number | undefined, label: Label): Observable<Label> {
    return this.http.put<Label>(`${this.apiUrl}/${id}`, label);
  }

  deleteLabel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /* =====================================================
     Section: Label Assignment APIs
  ====================================================== */

  assign(payload: AssignRemoveLabel): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/assign`, payload);
  }

  remove(payload: AssignRemoveLabel): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/remove`, payload);
  }
}
