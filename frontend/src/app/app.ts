import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PacientesComponent } from './components/pacientes/pacientes.component';
import { TutoresComponent } from './components/tutores/tutores.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, PacientesComponent, TutoresComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'Veterinaria Flores';
  seccionActiva: 'pacientes' | 'tutores' = 'pacientes';

  cambiarSeccion(seccion: 'pacientes' | 'tutores') {
    this.seccionActiva = seccion;
  }
}
