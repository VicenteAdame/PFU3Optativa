import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { PacienteService } from '../../services/paciente.service';
import { TutorService } from '../../services/tutor.service';
import { CatalogoService } from '../../services/catalogo.service';
import { extractApiError } from '../../services/api-error.helper';
import { Paciente, PacientePayload } from '../../models/paciente.model';
import { Tutor } from '../../models/tutor.model';
import { Especie, Raza } from '../../models/catalogo.model';

@Component({
  selector: 'app-pacientes',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './pacientes.component.html',
  styleUrl: './pacientes.component.css'
})
export class PacientesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly pacienteService = inject(PacienteService);
  private readonly tutorService = inject(TutorService);
  private readonly catalogoService = inject(CatalogoService);

  pacientes = signal<Paciente[]>([]);
  tutores = signal<Tutor[]>([]);
  razas = signal<Raza[]>([]);
  especies = signal<Especie[]>([]);

  cargando = signal(true);
  guardando = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal<string | null>(null);
  errorFormulario = signal<string | null>(null);

  // Filtros y vista
  busqueda = signal('');
  filtroSexo = signal('TODOS');
  vista = signal<'tarjetas' | 'tabla'>('tarjetas');

  // Modales
  modalFormularioAbierto = signal(false);
  pacienteEditandoId = signal<string | null>(null);
  pacientePorEliminar = signal<Paciente | null>(null);

  pacientesFiltrados = computed(() => {
    const query = this.busqueda().trim().toLowerCase();
    const sexoFiltro = this.filtroSexo();

    return this.pacientes().filter((p) => {
      const razaNombre = this.obtenerNombreRaza(p.id_raza).toLowerCase();
      const coincideTexto =
        !query ||
        p.nombre?.toLowerCase().includes(query) ||
        p.id_raza?.toLowerCase().includes(query) ||
        razaNombre.includes(query) ||
        p.color?.toLowerCase().includes(query) ||
        p._id?.toLowerCase().includes(query);

      const coincideSexo = sexoFiltro === 'TODOS' || p.sexo?.toUpperCase() === sexoFiltro;
      return coincideTexto && coincideSexo;
    });
  });

  formulario = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    id_raza: ['', [Validators.required]],
    sexo: ['M' as 'M' | 'H', [Validators.required]],
    color: ['', [Validators.required, Validators.minLength(2)]],
    peso_kg: [null as number | null, [Validators.required, Validators.min(0.05), Validators.max(200)]],
    fecha_nacimiento: [''],
    id_tutor_principal: ['']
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
      pacientes: this.pacienteService.getPacientes(),
      tutores: this.tutorService.getTutores(),
      razas: this.catalogoService.getRazas(),
      especies: this.catalogoService.getEspecies()
    }).subscribe({
      next: ({ pacientes, tutores, razas, especies }) => {
        this.pacientes.set(pacientes);
        this.tutores.set(tutores);
        this.razas.set(razas);
        this.especies.set(especies);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al cargar pacientes:', err);
        this.error.set('No se pudo conectar con la API. Verifica que el backend esté activo en http://localhost:3000');
        this.cargando.set(false);
      }
    });
  }

  obtenerNombreRaza(idRaza: string): string {
    const raza = this.razas().find((r) => r._id === idRaza);
    if (!raza) return idRaza;
    const especie = this.especies().find((e) => e._id === raza.id_especie);
    return especie ? `${raza.nombre} (${especie.nombre})` : raza.nombre;
  }

  obtenerNombreTutorPrincipal(paciente: Paciente): string {
    const rel = paciente.tutores?.find((t) => t.es_principal) || paciente.tutores?.[0];
    if (!rel) return 'Sin asignar';
    const tutor = this.tutores().find((t) => t._id === rel.id_tutor);
    return tutor ? `${tutor.nombre} ${tutor.apellido}` : 'Tutor asignado';
  }

  limpiarFiltro(): void {
    this.busqueda.set('');
    this.filtroSexo.set('TODOS');
  }

  abrirModalNuevo(): void {
    this.pacienteEditandoId.set(null);
    this.errorFormulario.set(null);
    this.formulario.reset({
      nombre: '',
      id_raza: this.razas()[0]?._id || '',
      sexo: 'M',
      color: '',
      peso_kg: null,
      fecha_nacimiento: '',
      id_tutor_principal: this.tutores()[0]?._id || ''
    });
    this.modalFormularioAbierto.set(true);
  }

  abrirModalEditar(paciente: Paciente): void {
    this.pacienteEditandoId.set(paciente._id);
    this.errorFormulario.set(null);
    const tutorPrincipal = paciente.tutores?.find((t) => t.es_principal) || paciente.tutores?.[0];
    const fechaIso = paciente.fecha_nacimiento ? paciente.fecha_nacimiento.substring(0, 10) : '';

    this.formulario.reset({
      nombre: paciente.nombre,
      id_raza: paciente.id_raza,
      sexo: (paciente.sexo as 'M' | 'H') || 'M',
      color: paciente.color,
      peso_kg: paciente.peso_kg,
      fecha_nacimiento: fechaIso,
      id_tutor_principal: tutorPrincipal?.id_tutor || ''
    });
    this.modalFormularioAbierto.set(true);
  }

  cerrarModalFormulario(): void {
    this.modalFormularioAbierto.set(false);
    this.errorFormulario.set(null);
  }

  guardarPaciente(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.errorFormulario.set('Completa los campos obligatorios correctamente antes de guardar.');
      return;
    }

    const v = this.formulario.getRawValue();
    const payload: PacientePayload = {
      nombre: (v.nombre || '').trim(),
      id_raza: v.id_raza || '',
      sexo: v.sexo || 'M',
      color: (v.color || '').trim(),
      peso_kg: Number(v.peso_kg),
      fecha_nacimiento: v.fecha_nacimiento || null,
      tutores: v.id_tutor_principal ? [{ id_tutor: v.id_tutor_principal, es_principal: true }] : []
    };

    this.guardando.set(true);
    this.errorFormulario.set(null);

    const editId = this.pacienteEditandoId();
    const peticion$ = editId
      ? this.pacienteService.updatePaciente(editId, payload)
      : this.pacienteService.createPaciente(payload);

    peticion$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.modalFormularioAbierto.set(false);
        this.mostrarExito(
          editId
            ? `Paciente "${payload.nombre}" actualizado correctamente en MongoDB Atlas.`
            : `Paciente "${payload.nombre}" registrado correctamente en MongoDB Atlas.`
        );
        this.cargarDatos(false);
      },
      error: (err) => {
        this.guardando.set(false);
        this.errorFormulario.set(extractApiError(err, 'No se pudo guardar el paciente.'));
      }
    });
  }

  confirmarEliminacion(paciente: Paciente): void {
    this.pacientePorEliminar.set(paciente);
  }

  cancelarEliminacion(): void {
    this.pacientePorEliminar.set(null);
  }

  eliminarPacienteConfirmado(): void {
    const objetivo = this.pacientePorEliminar();
    if (!objetivo) return;
    this.guardando.set(true);

    this.pacienteService.deletePaciente(objetivo._id).subscribe({
      next: () => {
        this.guardando.set(false);
        this.pacientePorEliminar.set(null);
        this.mostrarExito(`Paciente "${objetivo.nombre}" eliminado de MongoDB Atlas.`);
        this.cargarDatos(false);
      },
      error: (err) => {
        this.guardando.set(false);
        this.pacientePorEliminar.set(null);
        this.error.set(extractApiError(err, 'No se pudo eliminar el paciente.'));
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
