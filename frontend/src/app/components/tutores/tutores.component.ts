import { Component, OnInit, inject } from '@angular/core';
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

  tutores: Tutor[] = [];
  cargando = true;
  guardando = false;
  error: string | null = null;
  mensajeExito: string | null = null;
  errorFormulario: string | null = null;

  busqueda = '';
  vista: 'tarjetas' | 'tabla' = 'tarjetas';

  modalFormularioAbierto = false;
  tutorEditandoId: string | null = null;
  tutorPorEliminar: Tutor | null = null;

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
        this.error = 'No se pudo conectar con la API para tutores. Verifica que el backend esté activo en http://localhost:3000';
        this.cargando = false;
      }
    });
  }

  get tutoresFiltrados(): Tutor[] {
    const query = this.busqueda.trim().toLowerCase();
    if (!query) return this.tutores;

    return this.tutores.filter((tutor) => {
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
  }

  limpiarFiltro(): void {
    this.busqueda = '';
  }

  abrirModalNuevo(): void {
    this.tutorEditandoId = null;
    this.errorFormulario = null;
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
    this.modalFormularioAbierto = true;
  }

  abrirModalEditar(tutor: Tutor): void {
    this.tutorEditandoId = tutor._id;
    this.errorFormulario = null;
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
    this.modalFormularioAbierto = true;
  }

  cerrarModalFormulario(): void {
    this.modalFormularioAbierto = false;
    this.errorFormulario = null;
  }

  guardarTutor(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.errorFormulario = 'Completa los campos obligatorios con información válida.';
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

    this.guardando = true;
    this.errorFormulario = null;

    const peticion$ = this.tutorEditandoId
      ? this.tutorService.updateTutor(this.tutorEditandoId, payload)
      : this.tutorService.createTutor(payload);

    peticion$.subscribe({
      next: () => {
        this.guardando = false;
        this.modalFormularioAbierto = false;
        this.mostrarExito(
          this.tutorEditandoId
            ? `Tutor "${payload.nombre} ${payload.apellido}" actualizado en MongoDB Atlas.`
            : `Tutor "${payload.nombre} ${payload.apellido}" registrado en MongoDB Atlas.`
        );
        this.cargarTutores();
      },
      error: (err) => {
        this.guardando = false;
        this.errorFormulario = extractApiError(err, 'No se pudo guardar el tutor.');
      }
    });
  }

  confirmarEliminacion(tutor: Tutor): void {
    this.tutorPorEliminar = tutor;
  }

  cancelarEliminacion(): void {
    this.tutorPorEliminar = null;
  }

  eliminarTutorConfirmado(): void {
    if (!this.tutorPorEliminar) return;
    const objetivo = this.tutorPorEliminar;
    this.guardando = true;

    this.tutorService.deleteTutor(objetivo._id).subscribe({
      next: () => {
        this.guardando = false;
        this.tutorPorEliminar = null;
        this.mostrarExito(`Tutor "${objetivo.nombre} ${objetivo.apellido}" eliminado de MongoDB Atlas.`);
        this.cargarTutores();
      },
      error: (err) => {
        this.guardando = false;
        this.tutorPorEliminar = null;
        this.error = extractApiError(err, 'No se pudo eliminar el tutor.');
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
