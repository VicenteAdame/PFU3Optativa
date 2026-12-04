export interface Domicilio {
  calle?: string;
  num_exterior?: string;
  num_interior?: string | null;
  colonia?: string;
  codigo_postal?: string;
  municipio?: string;
  estado?: string;
}

export interface Tutor {
  _id: string;
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
  domicilio?: Domicilio;
  created_at?: string;
  updated_at?: string;
}

export interface TutorPayload {
  nombre: string;
  apellido: string;
  telefono: string;
  correo: string;
  domicilio?: Domicilio;
}
