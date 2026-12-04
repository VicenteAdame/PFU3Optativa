const mongoose = require('mongoose');

class AppError extends Error {
  constructor(message, statusCode = 400, detalles = []) {
    super(message);
    this.statusCode = statusCode;
    this.detalles = detalles;
  }
}

function assertValidObjectId(id, label = 'registro') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`El ID de ${label} proporcionado no es válido`, 400);
  }
}

function createCrudService(repository, entityName, sanitizePayload = (d) => d) {
  return {
    async list() {
      return repository.findAll();
    },

    async getById(id) {
      assertValidObjectId(id, entityName);
      const doc = await repository.findById(id);
      if (!doc) {
        throw new AppError(`${entityName} no encontrado`, 404);
      }
      return doc;
    },

    async create(payload) {
      const cleanData = sanitizePayload(payload);
      return repository.create(cleanData);
    },

    async update(id, payload) {
      assertValidObjectId(id, entityName);
      const cleanData = sanitizePayload(payload);
      const updated = await repository.updateById(id, cleanData);
      if (!updated) {
        throw new AppError(`${entityName} no encontrado`, 404);
      }
      return updated;
    },

    async remove(id) {
      assertValidObjectId(id, entityName);
      const deleted = await repository.deleteById(id);
      if (!deleted) {
        throw new AppError(`${entityName} no encontrado`, 404);
      }
      return deleted;
    }
  };
}

module.exports = { AppError, createCrudService };
