const express = require('express')
const router = express.Router()
const { register, login, getUsers, updateProfile, deleteUser, getAllProgress } = require('../controllers/authController')
const authMiddleware = require('../middleware/auth')

router.post('/register', register)
router.post('/login', login)
router.get('/users', authMiddleware, getUsers)
router.put('/profile', authMiddleware, updateProfile)
router.delete('/users/:id', authMiddleware, deleteUser)

module.exports = router