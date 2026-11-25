import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TutorService } from '../../services/tutor.service';
import { Tutor } from '../../models/tutor.model';

@Component({
  selector: 'app-tutores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tutores.component.html',
  styleUrl: './tutores.component.css'
})
export class TutoresComponent implements OnInit {
  private readonly tutorService = inject(TutorService);

  tutores: Tutor[] = [];
  cargando = true;
  error: string | null = null;

  // Filtro de búsqueda
  busqueda = '';

  // Modo de visualización: 'tarjetas' | 'tabla'
  vista: 'tarjetas' | 'tabla' = 'tarjetas';

  ngOnInit(): void {
    this.cargarTutores();
  }

  cargarTutores(): void {
    this.cargando = true;
    this.error = null;

    this.tutorService.getTutores().subscribe({
      next: (data) => {
        this.tutores = data;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al obtener tutores:', err);
        this.error = 'No se pudo conectar con la API para tutores. Verifica que el backend esté corriendo en http://localhost:3000';
        this.cargando = false;
      }
    });
  }

  get tutoresFiltrados(): Tutor[] {
    const query = this.busqueda.trim().toLowerCase();
    if (!query) return this.tutores;

    return this.tutores.filter((tutor) => {
      const nombreCompleto = `${tutor.nombre || ''} ${tutor.apellido || ''}`.toLowerCase();
      const telefono = tutor.telefono?.toLowerCase() || '';
      const correo = tutor.correo?.toLowerCase() || '';
      const id = tutor._id?.toLowerCase() || '';
      const ciudad = tutor.domicilio?.municipio?.toLowerCase() || '';
      const estado = tutor.domicilio?.estado?.toLowerCase() || '';
      const colonia = tutor.domicilio?.colonia?.toLowerCase() || '';

      return (
        nombreCompleto.includes(query) ||
        telefono.includes(query) ||
        correo.includes(query) ||
        id.includes(query) ||
        ciudad.includes(query) ||
        estado.includes(query) ||
        colonia.includes(query)
      );
    });
  }

  limpiarFiltro(): void {
    this.busqueda = '';
  }
}
