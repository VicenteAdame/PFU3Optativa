import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Paciente, PacientePayload } from '../models/paciente.model';

@Injectable({
  providedIn: 'root'
})
export class PacienteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/pacientes';

  getPacientes(): Observable<Paciente[]> {
    return this.http.get<Paciente[]>(this.apiUrl);
  }

  createPaciente(payload: PacientePayload): Observable<Paciente> {
    return this.http.post<Paciente>(this.apiUrl, payload);
  }

  updatePaciente(id: string, payload: PacientePayload): Observable<Paciente> {
    return this.http.put<Paciente>(`${this.apiUrl}/${id}`, payload);
  }

  deletePaciente(id: string): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${this.apiUrl}/${id}`);
  }
}
