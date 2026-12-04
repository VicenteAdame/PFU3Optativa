const agendaController = require('../controllers/agenda.controller');
const { createCrudRouter } = require('./crud.routes');

module.exports = createCrudRouter(agendaController);
