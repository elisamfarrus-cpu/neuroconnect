const express = require('express')
const cors = require('cors')
const path = require('path')
require('./models/seed')

const app = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.static(path.join(__dirname, '..', 'public')))

app.use('/api/auth', require('./routes/auth'))
app.use('/api/profile', require('./routes/profile'))
app.use('/api/explore', require('./routes/explore'))
app.use('/api/messages', require('./routes/messages'))
app.use('/api/connections', require('./routes/connections'))

app.use((req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'))
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`NeuroConnect corriendo en http://localhost:${PORT}`)
})
