export interface Raza {
  _id: string;
  id_especie: string;
  nombre: string;
}

export interface Especie {
  _id: string;
  nombre: string;
}

export interface Medico {
  _id: string;
  nombre: string;
  apellido: string;
  cedula_profesional: string;
  especialidad: string;
  activo: boolean;
}
