import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Especie, Medico, Raza } from '../models/catalogo.model';

@Injectable({
  providedIn: 'root'
})
export class CatalogoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api';

  getRazas(): Observable<Raza[]> {
    return this.http.get<Raza[]>(`${this.baseUrl}/razas`);
  }

  getEspecies(): Observable<Especie[]> {
    return this.http.get<Especie[]>(`${this.baseUrl}/especies`);
  }

  getMedicos(): Observable<Medico[]> {
    return this.http.get<Medico[]>(`${this.baseUrl}/medicos`);
  }
}
