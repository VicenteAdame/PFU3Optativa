const catalogoRepo = require('../repositories/catalogo.repository');

module.exports = {
  getRazas: () => catalogoRepo.findAllRazas(),
  getEspecies: () => catalogoRepo.findAllEspecies(),
  getMedicos: () => catalogoRepo.findAllMedicos()
};
