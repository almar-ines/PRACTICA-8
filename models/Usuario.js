const mongoose = require('mongoose')

// Schema del usuario: el email es único y se guarda en minúsculas y sin espacios
// La contraseña se guarda siempre encriptada (el hash se crea en el controlador)
const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }
})

module.exports = mongoose.model('Usuario', usuarioSchema)
