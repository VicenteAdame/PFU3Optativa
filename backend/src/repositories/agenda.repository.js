const Agenda = require('../models/agenda.model');
const { createBaseRepository } = require('./base.repository');

const base = createBaseRepository(Agenda, { fecha: -1, hora_inicio: 1 });

module.exports = {
  ...base
};
