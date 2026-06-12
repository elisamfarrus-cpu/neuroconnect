const db = require('./db')

const defaultInterests = [
  { name: 'Música', category: 'arte' },
  { name: 'Dibujo', category: 'arte' },
  { name: 'Fotografía', category: 'arte' },
  { name: 'Videojuegos', category: 'ocio' },
  { name: 'Lectura', category: 'ocio' },
  { name: 'Cine', category: 'ocio' },
  { name: 'Naturaleza', category: 'actividades' },
  { name: 'Senderismo', category: 'actividades' },
  { name: 'Tecnología', category: 'conocimiento' },
  { name: 'Ciencia', category: 'conocimiento' },
  { name: 'Animales', category: 'intereses' },
  { name: 'Cocina', category: 'actividades' },
  { name: 'Yoga', category: 'bienestar' },
  { name: 'Meditación', category: 'bienestar' },
  { name: 'Escritura', category: 'arte' },
  { name: 'Teatro', category: 'arte' },
  { name: 'Baile', category: 'actividades' },
  { name: 'Deportes', category: 'actividades' },
  { name: 'Astronomía', category: 'conocimiento' },
  { name: 'Historia', category: 'conocimiento' },
]

const insert = db.prepare('INSERT OR IGNORE INTO interests (id, name, category) VALUES (?, ?, ?)')
const tx = db.transaction(() => {
  for (const i of defaultInterests) {
    insert.run(require('uuid').v4(), i.name, i.category)
  }
})
tx()

module.exports = { defaultInterests }
