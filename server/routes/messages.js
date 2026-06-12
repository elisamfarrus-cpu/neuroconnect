const express = require('express')
const { v4: uuidv4 } = require('uuid')
const db = require('../models/db')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

router.get('/conversations', authenticate, (req, res) => {
  const conversations = db.prepare(`
    SELECT DISTINCT
      CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END AS other_user_id,
      u.display_name, u.username, u.avatar, u.photo,
      (SELECT content FROM messages WHERE (sender_id = ? AND receiver_id = other_user_id) OR (sender_id = other_user_id AND receiver_id = ?) ORDER BY created_at DESC LIMIT 1) AS last_message,
      (SELECT created_at FROM messages WHERE (sender_id = ? AND receiver_id = other_user_id) OR (sender_id = other_user_id AND receiver_id = ?) ORDER BY created_at DESC LIMIT 1) AS last_time
    FROM messages m
    JOIN users u ON u.id = CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END
    WHERE m.sender_id = ? OR m.receiver_id = ?
    ORDER BY last_time DESC
  `).all(req.userId, req.userId, req.userId, req.userId, req.userId, req.userId, req.userId)

  res.json(conversations)
})

router.get('/:userId', authenticate, (req, res) => {
  const messages = db.prepare(`
    SELECT * FROM messages
    WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
    ORDER BY created_at ASC
  `).all(req.userId, req.params.userId, req.params.userId, req.userId)

  db.prepare(`
    UPDATE messages SET read_at = datetime('now')
    WHERE sender_id = ? AND receiver_id = ? AND read_at IS NULL
  `).run(req.params.userId, req.userId)

  res.json(messages)
})

router.post('/', authenticate, (req, res) => {
  const { receiverId, content, drawing, messageType } = req.body

  if (!receiverId) return res.status(400).json({ error: 'receiverId requerido' })
  if (!content && !drawing) return res.status(400).json({ error: 'Contenido o dibujo requerido' })

  const conn = db.prepare(`
    SELECT id FROM connections
    WHERE ((user_id = ? AND connected_user_id = ?) OR (user_id = ? AND connected_user_id = ?))
    AND status = 'accepted'
  `).get(req.userId, receiverId, receiverId, req.userId)

  if (!conn) return res.status(403).json({ error: 'No tienes conexión con este usuario' })

  const id = uuidv4()
  db.prepare(`
    INSERT INTO messages (id, sender_id, receiver_id, content, drawing, message_type)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, req.userId, receiverId, content || null, drawing || null, messageType || 'text')

  res.status(201).json({ id })
})

router.post('/drawing', authenticate, (req, res) => {
  const { receiverId, drawing } = req.body
  if (!receiverId || !drawing) return res.status(400).json({ error: 'receiverId y drawing requeridos' })

  const id = uuidv4()
  db.prepare(`
    INSERT INTO messages (id, sender_id, receiver_id, drawing, message_type)
    VALUES (?, ?, ?, ?, 'drawing')
  `).run(id, req.userId, receiverId, drawing)

  res.status(201).json({ id })
})

module.exports = router
