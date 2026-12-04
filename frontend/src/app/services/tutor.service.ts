import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tutor, TutorPayload } from '../models/tutor.model';

@Injectable({
  providedIn: 'root'
})
export class TutorService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/tutores';

  getTutores(): Observable<Tutor[]> {
    return this.http.get<Tutor[]>(this.apiUrl);
  }

  createTutor(payload: TutorPayload): Observable<Tutor> {
    return this.http.post<Tutor>(this.apiUrl, payload);
  }

  updateTutor(id: string, payload: TutorPayload): Observable<Tutor> {
    return this.http.put<Tutor>(`${this.apiUrl}/${id}`, payload);
  }

  deleteTutor(id: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/${id}`);
  }
}
