const express = require('express')
const router = express.Router()
const { register, login, getUsers, updateProfile, deleteUser, getAllProgress } = require('../controllers/authController')
const authMiddleware = require('../middleware/auth')
const adminMiddleware = require('../middleware/admin')

router.post('/register', register)
router.post('/login', login)
router.get('/users', authMiddleware, adminMiddleware, getUsers)
router.put('/profile', authMiddleware, updateProfile)
router.delete('/users/:id', authMiddleware, adminMiddleware, deleteUser)

module.exports = router