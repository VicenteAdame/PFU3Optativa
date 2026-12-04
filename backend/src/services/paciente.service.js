const mongoose = require('mongoose');
const pacienteRepo = require('../repositories/paciente.repository');
const { AppError, createCrudService } = require('./crud.service');

function sanitizePaciente(payload = {}) {
  const { nombre, id_raza, sexo, color, peso_kg, fecha_nacimiento, tutores } = payload;

  const clean = {
    nombre: typeof nombre === 'string' ? nombre.trim() : nombre,
    id_raza: typeof id_raza === 'string' ? id_raza.trim() : id_raza,
    sexo: typeof sexo === 'string' ? sexo.trim().toUpperCase() : sexo,
    color: typeof color === 'string' ? color.trim() : color,
    peso_kg: peso_kg !== undefined && peso_kg !== '' ? Number(peso_kg) : undefined
  };

  if (fecha_nacimiento) {
    const parsedDate = new Date(fecha_nacimiento);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('La fecha de nacimiento no es válida', 400);
    }
    clean.fecha_nacimiento = parsedDate;
  } else if (fecha_nacimiento === null || fecha_nacimiento === '') {
    clean.fecha_nacimiento = null;
  }

  if (Array.isArray(tutores)) {
    clean.tutores = tutores
      .filter((t) => t && t.id_tutor)
      .map((t) => {
        if (!mongoose.Types.ObjectId.isValid(t.id_tutor)) {
          throw new AppError('Uno de los tutores seleccionados tiene un ID inválido', 400);
        }
        return {
          id_tutor: new mongoose.Types.ObjectId(t.id_tutor),
          es_principal: Boolean(t.es_principal)
        };
      });
  }

  return clean;
}

module.exports = createCrudService(pacienteRepo, 'Paciente', sanitizePaciente);
