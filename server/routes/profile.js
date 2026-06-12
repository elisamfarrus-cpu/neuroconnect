const express = require('express')
const { v4: uuidv4 } = require('uuid')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const db = require('../models/db')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

const uploadDir = path.join(__dirname, '..', '..', 'public', 'uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${req.userId}-${Date.now()}${ext}`)
  }
})
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /\.(jpg|jpeg|png|gif|webp)$/i
    cb(null, allowed.test(path.extname(file.originalname)))
  }
})

router.put('/', authenticate, (req, res) => {
  const { displayName, bio, birthYear, avatar, gender, sexualOrientation } = req.body

  const updates = []
  const params = []

  if (displayName !== undefined) { updates.push('display_name = ?'); params.push(displayName) }
  if (bio !== undefined) { updates.push('bio = ?'); params.push(bio) }
  if (birthYear !== undefined) { updates.push('birth_year = ?'); params.push(birthYear) }
  if (avatar !== undefined) { updates.push('avatar = ?'); params.push(avatar) }
  if (gender !== undefined) { updates.push('gender = ?'); params.push(gender) }
  if (sexualOrientation !== undefined) { updates.push('sexual_orientation = ?'); params.push(sexualOrientation) }

  if (updates.length > 0) {
    params.push(req.userId)
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params)
  }

  res.json({ ok: true })
})

router.post('/photo', authenticate, upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No se subió ninguna imagen' })
  const url = `/uploads/${req.file.filename}`
  db.prepare('UPDATE users SET photo = ? WHERE id = ?').run(url, req.userId)
  res.json({ url })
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
  let { lat, lng, address, city, province, community, neighborhood, postalCode, showExact, radiusKm } = req.body

  // Sanitize: convert undefined/null to null, booleans to 0/1
  lat = lat ?? null; lng = lng ?? null
  address = address ?? null; city = city ?? null
  province = province ?? null; community = community ?? null
  neighborhood = neighborhood ?? null; postalCode = postalCode ?? null
  showExact = showExact == null ? null : (showExact ? 1 : 0)
  radiusKm = radiusKm ?? null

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
    `).run(uuidv4(), req.userId, lat ?? 0, lng ?? 0, address, city, province, community, neighborhood, postalCode, showExact ?? 0, radiusKm ?? 50)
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

router.put('/curiosities', authenticate, (req, res) => {
  const { curiosities } = req.body
  if (!Array.isArray(curiosities)) return res.status(400).json({ error: 'curiosities debe ser un array' })

  const del = db.prepare('DELETE FROM user_curiosities WHERE user_id = ?')
  const ins = db.prepare('INSERT OR IGNORE INTO user_curiosities (user_id, curiosity_id) VALUES (?, ?)')

  db.transaction(() => {
    del.run(req.userId)
    for (const id of curiosities) ins.run(req.userId, id)
  })()

  res.json({ ok: true })
})

module.exports = router
