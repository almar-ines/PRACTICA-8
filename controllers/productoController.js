const Producto = require('../models/Producto')

// Verifica que el body tenga todos los campos requeridos
function camposValidos({ nombre, descripcion, precio }) {
  return nombre !== undefined && descripcion !== undefined && precio !== undefined
}

// GET /productos - Listar todos
const listarProductos = async (req, res) => {
  try {
    const productos = await Producto.find()
    res.json(productos)
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los productos' })
  }
}

// GET /productos/:id - Obtener uno por id
const obtenerProducto = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id)
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }
    res.json(producto)
  } catch (error) {
    res.status(400).json({ mensaje: 'Id no valido' })
  }
}

// POST /productos - Crear (requiere token)
const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio } = req.body
    if (!camposValidos(req.body)) {
      return res.status(400).json({ mensaje: 'Faltan campos obligatorios' })
    }
    const nuevoProducto = await Producto.create({ nombre, descripcion, precio })
    res.status(201).json(nuevoProducto)
  } catch (error) {
    // Error de validación del schema (campo vacío, precio negativo, etc.)
    res.status(400).json({ mensaje: error.message })
  }
}

// PUT /productos/:id - Actualizar (requiere token)
const actualizarProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio } = req.body
    if (!camposValidos(req.body)) {
      return res.status(400).json({ mensaje: 'Faltan campos obligatorios' })
    }
    const productoActualizado = await Producto.findByIdAndUpdate(
      req.params.id,
      { nombre, descripcion, precio },
      { new: true, runValidators: true }
    )
    if (!productoActualizado) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }
    res.status(200).json(productoActualizado)
  } catch (error) {
    // Id con formato inválido o datos que no pasan la validación
    res.status(400).json({ mensaje: error.message })
  }
}

// DELETE /productos/:id - Eliminar (requiere token)
const eliminarProducto = async (req, res) => {
  try {
    const productoEliminado = await Producto.findByIdAndDelete(req.params.id)
    if (!productoEliminado) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }
    res.json({
      mensaje: 'Producto eliminado correctamente',
      producto: productoEliminado
    })
  } catch (error) {
    res.status(400).json({ mensaje: 'Id no valido' })
  }
}

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
}
