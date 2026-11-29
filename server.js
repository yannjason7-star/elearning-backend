const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')

dotenv.config()

require('./db')

const authRoutes = require('./routes/auth')
const coursesRoutes = require('./routes/courses')

const app = express()

app.use(cors({
origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/courses', coursesRoutes)

const authMiddleware = require('./middleware/auth')
const adminMiddleware = require('./middleware/admin')
const { getAllProgress } = require('./controllers/authController')
app.get('/api/admin/progression', authMiddleware, adminMiddleware, getAllProgress)

const uploadRoutes = require('./routes/uploads')
app.use('/api/uploads', uploadRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'Serveur ELearnPro fonctionne !' })
})

module.exports = app

if (require.main === module) {
  const PORT = process.env.PORT || 5000
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`)
  })
}