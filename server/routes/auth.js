const express = require('express')
const bcrypt = require('bcryptjs')
const { v4: uuidv4 } = require('uuid')
const db = require('../models/db')
const { generateToken } = require('../middleware/auth')

const router = express.Router()

router.post('/register', (req, res) => {
  const { email, username, password, displayName, birthYear, neurotype, gender, sexualOrientation } = req.body

  if (!email || !username || !password) {
    return res.status(400).json({ error: 'Email, usuario y contraseña son obligatorios' })
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(email, username)
  if (existing) {
    return res.status(409).json({ error: 'El email o usuario ya existe' })
  }

  const id = uuidv4()
  const hashed = bcrypt.hashSync(password, 10)

  db.prepare(`
    INSERT INTO users (id, email, username, password, display_name, birth_year, gender, sexual_orientation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, email, username, hashed, displayName || username, birthYear || null, gender || null, sexualOrientation || null)

  if (neurotype) {
    const profileId = uuidv4()
    db.prepare(`
      INSERT INTO neuro_profiles (id, user_id, neurotype)
      VALUES (?, ?, ?)
    `).run(profileId, id, neurotype)
  }

  const token = generateToken(id)
  res.status(201).json({ token, user: { id, email, username, displayName: displayName || username } })
})

router.post('/login', (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son obligatorios' })
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Credenciales inválidas' })
  }

  const token = generateToken(user.id)
  res.json({ token, user: { id: user.id, email: user.email, username: user.username, displayName: user.display_name } })
})

router.get('/me', require('../middleware/auth').authenticate, (req, res) => {
  const user = db.prepare(`
    SELECT u.id, u.email, u.username, u.display_name, u.bio, u.avatar, u.photo, u.gender, u.sexual_orientation, u.birth_year, u.created_at,
           np.neurotype, np.subtype, np.diagnosis_year, np.preferences, np.accessibility, np.communication_style,
           l.lat, l.lng, l.city, l.province, l.community, l.neighborhood, l.show_exact, l.radius_km
    FROM users u
    LEFT JOIN neuro_profiles np ON np.user_id = u.id
    LEFT JOIN locations l ON l.user_id = u.id
    WHERE u.id = ?
  `).get(req.userId)

  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' })

  const interests = db.prepare(`
    SELECT i.id, i.name, i.category
    FROM interests i
    JOIN user_interests ui ON ui.interest_id = i.id
    WHERE ui.user_id = ?
  `).all(req.userId)

  const curiosities = db.prepare(`
    SELECT c.id, c.name, c.category
    FROM curiosities c
    JOIN user_curiosities uc ON uc.curiosity_id = c.id
    WHERE uc.user_id = ?
  `).all(req.userId)

  res.json({ ...user, interests, curiosities })
})

module.exports = router
