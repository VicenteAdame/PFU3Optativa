export type EstadoCita = 'Programada' | 'Completada' | 'Cancelada';

export interface CitaAgenda {
  _id: string;
  id_paciente: string;
  id_tutor: string;
  id_medico: string;
  estado: EstadoCita;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  concepto: string;
  clasificacion: string;
  created_at?: string;
}

export interface CitaAgendaPayload {
  id_paciente: string;
  id_tutor: string;
  id_medico: string;
  estado: EstadoCita;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  concepto: string;
  clasificacion: string;
}
