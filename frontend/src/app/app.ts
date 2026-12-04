import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InicioComponent, SeccionApp } from './components/inicio/inicio.component';
import { PacientesComponent } from './components/pacientes/pacientes.component';
import { TutoresComponent } from './components/tutores/tutores.component';
import { AgendaComponent } from './components/agenda/agenda.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, InicioComponent, PacientesComponent, TutoresComponent, AgendaComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'Veterinaria Flores';
  seccionActiva = signal<SeccionApp>('inicio');

  cambiarSeccion(seccion: SeccionApp): void {
    this.seccionActiva.set(seccion);
  }
}
