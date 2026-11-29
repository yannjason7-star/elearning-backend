const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/auth')
const adminMiddleware = require('../middleware/admin')
const {
  createCourse,
  getCourses,
  getCourseById,
  uploadVideo,
  deleteCourse,
  deleteModule,
  enrollCourse,
  getEnrollments,
  updateProgress,
  getProgress,
  getCourseStats,
  updateCourse,
  updateModule,
  unenrollCourse,
  uploadCoverImage
} = require('../controllers/coursesController')

// Routes publiques
router.get('/', getCourses)
router.get('/my/enrollments', authMiddleware, getEnrollments)
router.get('/my/progress', authMiddleware, getProgress)
router.get('/admin/stats', authMiddleware, adminMiddleware, getCourseStats)
router.get('/:id', getCourseById)

// Routes protégées
router.post('/', authMiddleware, adminMiddleware, createCourse)
router.post('/upload', authMiddleware, adminMiddleware, uploadVideo)
router.post('/enroll/:id', authMiddleware, enrollCourse)
router.post('/progress', authMiddleware, updateProgress)
router.post('/cover/:id', authMiddleware, adminMiddleware, uploadCoverImage)
router.put('/:id', authMiddleware, adminMiddleware, updateCourse)
router.put('/modules/:id', authMiddleware, adminMiddleware, updateModule)
router.delete('/enroll/:id', authMiddleware, unenrollCourse)
router.delete('/modules/:id', authMiddleware, adminMiddleware, deleteModule)
router.delete('/:id', authMiddleware, adminMiddleware, deleteCourse)

module.exports = router