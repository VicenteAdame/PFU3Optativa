const mongoose = require('mongoose');

const medicoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    apellido: { type: String, required: true, trim: true },
    cedula_profesional: { type: String, required: true, trim: true },
    especialidad: { type: String, required: true, trim: true },
    activo: { type: Boolean, default: true }
  },
  {
    collection: 'medicos',
    versionKey: false
  }
);

module.exports = mongoose.model('Medico', medicoSchema);
