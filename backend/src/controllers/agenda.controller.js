const agendaService = require('../services/agenda.service');
const { createCrudController } = require('./crud.controller');

module.exports = createCrudController(agendaService);
