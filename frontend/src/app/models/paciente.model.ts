export interface TutorRelacion {
  id_tutor: string;
  es_principal: boolean;
}

export interface Paciente {
  _id: string;
  nombre: string;
  id_raza: string;
  sexo: string;
  color: string;
  peso_kg: number;
  fecha_nacimiento?: string;
  tutores?: TutorRelacion[];
  created_at?: string;
  updated_at?: string;
}
