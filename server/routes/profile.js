const express = require('express')
const { v4: uuidv4 } = require('uuid')
const db = require('../models/db')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

router.put('/', authenticate, (req, res) => {
  const { displayName, bio, birthYear, avatar } = req.body

  const updates = []
  const params = []

  if (displayName !== undefined) { updates.push('display_name = ?'); params.push(displayName) }
  if (bio !== undefined) { updates.push('bio = ?'); params.push(bio) }
  if (birthYear !== undefined) { updates.push('birth_year = ?'); params.push(birthYear) }
  if (avatar !== undefined) { updates.push('avatar = ?'); params.push(avatar) }

  if (updates.length > 0) {
    params.push(req.userId)
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params)
  }

  res.json({ ok: true })
})

router.put('/neuroprofile', authenticate, (req, res) => {
  const { neurotype, subtype, diagnosisYear, preferences, accessibility, communicationStyle } = req.body

  const existing = db.prepare('SELECT id FROM neuro_profiles WHERE user_id = ?').get(req.userId)

  if (existing) {
    db.prepare(`
      UPDATE neuro_profiles
      SET neurotype = COALESCE(?, neurotype),
          subtype = COALESCE(?, subtype),
          diagnosis_year = COALESCE(?, diagnosis_year),
          preferences = COALESCE(?, preferences),
          accessibility = COALESCE(?, accessibility),
          communication_style = COALESCE(?, communication_style)
      WHERE user_id = ?
    `).run(neurotype, subtype, diagnosisYear, JSON.stringify(preferences), JSON.stringify(accessibility), JSON.stringify(communicationStyle), req.userId)
  } else {
    db.prepare(`
      INSERT INTO neuro_profiles (id, user_id, neurotype, subtype, diagnosis_year, preferences, accessibility, communication_style)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uuidv4(), req.userId, neurotype, subtype, diagnosisYear, JSON.stringify(preferences), JSON.stringify(accessibility), JSON.stringify(communicationStyle))
  }

  res.json({ ok: true })
})

router.put('/location', authenticate, (req, res) => {
  const { lat, lng, address, city, province, community, neighborhood, postalCode, showExact, radiusKm } = req.body

  const existing = db.prepare('SELECT id FROM locations WHERE user_id = ?').get(req.userId)

  if (existing) {
    db.prepare(`
      UPDATE locations
      SET lat = COALESCE(?, lat), lng = COALESCE(?, lng),
          address = COALESCE(?, address), city = COALESCE(?, city),
          province = COALESCE(?, province), community = COALESCE(?, community),
          neighborhood = COALESCE(?, neighborhood), postal_code = COALESCE(?, postal_code),
          show_exact = COALESCE(?, show_exact), radius_km = COALESCE(?, radius_km),
          updated_at = datetime('now')
      WHERE user_id = ?
    `).run(lat, lng, address, city, province, community, neighborhood, postalCode, showExact, radiusKm, req.userId)
  } else {
    db.prepare(`
      INSERT INTO locations (id, user_id, lat, lng, address, city, province, community, neighborhood, postal_code, show_exact, radius_km)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(uuidv4(), req.userId, lat, lng, address, city, province, community, neighborhood, postalCode, showExact ?? false, radiusKm ?? 50)
  }

  res.json({ ok: true })
})

router.put('/interests', authenticate, (req, res) => {
  const { interests } = req.body
  if (!Array.isArray(interests)) return res.status(400).json({ error: 'interests debe ser un array' })

  const del = db.prepare('DELETE FROM user_interests WHERE user_id = ?')
  const ins = db.prepare('INSERT OR IGNORE INTO user_interests (user_id, interest_id) VALUES (?, ?)')

  db.transaction(() => {
    del.run(req.userId)
    for (const id of interests) ins.run(req.userId, id)
  })()

  res.json({ ok: true })
})

module.exports = router
