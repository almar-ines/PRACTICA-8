const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// POST /auth/registro - Registrar un usuario nuevo
const registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body

    // Validar que lleguen los tres campos
    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Faltan campos obligatorios' })
    }

    // Revisar si ya existe un usuario con ese email
    const existe = await Usuario.findOne({ email: email.toLowerCase().trim() })
    if (existe) {
      return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
    }

    // Encriptar la contraseña antes de guardarla (nunca en texto plano)
    const passwordEncriptada = await bcrypt.hash(password, 10)
    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      password: passwordEncriptada
    })

    // Responder SIN la contraseña (ni encriptada)
    res.status(201).json({
      mensaje: 'Usuario registrado',
      usuario: {
        _id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email
      }
    })
  } catch (error) {
    // Código 11000: email duplicado detectado por el índice único de MongoDB
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
    }
    res.status(400).json({ mensaje: error.message })
  }
}

// POST /auth/login - Iniciar sesión y recibir el token
const login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Validar que lleguen los dos campos
    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Faltan campos obligatorios' })
    }

    // Buscar el usuario por email y comparar la contraseña con el hash guardado
    const usuario = await Usuario.findOne({ email: email.toLowerCase().trim() })
    const passwordCorrecta = usuario
      ? await bcrypt.compare(password, usuario.password)
      : false

    // Mismo mensaje si falla el email o la contraseña, para no revelar qué correos existen
    if (!usuario || !passwordCorrecta) {
      return res.status(401).json({ mensaje: 'Credenciales invalidas' })
    }

    // Crear el token con el id del usuario, firmado con la clave del .env
    const token = jwt.sign(
      { id: usuario._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    res.status(200).json({
      mensaje: 'Login exitoso',
      token,
      usuario: {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email
      }
    })
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al iniciar sesion' })
  }
}

module.exports = { registro, login }
