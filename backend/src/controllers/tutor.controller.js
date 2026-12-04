const tutorService = require('../services/tutor.service');
const { createCrudController } = require('./crud.controller');

module.exports = createCrudController(tutorService);
