const jwt = require('jsonwebtoken')

// Middleware que protege rutas: solo deja pasar peticiones con un token JWT válido
const verificarToken = (req, res, next) => {
  const encabezado = req.headers.authorization

  // El encabezado debe existir y tener el formato "Bearer TOKEN"
  if (!encabezado || !encabezado.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Acceso denegado: falta el token' })
  }

  // Quitar la palabra "Bearer " para quedarnos solo con el token
  const token = encabezado.split(' ')[1]

  try {
    // Si el token es inválido, fue alterado o expiró, jwt.verify lanza un error
    const datos = jwt.verify(token, process.env.JWT_SECRET)
    req.usuario = datos
    next()
  } catch (error) {
    res.status(401).json({ mensaje: 'Token invalido o expirado' })
  }
}

module.exports = verificarToken
