const mongoose = require('mongoose');
const agendaRepo = require('../repositories/agenda.repository');
const { AppError, createCrudService } = require('./crud.service');

function sanitizeAgenda(payload = {}) {
  const { id_paciente, id_tutor, id_medico, estado, fecha, hora_inicio, hora_fin, concepto, clasificacion } =
    payload;

  const refIds = [
    ['id_paciente', id_paciente, 'paciente'],
    ['id_tutor', id_tutor, 'tutor'],
    ['id_medico', id_medico, 'médico']
  ];

  const clean = {};
  for (const [key, value, label] of refIds) {
    if (!value || !mongoose.Types.ObjectId.isValid(value)) {
      throw new AppError(`Debes seleccionar un ${label} válido`, 400);
    }
    clean[key] = new mongoose.Types.ObjectId(value);
  }

  const parsedDate = fecha ? new Date(fecha) : null;
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    throw new AppError('La fecha de la cita es obligatoria y debe ser válida', 400);
  }

  clean.fecha = parsedDate;
  clean.hora_inicio = typeof hora_inicio === 'string' ? hora_inicio.trim() : hora_inicio;
  clean.hora_fin = typeof hora_fin === 'string' ? hora_fin.trim() : hora_fin;
  clean.concepto = typeof concepto === 'string' ? concepto.trim() : concepto;
  clean.clasificacion = typeof clasificacion === 'string' ? clasificacion.trim() : 'Consulta';
  clean.estado = typeof estado === 'string' ? estado.trim() : 'Programada';

  if (clean.hora_inicio && clean.hora_fin && clean.hora_fin <= clean.hora_inicio) {
    throw new AppError('La hora de fin debe ser posterior a la hora de inicio', 400);
  }

  return clean;
}

module.exports = createCrudService(agendaRepo, 'Cita', sanitizeAgenda);
