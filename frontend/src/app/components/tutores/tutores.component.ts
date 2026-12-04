import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TutorService } from '../../services/tutor.service';
import { extractApiError } from '../../services/api-error.helper';
import { Tutor, TutorPayload } from '../../models/tutor.model';

@Component({
  selector: 'app-tutores',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './tutores.component.html',
  styleUrl: './tutores.component.css'
})
export class TutoresComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly tutorService = inject(TutorService);

  tutores = signal<Tutor[]>([]);
  cargando = signal(true);
  guardando = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal<string | null>(null);
  errorFormulario = signal<string | null>(null);

  busqueda = signal('');
  vista = signal<'tarjetas' | 'tabla'>('tarjetas');

  modalFormularioAbierto = signal(false);
  tutorEditandoId = signal<string | null>(null);
  tutorPorEliminar = signal<Tutor | null>(null);

  tutoresFiltrados = computed(() => {
    const query = this.busqueda().trim().toLowerCase();
    const lista = this.tutores();
    if (!query) return lista;

    return lista.filter((tutor) => {
      const nombreCompleto = `${tutor.nombre || ''} ${tutor.apellido || ''}`.toLowerCase();
      return (
        nombreCompleto.includes(query) ||
        (tutor.telefono || '').toLowerCase().includes(query) ||
        (tutor.correo || '').toLowerCase().includes(query) ||
        (tutor._id || '').toLowerCase().includes(query) ||
        (tutor.domicilio?.municipio || '').toLowerCase().includes(query) ||
        (tutor.domicilio?.estado || '').toLowerCase().includes(query) ||
        (tutor.domicilio?.colonia || '').toLowerCase().includes(query)
      );
    });
  });

  formulario = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    apellido: ['', [Validators.required, Validators.minLength(2)]],
    telefono: ['', [Validators.required, Validators.minLength(7)]],
    correo: ['', [Validators.required, Validators.email]],
    calle: [''],
    num_exterior: [''],
    colonia: [''],
    codigo_postal: [''],
    municipio: [''],
    estado: ['']
  });

  ngOnInit(): void {
    this.cargarTutores();
  }

  cargarTutores(mostrarLoader = true): void {
    if (mostrarLoader) {
      this.cargando.set(true);
    }
    this.error.set(null);

    this.tutorService.getTutores().subscribe({
      next: (data) => {
        this.tutores.set(data);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al obtener tutores:', err);
        this.error.set('No se pudo conectar con la API para tutores. Verifica que el backend esté activo en http://localhost:3000');
        this.cargando.set(false);
      }
    });
  }

  limpiarFiltro(): void {
    this.busqueda.set('');
  }

  abrirModalNuevo(): void {
    this.tutorEditandoId.set(null);
    this.errorFormulario.set(null);
    this.formulario.reset({
      nombre: '',
      apellido: '',
      telefono: '',
      correo: '',
      calle: '',
      num_exterior: '',
      colonia: '',
      codigo_postal: '',
      municipio: '',
      estado: ''
    });
    this.modalFormularioAbierto.set(true);
  }

  abrirModalEditar(tutor: Tutor): void {
    this.tutorEditandoId.set(tutor._id);
    this.errorFormulario.set(null);
    this.formulario.reset({
      nombre: tutor.nombre,
      apellido: tutor.apellido,
      telefono: tutor.telefono,
      correo: tutor.correo,
      calle: tutor.domicilio?.calle || '',
      num_exterior: tutor.domicilio?.num_exterior || '',
      colonia: tutor.domicilio?.colonia || '',
      codigo_postal: tutor.domicilio?.codigo_postal || '',
      municipio: tutor.domicilio?.municipio || '',
      estado: tutor.domicilio?.estado || ''
    });
    this.modalFormularioAbierto.set(true);
  }

  cerrarModalFormulario(): void {
    this.modalFormularioAbierto.set(false);
    this.errorFormulario.set(null);
  }

  guardarTutor(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.errorFormulario.set('Completa los campos obligatorios con información válida.');
      return;
    }

    const v = this.formulario.getRawValue();
    const payload: TutorPayload = {
      nombre: (v.nombre || '').trim(),
      apellido: (v.apellido || '').trim(),
      telefono: (v.telefono || '').trim(),
      correo: (v.correo || '').trim().toLowerCase(),
      domicilio: {
        calle: (v.calle || '').trim(),
        num_exterior: (v.num_exterior || '').trim(),
        num_interior: null,
        colonia: (v.colonia || '').trim(),
        codigo_postal: (v.codigo_postal || '').trim(),
        municipio: (v.municipio || '').trim(),
        estado: (v.estado || '').trim()
      }
    };

    this.guardando.set(true);
    this.errorFormulario.set(null);

    const editId = this.tutorEditandoId();
    const peticion$ = editId
      ? this.tutorService.updateTutor(editId, payload)
      : this.tutorService.createTutor(payload);

    peticion$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.modalFormularioAbierto.set(false);
        this.mostrarExito(
          editId
            ? `Tutor "${payload.nombre} ${payload.apellido}" actualizado en MongoDB Atlas.`
            : `Tutor "${payload.nombre} ${payload.apellido}" registrado en MongoDB Atlas.`
        );
        this.cargarTutores(false);
      },
      error: (err) => {
        this.guardando.set(false);
        this.errorFormulario.set(extractApiError(err, 'No se pudo guardar el tutor.'));
      }
    });
  }

  confirmarEliminacion(tutor: Tutor): void {
    this.tutorPorEliminar.set(tutor);
  }

  cancelarEliminacion(): void {
    this.tutorPorEliminar.set(null);
  }

  eliminarTutorConfirmado(): void {
    const objetivo = this.tutorPorEliminar();
    if (!objetivo) return;
    this.guardando.set(true);

    this.tutorService.deleteTutor(objetivo._id).subscribe({
      next: () => {
        this.guardando.set(false);
        this.tutorPorEliminar.set(null);
        this.mostrarExito(`Tutor "${objetivo.nombre} ${objetivo.apellido}" eliminado de MongoDB Atlas.`);
        this.cargarTutores(false);
      },
      error: (err) => {
        this.guardando.set(false);
        this.tutorPorEliminar.set(null);
        this.error.set(extractApiError(err, 'No se pudo eliminar el tutor.'));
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
