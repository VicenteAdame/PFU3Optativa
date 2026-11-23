const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a Atlas');
  } catch (error) {
    console.error(`Error al conectar con MongoDB Atlas: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
