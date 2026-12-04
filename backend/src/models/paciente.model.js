const mongoose = require('mongoose');

const tutorRelacionSchema = new mongoose.Schema(
  {
    id_tutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tutor',
      required: [true, 'El id del tutor es obligatorio']
    },
    es_principal: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const pacienteSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del paciente es obligatorio'],
      trim: true,
      minlength: [2, 'El nombre debe tener al menos 2 caracteres']
    },
    id_raza: {
      type: String,
      required: [true, 'La raza es obligatoria'],
      trim: true
    },
    sexo: {
      type: String,
      required: [true, 'El sexo es obligatorio'],
      enum: {
        values: ['M', 'H'],
        message: 'El sexo debe ser M (Macho) o H (Hembra)'
      }
    },
    color: {
      type: String,
      required: [true, 'El color es obligatorio'],
      trim: true
    },
    peso_kg: {
      type: Number,
      required: [true, 'El peso en kg es obligatorio'],
      min: [0.05, 'El peso debe ser mayor a 0 kg'],
      max: [200, 'El peso no puede exceder los 200 kg']
    },
    fecha_nacimiento: {
      type: Date,
      default: null
    },
    tutores: {
      type: [tutorRelacionSchema],
      default: []
    }
  },
  {
    collection: 'pacientes',
    versionKey: false,
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

module.exports = mongoose.model('Paciente', pacienteSchema);
