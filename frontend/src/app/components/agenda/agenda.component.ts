import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AgendaService } from '../../services/agenda.service';
import { PacienteService } from '../../services/paciente.service';
import { TutorService } from '../../services/tutor.service';
import { CatalogoService } from '../../services/catalogo.service';
import { extractApiError } from '../../services/api-error.helper';
import { CitaAgenda, CitaAgendaPayload, EstadoCita } from '../../models/agenda.model';
import { Paciente } from '../../models/paciente.model';
import { Tutor } from '../../models/tutor.model';
import { Medico } from '../../models/catalogo.model';

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './agenda.component.html',
  styleUrl: './agenda.component.css'
})
export class AgendaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly agendaService = inject(AgendaService);
  private readonly pacienteService = inject(PacienteService);
  private readonly tutorService = inject(TutorService);
  private readonly catalogoService = inject(CatalogoService);

  citas = signal<CitaAgenda[]>([]);
  pacientes = signal<Paciente[]>([]);
  tutores = signal<Tutor[]>([]);
  medicos = signal<Medico[]>([]);

  cargando = signal(true);
  guardando = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal<string | null>(null);
  errorFormulario = signal<string | null>(null);

  busqueda = signal('');
  filtroEstado = signal('TODOS');
  vista = signal<'tarjetas' | 'tabla'>('tarjetas');

  modalFormularioAbierto = signal(false);
  citaEditandoId = signal<string | null>(null);
  citaPorEliminar = signal<CitaAgenda | null>(null);

  citasFiltradas = computed(() => {
    const query = this.busqueda().trim().toLowerCase();
    const estadoFiltro = this.filtroEstado();

    return this.citas().filter((cita) => {
      const pacienteNombre = this.obtenerNombrePaciente(cita.id_paciente).toLowerCase();
      const tutorNombre = this.obtenerNombreTutor(cita.id_tutor).toLowerCase();
      const medicoNombre = this.obtenerNombreMedico(cita.id_medico).toLowerCase();

      const coincideTexto =
        !query ||
        cita.concepto?.toLowerCase().includes(query) ||
        cita.clasificacion?.toLowerCase().includes(query) ||
        pacienteNombre.includes(query) ||
        tutorNombre.includes(query) ||
        medicoNombre.includes(query);

      const coincideEstado = estadoFiltro === 'TODOS' || cita.estado === estadoFiltro;
      return coincideTexto && coincideEstado;
    });
  });

  formulario = this.fb.group({
    id_paciente: ['', [Validators.required]],
    id_tutor: ['', [Validators.required]],
    id_medico: ['', [Validators.required]],
    fecha: ['', [Validators.required]],
    hora_inicio: ['10:00', [Validators.required]],
    hora_fin: ['10:30', [Validators.required]],
    concepto: ['', [Validators.required, Validators.minLength(3)]],
    clasificacion: ['Consulta', [Validators.required]],
    estado: ['Programada' as EstadoCita, [Validators.required]]
  });

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(mostrarLoader = true): void {
    if (mostrarLoader) {
      this.cargando.set(true);
    }
    this.error.set(null);

    forkJoin({
      citas: this.agendaService.getCitas(),
      pacientes: this.pacienteService.getPacientes(),
      tutores: this.tutorService.getTutores(),
      medicos: this.catalogoService.getMedicos()
    }).subscribe({
      next: ({ citas, pacientes, tutores, medicos }) => {
        this.citas.set(citas);
        this.pacientes.set(pacientes);
        this.tutores.set(tutores);
        this.medicos.set(medicos);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al cargar agenda:', err);
        this.error.set('No se pudo cargar la agenda. Verifica que el backend esté activo en http://localhost:3000');
        this.cargando.set(false);
      }
    });
  }

  obtenerNombrePaciente(id: string): string {
    return this.pacientes().find((p) => p._id === id)?.nombre || 'Paciente no encontrado';
  }

  obtenerNombreTutor(id: string): string {
    const t = this.tutores().find((x) => x._id === id);
    return t ? `${t.nombre} ${t.apellido}` : 'Tutor no encontrado';
  }

  obtenerNombreMedico(id: string): string {
    const m = this.medicos().find((x) => x._id === id);
    return m ? `Dr(a). ${m.nombre} ${m.apellido}` : 'Médico asignado';
  }

  alCambiarPaciente(): void {
    const idPac = this.formulario.get('id_paciente')?.value;
    const pac = this.pacientes().find((p) => p._id === idPac);
    const rel = pac?.tutores?.find((t) => t.es_principal) || pac?.tutores?.[0];
    if (rel?.id_tutor) {
      this.formulario.patchValue({ id_tutor: rel.id_tutor });
    }
  }

  limpiarFiltro(): void {
    this.busqueda.set('');
    this.filtroEstado.set('TODOS');
  }

  abrirModalNuevo(): void {
    this.citaEditandoId.set(null);
    this.errorFormulario.set(null);
    const primerPaciente = this.pacientes()[0];
    const tutorSugerido =
      primerPaciente?.tutores?.find((t) => t.es_principal)?.id_tutor ||
      primerPaciente?.tutores?.[0]?.id_tutor ||
      this.tutores()[0]?._id ||
      '';

    const hoy = new Date().toISOString().substring(0, 10);

    this.formulario.reset({
      id_paciente: primerPaciente?._id || '',
      id_tutor: tutorSugerido,
      id_medico: this.medicos()[0]?._id || '',
      fecha: hoy,
      hora_inicio: '10:00',
      hora_fin: '10:30',
      concepto: '',
      clasificacion: 'Consulta',
      estado: 'Programada'
    });
    this.modalFormularioAbierto.set(true);
  }

  abrirModalEditar(cita: CitaAgenda): void {
    this.citaEditandoId.set(cita._id);
    this.errorFormulario.set(null);
    this.formulario.reset({
      id_paciente: cita.id_paciente,
      id_tutor: cita.id_tutor,
      id_medico: cita.id_medico,
      fecha: cita.fecha ? cita.fecha.substring(0, 10) : '',
      hora_inicio: cita.hora_inicio,
      hora_fin: cita.hora_fin,
      concepto: cita.concepto,
      clasificacion: cita.clasificacion,
      estado: cita.estado
    });
    this.modalFormularioAbierto.set(true);
  }

  cerrarModalFormulario(): void {
    this.modalFormularioAbierto.set(false);
    this.errorFormulario.set(null);
  }

  guardarCita(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.errorFormulario.set('Completa todos los campos obligatorios de la cita.');
      return;
    }

    const v = this.formulario.getRawValue();
    if (v.hora_inicio && v.hora_fin && v.hora_fin <= v.hora_inicio) {
      this.errorFormulario.set('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }

    const payload: CitaAgendaPayload = {
      id_paciente: v.id_paciente || '',
      id_tutor: v.id_tutor || '',
      id_medico: v.id_medico || '',
      fecha: v.fecha || '',
      hora_inicio: v.hora_inicio || '',
      hora_fin: v.hora_fin || '',
      concepto: (v.concepto || '').trim(),
      clasificacion: v.clasificacion || 'Consulta',
      estado: (v.estado as EstadoCita) || 'Programada'
    };

    this.guardando.set(true);
    this.errorFormulario.set(null);

    const editId = this.citaEditandoId();
    const peticion$ = editId
      ? this.agendaService.updateCita(editId, payload)
      : this.agendaService.createCita(payload);

    peticion$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.modalFormularioAbierto.set(false);
        this.mostrarExito(
          editId
            ? 'Cita actualizada correctamente en MongoDB Atlas.'
            : 'Nueva cita agendada correctamente en MongoDB Atlas.'
        );
        this.cargarDatos(false);
      },
      error: (err) => {
        this.guardando.set(false);
        this.errorFormulario.set(extractApiError(err, 'No se pudo guardar la cita.'));
      }
    });
  }

  confirmarEliminacion(cita: CitaAgenda): void {
    this.citaPorEliminar.set(cita);
  }

  cancelarEliminacion(): void {
    this.citaPorEliminar.set(null);
  }

  eliminarCitaConfirmada(): void {
    const objetivo = this.citaPorEliminar();
    if (!objetivo) return;
    this.guardando.set(true);

    this.agendaService.deleteCita(objetivo._id).subscribe({
      next: () => {
        this.guardando.set(false);
        this.citaPorEliminar.set(null);
        this.mostrarExito(`Cita "${objetivo.concepto}" eliminada de MongoDB Atlas.`);
        this.cargarDatos(false);
      },
      error: (err) => {
        this.guardando.set(false);
        this.citaPorEliminar.set(null);
        this.error.set(extractApiError(err, 'No se pudo eliminar la cita.'));
      }
    });
  }

  campoInvalido(nombreCampo: string): boolean {
    const control = this.formulario.get(nombreCampo);
    return Boolean(control && control.invalid && (control.touched || control.dirty));
  }

  private mostrarExito(texto: string): void {
    this.mensajeExito.set(texto);
    setTimeout(() => {
      if (this.mensajeExito() === texto) {
        this.mensajeExito.set(null);
      }
    }, 5000);
  }
}
