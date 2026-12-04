const Tutor = require('../models/tutor.model');
const { createBaseRepository } = require('./base.repository');

const base = createBaseRepository(Tutor, { created_at: -1 });

module.exports = {
  ...base
};
