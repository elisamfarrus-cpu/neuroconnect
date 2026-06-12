const db = require('./db')
const { v4: uuidv4 } = require('uuid')

const defaultInterests = [
  { name: 'Música', category: 'arte' }, { name: 'Dibujo', category: 'arte' },
  { name: 'Fotografía', category: 'arte' }, { name: 'Videojuegos', category: 'ocio' },
  { name: 'Lectura', category: 'ocio' }, { name: 'Cine', category: 'ocio' },
  { name: 'Naturaleza', category: 'actividades' }, { name: 'Senderismo', category: 'actividades' },
  { name: 'Tecnología', category: 'conocimiento' }, { name: 'Ciencia', category: 'conocimiento' },
  { name: 'Animales', category: 'intereses' }, { name: 'Cocina', category: 'actividades' },
  { name: 'Yoga', category: 'bienestar' }, { name: 'Meditación', category: 'bienestar' },
  { name: 'Escritura', category: 'arte' }, { name: 'Teatro', category: 'arte' },
  { name: 'Baile', category: 'actividades' }, { name: 'Deportes', category: 'actividades' },
  { name: 'Astronomía', category: 'conocimiento' }, { name: 'Historia', category: 'conocimiento' },
  { name: 'Podcast', category: 'ocio' }, { name: 'Jardinería', category: 'actividades' },
  { name: 'Acuariofilia', category: 'intereses' }, { name: 'Robótica', category: 'conocimiento' },
  { name: 'Idiomas', category: 'conocimiento' }, { name: 'Voluntariado', category: 'bienestar' },
  { name: 'Programación', category: 'conocimiento' }, { name: 'Diseño', category: 'arte' },
]

const curiosities = [
  { name: 'Toco un instrumento musical', category: 'habilidades' },
  { name: 'Hablo 3+ idiomas', category: 'habilidades' },
  { name: 'He viajado a más de 10 países', category: 'viajes' },
  { name: 'Tengo un talento oculto', category: 'habilidades' },
  { name: 'Puedo mover las orejas', category: 'fisico' },
  { name: 'Soy zurdo/a', category: 'fisico' },
  { name: 'Tengo heterocromía (ojos de distinto color)', category: 'fisico' },
  { name: 'He hecho paracaidismo', category: 'aventura' },
  { name: 'Tengo un tatuaje (o varios)', category: 'fisico' },
  { name: 'Bailo mal pero me encanta', category: 'ocio' },
  { name: 'Sé hacer malabares', category: 'habilidades' },
  { name: 'Tengo un podcast o canal de YouTube', category: 'ocio' },
  { name: 'Escribo poesía o relatos', category: 'arte' },
  { name: 'Cocino como un chef', category: 'habilidades' },
  { name: 'Soy voluntario/a en una ONG', category: 'social' },
  { name: 'He conocido a mi ídolo', category: 'experiencias' },
  { name: 'Tengo un récord (de algo)', category: 'logros' },
  { name: 'He vivido en otro país', category: 'viajes' },
  { name: 'Tengo un huerto urbano', category: 'ocio' },
  { name: 'Medito a diario', category: 'bienestar' },
  { name: 'Soy vegano/a o vegetariano/a', category: 'estilo-vida' },
  { name: 'Colecciono algo (sellos, funkos, piedras...)', category: 'ocio' },
  { name: 'Duermo menos de 6h y estoy bien', category: 'fisico' },
  { name: 'Soy muy buen imitador/a', category: 'habilidades' },
  { name: 'He subido un pico de +4000m', category: 'aventura' },
  { name: 'Tengo un don para los debates', category: 'habilidades' },
  { name: 'Sé leer las cartas del tarot', category: 'habilidades' },
  { name: 'He escrito un libro', category: 'logros' },
  { name: 'Aparezco en Wikipedia', category: 'logros' },
  { name: 'Tengo memoria fotográfica', category: 'fisico' },
]

const insInt = db.prepare('INSERT OR IGNORE INTO interests (id, name, category) VALUES (?, ?, ?)')
const insCur = db.prepare('INSERT OR IGNORE INTO curiosities (id, name, category) VALUES (?, ?, ?)')

db.transaction(() => {
  for (const i of defaultInterests) insInt.run(uuidv4(), i.name, i.category)
  for (const c of curiosities) insCur.run(uuidv4(), c.name, c.category)
})()

module.exports = { defaultInterests, curiosities }
