const express = require('express')
const { v4: uuidv4 } = require('uuid')
const db = require('../models/db')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

router.get('/', authenticate, (req, res) => {
  const connections = db.prepare(`
    SELECT c.id, c.status, c.created_at,
           u.id AS user_id, u.username, u.display_name, u.avatar, u.photo,
           np.neurotype, l.city, l.province
    FROM connections c
    JOIN users u ON u.id = CASE WHEN c.user_id = ? THEN c.connected_user_id ELSE c.user_id END
    LEFT JOIN neuro_profiles np ON np.user_id = u.id
    LEFT JOIN locations l ON l.user_id = u.id
    WHERE (c.user_id = ? OR c.connected_user_id = ?) AND c.status = 'accepted'
    ORDER BY c.updated_at DESC
  `).all(req.userId, req.userId, req.userId)

  const pending = db.prepare(`
    SELECT c.id, c.created_at,
           u.id AS user_id, u.username, u.display_name, u.avatar, u.photo,
           np.neurotype, l.city
    FROM connections c
    JOIN users u ON u.id = c.user_id
    LEFT JOIN neuro_profiles np ON np.user_id = u.id
    LEFT JOIN locations l ON l.user_id = u.id
    WHERE c.connected_user_id = ? AND c.status = 'pending'
    ORDER BY c.created_at DESC
  `).all(req.userId)

  res.json({ connections, pending })
})

router.post('/request/:userId', authenticate, (req, res) => {
  if (req.userId === req.params.userId) {
    return res.status(400).json({ error: 'No puedes conectarte contigo mismo' })
  }

  const existing = db.prepare(`
    SELECT id FROM connections
    WHERE (user_id = ? AND connected_user_id = ?) OR (user_id = ? AND connected_user_id = ?)
  `).get(req.userId, req.params.userId, req.params.userId, req.userId)

  if (existing) return res.status(409).json({ error: 'Ya existe una conexión o solicitud' })

  db.prepare(`
    INSERT INTO connections (id, user_id, connected_user_id, status)
    VALUES (?, ?, ?, 'pending')
  `).run(uuidv4(), req.userId, req.params.userId)

  res.status(201).json({ ok: true })
})

router.put('/respond/:connectionId', authenticate, (req, res) => {
  const { action } = req.body
  if (!['accepted', 'rejected'].includes(action)) {
    return res.status(400).json({ error: 'Acción debe ser accepted o rejected' })
  }

  const conn = db.prepare('SELECT * FROM connections WHERE id = ? AND connected_user_id = ?').get(req.params.connectionId, req.userId)
  if (!conn) return res.status(404).json({ error: 'Solicitud no encontrada' })

  db.prepare('UPDATE connections SET status = ?, updated_at = datetime(\'now\') WHERE id = ?').run(action, req.params.connectionId)
  res.json({ ok: true })
})

module.exports = router
