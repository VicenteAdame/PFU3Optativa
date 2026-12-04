const pacienteService = require('../services/paciente.service');
const { createCrudController } = require('./crud.controller');

module.exports = createCrudController(pacienteService);
