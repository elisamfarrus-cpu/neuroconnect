const express = require('express')
const db = require('../models/db')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

router.get('/nearby', authenticate, (req, res) => {
  const { lat, lng, radiusKm, community, province, city, neurotype, page = 1 } = req.query
  const limit = 20
  const offset = (parseInt(page) - 1) * limit

  let conditions = ['l.user_id != ?']
  let params = [req.userId]

  if (lat && lng && radiusKm) {
    const r = parseFloat(radiusKm) / 111.32
    conditions.push('(l.lat BETWEEN ? AND ?)')
    conditions.push('(l.lng BETWEEN ? AND ?)')
    const latF = parseFloat(lat)
    const lngF = parseFloat(lng)
    params.push(latF - r, latF + r, lngF - r, lngF + r)
  }

  if (community) { conditions.push('l.community = ?'); params.push(community) }
  if (province) { conditions.push('l.province = ?'); params.push(province) }
  if (city) { conditions.push('l.city = ?'); params.push(city) }
  if (neurotype) { conditions.push('np.neurotype = ?'); params.push(neurotype) }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''

  const users = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.bio, u.avatar, u.photo, u.gender, u.sexual_orientation,
           np.neurotype, np.subtype,
           l.lat, l.lng, l.city, l.province, l.community, l.neighborhood, l.show_exact, l.radius_km
    FROM locations l
    JOIN users u ON u.id = l.user_id
    LEFT JOIN neuro_profiles np ON np.user_id = u.id
    ${where}
    ORDER BY u.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset)

  const total = db.prepare(`
    SELECT COUNT(*) as count
    FROM locations l
    JOIN users u ON u.id = l.user_id
    LEFT JOIN neuro_profiles np ON np.user_id = u.id
    ${where}
  `).get(...params)

  res.json({ users, total: total.count, page: parseInt(page), pages: Math.ceil(total.count / limit) })
})

router.get('/interests', authenticate, (req, res) => {
  const interests = db.prepare('SELECT * FROM interests ORDER BY category, name').all()
  res.json(interests)
})

router.get('/curiosities', authenticate, (req, res) => {
  const curiosities = db.prepare('SELECT * FROM curiosities ORDER BY category, name').all()
  res.json(curiosities)
})

router.get('/user/:id', authenticate, (req, res) => {
  const user = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.bio, u.avatar, u.photo, u.gender, u.sexual_orientation, u.birth_year,
           np.neurotype, np.subtype, np.communication_style,
           l.city, l.province, l.community
    FROM users u
    LEFT JOIN neuro_profiles np ON np.user_id = u.id
    LEFT JOIN locations l ON l.user_id = u.id
    WHERE u.id = ?
  `).get(req.params.id)

  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' })

  const interests = db.prepare(`
    SELECT i.name, i.category
    FROM interests i
    JOIN user_interests ui ON ui.interest_id = i.id
    WHERE ui.user_id = ?
  `).all(req.params.id)

  const curiosities = db.prepare(`
    SELECT c.name, c.category
    FROM curiosities c
    JOIN user_curiosities uc ON uc.curiosity_id = c.id
    WHERE uc.user_id = ?
  `).all(req.params.id)

  res.json({ ...user, interests, curiosities })
})

module.exports = router
