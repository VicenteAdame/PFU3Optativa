import { Component, OnInit, inject } from '@angular/core';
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

  citas: CitaAgenda[] = [];
  pacientes: Paciente[] = [];
  tutores: Tutor[] = [];
  medicos: Medico[] = [];

  cargando = true;
  guardando = false;
  error: string | null = null;
  mensajeExito: string | null = null;
  errorFormulario: string | null = null;

  busqueda = '';
  filtroEstado = 'TODOS';
  vista: 'tarjetas' | 'tabla' = 'tarjetas';

  modalFormularioAbierto = false;
  citaEditandoId: string | null = null;
  citaPorEliminar: CitaAgenda | null = null;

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

  cargarDatos(): void {
    this.cargando = true;
    this.error = null;

    forkJoin({
      citas: this.agendaService.getCitas(),
      pacientes: this.pacienteService.getPacientes(),
      tutores: this.tutorService.getTutores(),
      medicos: this.catalogoService.getMedicos()
    }).subscribe({
      next: ({ citas, pacientes, tutores, medicos }) => {
        this.citas = citas;
        this.pacientes = pacientes;
        this.tutores = tutores;
        this.medicos = medicos;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar agenda:', err);
        this.error = 'No se pudo cargar la agenda. Verifica que el backend esté activo en http://localhost:3000';
        this.cargando = false;
      }
    });
  }

  get citasFiltradas(): CitaAgenda[] {
    const query = this.busqueda.trim().toLowerCase();
    return this.citas.filter((cita) => {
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

      const coincideEstado = this.filtroEstado === 'TODOS' || cita.estado === this.filtroEstado;
      return coincideTexto && coincideEstado;
    });
  }

  obtenerNombrePaciente(id: string): string {
    return this.pacientes.find((p) => p._id === id)?.nombre || 'Paciente no encontrado';
  }

  obtenerNombreTutor(id: string): string {
    const t = this.tutores.find((x) => x._id === id);
    return t ? `${t.nombre} ${t.apellido}` : 'Tutor no encontrado';
  }

  obtenerNombreMedico(id: string): string {
    const m = this.medicos.find((x) => x._id === id);
    return m ? `Dr(a). ${m.nombre} ${m.apellido}` : 'Médico asignado';
  }

  alCambiarPaciente(): void {
    const idPac = this.formulario.get('id_paciente')?.value;
    const pac = this.pacientes.find((p) => p._id === idPac);
    const rel = pac?.tutores?.find((t) => t.es_principal) || pac?.tutores?.[0];
    if (rel?.id_tutor) {
      this.formulario.patchValue({ id_tutor: rel.id_tutor });
    }
  }

  limpiarFiltro(): void {
    this.busqueda = '';
    this.filtroEstado = 'TODOS';
  }

  abrirModalNuevo(): void {
    this.citaEditandoId = null;
    this.errorFormulario = null;
    const primerPaciente = this.pacientes[0];
    const tutorSugerido =
      primerPaciente?.tutores?.find((t) => t.es_principal)?.id_tutor ||
      primerPaciente?.tutores?.[0]?.id_tutor ||
      this.tutores[0]?._id ||
      '';

    const hoy = new Date().toISOString().substring(0, 10);

    this.formulario.reset({
      id_paciente: primerPaciente?._id || '',
      id_tutor: tutorSugerido,
      id_medico: this.medicos[0]?._id || '',
      fecha: hoy,
      hora_inicio: '10:00',
      hora_fin: '10:30',
      concepto: '',
      clasificacion: 'Consulta',
      estado: 'Programada'
    });
    this.modalFormularioAbierto = true;
  }

  abrirModalEditar(cita: CitaAgenda): void {
    this.citaEditandoId = cita._id;
    this.errorFormulario = null;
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
    this.modalFormularioAbierto = true;
  }

  cerrarModalFormulario(): void {
    this.modalFormularioAbierto = false;
    this.errorFormulario = null;
  }

  guardarCita(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.errorFormulario = 'Completa todos los campos obligatorios de la cita.';
      return;
    }

    const v = this.formulario.getRawValue();
    if (v.hora_inicio && v.hora_fin && v.hora_fin <= v.hora_inicio) {
      this.errorFormulario = 'La hora de fin debe ser posterior a la hora de inicio.';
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

    this.guardando = true;
    this.errorFormulario = null;

    const peticion$ = this.citaEditandoId
      ? this.agendaService.updateCita(this.citaEditandoId, payload)
      : this.agendaService.createCita(payload);

    peticion$.subscribe({
      next: () => {
        this.guardando = false;
        this.modalFormularioAbierto = false;
        this.mostrarExito(
          this.citaEditandoId
            ? 'Cita actualizada correctamente en MongoDB Atlas.'
            : 'Nueva cita agendada correctamente en MongoDB Atlas.'
        );
        this.cargarDatos();
      },
      error: (err) => {
        this.guardando = false;
        this.errorFormulario = extractApiError(err, 'No se pudo guardar la cita.');
      }
    });
  }

  confirmarEliminacion(cita: CitaAgenda): void {
    this.citaPorEliminar = cita;
  }

  cancelarEliminacion(): void {
    this.citaPorEliminar = null;
  }

  eliminarCitaConfirmada(): void {
    if (!this.citaPorEliminar) return;
    const objetivo = this.citaPorEliminar;
    this.guardando = true;

    this.agendaService.deleteCita(objetivo._id).subscribe({
      next: () => {
        this.guardando = false;
        this.citaPorEliminar = null;
        this.mostrarExito(`Cita "${objetivo.concepto}" eliminada de MongoDB Atlas.`);
        this.cargarDatos();
      },
      error: (err) => {
        this.guardando = false;
        this.citaPorEliminar = null;
        this.error = extractApiError(err, 'No se pudo eliminar la cita.');
      }
    });
  }

  campoInvalido(nombreCampo: string): boolean {
    const control = this.formulario.get(nombreCampo);
    return Boolean(control && control.invalid && (control.touched || control.dirty));
  }

  private mostrarExito(texto: string): void {
    this.mensajeExito = texto;
    setTimeout(() => {
      if (this.mensajeExito === texto) {
        this.mensajeExito = null;
      }
    }, 5000);
  }
}
