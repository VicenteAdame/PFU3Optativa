const { AppError } = require('../services/crud.service');

function handleControllerError(res, error) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: error.message,
      detalles: error.detalles || []
    });
  }

  if (error && error.name === 'ValidationError') {
    const detalles = Object.values(error.errors).map((e) => e.message);
    return res.status(400).json({
      error: detalles[0] || 'Datos incompletos o inválidos',
      detalles
    });
  }

  if (error && error.name === 'CastError') {
    return res.status(400).json({
      error: `Formato inválido en el campo ${error.path}`
    });
  }

  console.error('Error interno en controlador:', error);
  return res.status(500).json({
    error: 'Error interno del servidor',
    detalle: error.message
  });
}

function createCrudController(service) {
  return {
    getAll: async (_req, res) => {
      try {
        const items = await service.list();
        res.json(items);
      } catch (error) {
        handleControllerError(res, error);
      }
    },

    getById: async (req, res) => {
      try {
        const item = await service.getById(req.params.id);
        res.json(item);
      } catch (error) {
        handleControllerError(res, error);
      }
    },

    create: async (req, res) => {
      try {
        const created = await service.create(req.body);
        res.status(201).json(created);
      } catch (error) {
        handleControllerError(res, error);
      }
    },

    update: async (req, res) => {
      try {
        const updated = await service.update(req.params.id, req.body);
        res.json(updated);
      } catch (error) {
        handleControllerError(res, error);
      }
    },

    remove: async (req, res) => {
      try {
        const deleted = await service.remove(req.params.id);
        res.json({ mensaje: 'Registro eliminado correctamente', registro: deleted });
      } catch (error) {
        handleControllerError(res, error);
      }
    }
  };
}

module.exports = { createCrudController, handleControllerError };
