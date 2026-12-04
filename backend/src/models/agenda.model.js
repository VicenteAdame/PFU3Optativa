const mongoose = require('mongoose');

const agendaSchema = new mongoose.Schema(
  {
    id_paciente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Paciente',
      required: [true, 'El paciente es obligatorio']
    },
    id_tutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tutor',
      required: [true, 'El tutor es obligatorio']
    },
    id_medico: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medico',
      required: [true, 'El médico es obligatorio']
    },
    estado: {
      type: String,
      required: [true, 'El estado de la cita es obligatorio'],
      enum: {
        values: ['Programada', 'Completada', 'Cancelada'],
        message: 'El estado debe ser Programada, Completada o Cancelada'
      },
      default: 'Programada'
    },
    fecha: {
      type: Date,
      required: [true, 'La fecha de la cita es obligatoria']
    },
    hora_inicio: {
      type: String,
      required: [true, 'La hora de inicio es obligatoria'],
      trim: true,
      match: [/^\d{2}:\d{2}$/, 'La hora de inicio debe tener formato HH:MM']
    },
    hora_fin: {
      type: String,
      required: [true, 'La hora de fin es obligatoria'],
      trim: true,
      match: [/^\d{2}:\d{2}$/, 'La hora de fin debe tener formato HH:MM']
    },
    concepto: {
      type: String,
      required: [true, 'El concepto de la cita es obligatorio'],
      trim: true,
      minlength: [3, 'El concepto debe tener al menos 3 caracteres']
    },
    clasificacion: {
      type: String,
      required: [true, 'La clasificación es obligatoria'],
      trim: true,
      default: 'Consulta'
    }
  },
  {
    collection: 'agenda',
    versionKey: false,
    timestamps: { createdAt: 'created_at', updatedAt: false }
  }
);

module.exports = mongoose.model('Agenda', agendaSchema);
