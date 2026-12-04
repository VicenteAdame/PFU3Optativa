const pacienteController = require('../controllers/paciente.controller');
const { createCrudRouter } = require('./crud.routes');

module.exports = createCrudRouter(pacienteController);
