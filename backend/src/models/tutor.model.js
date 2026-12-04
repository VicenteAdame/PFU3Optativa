const mongoose = require('mongoose');

const domicilioSchema = new mongoose.Schema(
  {
    calle: { type: String, trim: true, default: '' },
    num_exterior: { type: String, trim: true, default: '' },
    num_interior: { type: String, trim: true, default: null },
    colonia: { type: String, trim: true, default: '' },
    codigo_postal: { type: String, trim: true, default: '' },
    municipio: { type: String, trim: true, default: '' },
    estado: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const tutorSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del tutor es obligatorio'],
      trim: true,
      minlength: [2, 'El nombre debe tener al menos 2 caracteres']
    },
    apellido: {
      type: String,
      required: [true, 'El apellido del tutor es obligatorio'],
      trim: true,
      minlength: [2, 'El apellido debe tener al menos 2 caracteres']
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
      minlength: [7, 'El teléfono debe tener al menos 7 dígitos']
    },
    correo: {
      type: String,
      required: [true, 'El correo electrónico es obligatorio'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El correo electrónico no tiene un formato válido']
    },
    domicilio: {
      type: domicilioSchema,
      default: () => ({})
    }
  },
  {
    collection: 'tutores',
    versionKey: false,
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

module.exports = mongoose.model('Tutor', tutorSchema);
