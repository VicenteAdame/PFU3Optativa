import { Component, EventEmitter, OnInit, Output, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { PacienteService } from '../../services/paciente.service';
import { TutorService } from '../../services/tutor.service';
import { AgendaService } from '../../services/agenda.service';
import { CatalogoService } from '../../services/catalogo.service';
import { Paciente } from '../../models/paciente.model';
import { Tutor } from '../../models/tutor.model';
import { CitaAgenda } from '../../models/agenda.model';
import { Medico } from '../../models/catalogo.model';

export type SeccionApp = 'inicio' | 'pacientes' | 'tutores' | 'agenda';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css'
})
export class InicioComponent implements OnInit {
  @Output() navegar = new EventEmitter<SeccionApp>();

  private readonly pacienteService = inject(PacienteService);
  private readonly tutorService = inject(TutorService);
  private readonly agendaService = inject(AgendaService);
  private readonly catalogoService = inject(CatalogoService);

  pacientes = signal<Paciente[]>([]);
  tutores = signal<Tutor[]>([]);
  citas = signal<CitaAgenda[]>([]);
  medicos = signal<Medico[]>([]);

  cargando = signal(true);
  error = signal<string | null>(null);

  citasProgramadas = computed(
    () => this.citas().filter((c) => c.estado === 'Programada').length
  );

  ngOnInit(): void {
    this.cargarResumen();
  }

  cargarResumen(): void {
    this.cargando.set(true);
    this.error.set(null);

    forkJoin({
      pacientes: this.pacienteService.getPacientes(),
      tutores: this.tutorService.getTutores(),
      citas: this.agendaService.getCitas(),
      medicos: this.catalogoService.getMedicos()
    }).subscribe({
      next: ({ pacientes, tutores, citas, medicos }) => {
        this.pacientes.set(pacientes);
        this.tutores.set(tutores);
        this.citas.set(citas);
        this.medicos.set(medicos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo obtener el resumen desde el backend en http://localhost:3000');
        this.cargando.set(false);
      }
    });
  }

  obtenerNombrePaciente(id: string): string {
    return this.pacientes().find((p) => p._id === id)?.nombre || 'Paciente';
  }

  irA(seccion: SeccionApp): void {
    this.navegar.emit(seccion);
  }
}
