const Raza = require('../models/raza.model');
const Especie = require('../models/especie.model');
const Medico = require('../models/medico.model');

module.exports = {
  findAllRazas: () => Raza.find().sort({ nombre: 1 }).lean(),
  findAllEspecies: () => Especie.find().sort({ nombre: 1 }).lean(),
  findAllMedicos: () => Medico.find({ activo: true }).sort({ nombre: 1 }).lean()
};
