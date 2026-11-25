const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Endpoint directo para pacientes
app.get('/api/pacientes', async (req, res) => {
  try {
    const data = await mongoose.connection.db.collection('pacientes').find({}).toArray();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar pacientes', detalle: error.message });
  }
});

// Endpoint directo para tutores
app.get('/api/tutores', async (req, res) => {
  try {
    const data = await mongoose.connection.db.collection('tutores').find({}).toArray();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar tutores', detalle: error.message });
  }
});

// Endpoint genérico para probar cualquier otra colección desde el navegador (tutores, consultas, etc.)
app.get('/api/:coleccion', async (req, res) => {
  try {
    const { coleccion } = req.params;
    const data = await mongoose.connection.db.collection(coleccion).find({}).toArray();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: `Error al consultar ${req.params.coleccion}`, detalle: error.message });
  }
});

// Ruta informativa en la raíz
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API Backend Veterinaria Flores en ejecución',
    ejemplo: '/api/pacientes'
  });
});

// Arrancar el servidor SOLO si conecta exitosamente a Atlas
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
      console.log(`Prueba en tu navegador: http://localhost:${PORT}/api/pacientes`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
  }
};

startServer();

module.exports = app;
