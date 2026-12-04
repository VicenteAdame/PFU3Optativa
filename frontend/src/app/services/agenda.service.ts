import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CitaAgenda, CitaAgendaPayload } from '../models/agenda.model';

@Injectable({
  providedIn: 'root'
})
export class AgendaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/agenda';

  getCitas(): Observable<CitaAgenda[]> {
    return this.http.get<CitaAgenda[]>(this.apiUrl);
  }

  createCita(payload: CitaAgendaPayload): Observable<CitaAgenda> {
    return this.http.post<CitaAgenda>(this.apiUrl, payload);
  }

  updateCita(id: string, payload: CitaAgendaPayload): Observable<CitaAgenda> {
    return this.http.put<CitaAgenda>(`${this.apiUrl}/${id}`, payload);
  }

  deleteCita(id: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/${id}`);
  }
}
