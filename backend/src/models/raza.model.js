const mongoose = require('mongoose');

const razaSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    id_especie: { type: String, required: true },
    nombre: { type: String, required: true, trim: true }
  },
  {
    collection: 'razas',
    versionKey: false
  }
);

module.exports = mongoose.model('Raza', razaSchema);
