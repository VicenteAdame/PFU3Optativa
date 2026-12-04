const tutorRepo = require('../repositories/tutor.repository');
const { createCrudService } = require('./crud.service');

function sanitizeTutor(payload = {}) {
  const { nombre, apellido, telefono, correo, domicilio } = payload;

  const clean = {
    nombre: typeof nombre === 'string' ? nombre.trim() : nombre,
    apellido: typeof apellido === 'string' ? apellido.trim() : apellido,
    telefono: typeof telefono === 'string' ? telefono.trim() : telefono,
    correo: typeof correo === 'string' ? correo.trim().toLowerCase() : correo
  };

  if (domicilio && typeof domicilio === 'object') {
    clean.domicilio = {
      calle: typeof domicilio.calle === 'string' ? domicilio.calle.trim() : '',
      num_exterior: typeof domicilio.num_exterior === 'string' ? domicilio.num_exterior.trim() : '',
      num_interior:
        typeof domicilio.num_interior === 'string' && domicilio.num_interior.trim()
          ? domicilio.num_interior.trim()
          : null,
      colonia: typeof domicilio.colonia === 'string' ? domicilio.colonia.trim() : '',
      codigo_postal: typeof domicilio.codigo_postal === 'string' ? domicilio.codigo_postal.trim() : '',
      municipio: typeof domicilio.municipio === 'string' ? domicilio.municipio.trim() : '',
      estado: typeof domicilio.estado === 'string' ? domicilio.estado.trim() : ''
    };
  }

  return clean;
}

module.exports = createCrudService(tutorRepo, 'Tutor', sanitizeTutor);
