const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();
const connectDB = require('./config/db');

const pacienteRoutes = require('./routes/paciente.routes');
const tutorRoutes = require('./routes/tutor.routes');
const agendaRoutes = require('./routes/agenda.routes');
const catalogoRoutes = require('./routes/catalogo.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas principales por capas (CRUD completo)
app.use('/api/pacientes', pacienteRoutes);
app.use('/api/tutores', tutorRoutes);
app.use('/api/agenda', agendaRoutes);
app.use('/api/catalogos', catalogoRoutes);

// Alias directos para catálogos y colecciones de solo lectura
app.get('/api/razas', (req, res, next) => {
  req.url = '/razas';
  catalogoRoutes(req, res, next);
});

app.get('/api/especies', (req, res, next) => {
  req.url = '/especies';
  catalogoRoutes(req, res, next);
});

app.get('/api/medicos', (req, res, next) => {
  req.url = '/medicos';
  catalogoRoutes(req, res, next);
});

// Ruta de estado e información de la API
app.get('/', (_req, res) => {
  res.json({
    mensaje: 'API Backend Veterinaria Flores en ejecución',
    estado: mongoose.connection.readyState === 1 ? 'Conectado a Atlas' : 'Desconectado',
    endpoints: {
      pacientes: '/api/pacientes',
      tutores: '/api/tutores',
      agenda: '/api/agenda',
      razas: '/api/razas',
      especies: '/api/especies',
      medicos: '/api/medicos'
    }
  });
});

// Consulta genérica de solo lectura para otras colecciones (consultas, vacunas, pagos, etc.)
app.get('/api/:coleccion', async (req, res) => {
  try {
    const { coleccion } = req.params;
    const data = await mongoose.connection.db.collection(coleccion).find({}).toArray();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: `Error al consultar ${req.params.coleccion}`, detalle: error.message });
  }
});

// Arrancar el servidor SOLO si conecta exitosamente a Atlas
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
      console.log(`Endpoints disponibles: /api/pacientes, /api/tutores, /api/agenda`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
  }
};

startServer();

module.exports = app;
