const express = require('express');
const catalogoController = require('../controllers/catalogo.controller');

const router = express.Router();

router.get('/razas', catalogoController.getRazas);
router.get('/especies', catalogoController.getEspecies);
router.get('/medicos', catalogoController.getMedicos);

module.exports = router;
