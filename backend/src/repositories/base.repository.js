/**
 * Repositorio base reutilizable para operaciones CRUD sobre modelos Mongoose.
 */
function createBaseRepository(Model, defaultSort = { created_at: -1 }) {
  return {
    findAll: () => Model.find().sort(defaultSort).lean(),
    findById: (id) => Model.findById(id).lean(),
    create: (data) => Model.create(data),
    updateById: (id, data) =>
      Model.findByIdAndUpdate(id, data, {
        new: true,
        runValidators: true
      }).lean(),
    deleteById: (id) => Model.findByIdAndDelete(id).lean()
  };
}

module.exports = { createBaseRepository };
