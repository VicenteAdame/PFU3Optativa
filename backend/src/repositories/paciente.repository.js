const Paciente = require('../models/paciente.model');
const { createBaseRepository } = require('./base.repository');

const base = createBaseRepository(Paciente, { created_at: -1 });

module.exports = {
  ...base
};
