const catalogoService = require('../services/catalogo.service');
const { handleControllerError } = require('./crud.controller');

module.exports = {
  getRazas: async (_req, res) => {
    try {
      res.json(await catalogoService.getRazas());
    } catch (error) {
      handleControllerError(res, error);
    }
  },
  getEspecies: async (_req, res) => {
    try {
      res.json(await catalogoService.getEspecies());
    } catch (error) {
      handleControllerError(res, error);
    }
  },
  getMedicos: async (_req, res) => {
    try {
      res.json(await catalogoService.getMedicos());
    } catch (error) {
      handleControllerError(res, error);
    }
  }
};
