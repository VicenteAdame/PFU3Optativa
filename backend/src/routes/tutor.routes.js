const tutorController = require('../controllers/tutor.controller');
const { createCrudRouter } = require('./crud.routes');

module.exports = createCrudRouter(tutorController);
