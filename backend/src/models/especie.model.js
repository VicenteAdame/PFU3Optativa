const mongoose = require('mongoose');

const especieSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    nombre: { type: String, required: true, trim: true }
  },
  {
    collection: 'especies',
    versionKey: false
  }
);

module.exports = mongoose.model('Especie', especieSchema);
