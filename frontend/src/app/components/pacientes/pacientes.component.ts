import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PacienteService } from '../../services/paciente.service';
import { Paciente } from '../../models/paciente.model';

@Component({
  selector: 'app-pacientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pacientes.component.html',
  styleUrl: './pacientes.component.css'
})
export class PacientesComponent implements OnInit {
  private readonly pacienteService = inject(PacienteService);

  pacientes: Paciente[] = [];
  cargando = true;
  error: string | null = null;

  // Filtros
  busqueda = '';
  filtroSexo = 'TODOS';

  // Modo de visualización: 'tarjetas' | 'tabla'
  vista: 'tarjetas' | 'tabla' = 'tarjetas';

  ngOnInit(): void {
    this.cargarPacientes();
  }

  cargarPacientes(): void {
    this.cargando = true;
    this.error = null;

    this.pacienteService.getPacientes().subscribe({
      next: (data) => {
        this.pacientes = data;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al obtener pacientes:', err);
        this.error = 'No se pudo conectar con la API. Verifica que el backend esté corriendo en http://localhost:3000';
        this.cargando = false;
      }
    });
  }

  get pacientesFiltrados(): Paciente[] {
    const query = this.busqueda.trim().toLowerCase();

    return this.pacientes.filter((paciente) => {
      const coincideTexto =
        !query ||
        paciente.nombre?.toLowerCase().includes(query) ||
        paciente.id_raza?.toLowerCase().includes(query) ||
        paciente.color?.toLowerCase().includes(query) ||
        paciente._id?.toLowerCase().includes(query);

      const coincideSexo =
        this.filtroSexo === 'TODOS' ||
        paciente.sexo?.toUpperCase() === this.filtroSexo;

      return coincideTexto && coincideSexo;
    });
  }

  limpiarFiltro(): void {
    this.busqueda = '';
    this.filtroSexo = 'TODOS';
  }
}
