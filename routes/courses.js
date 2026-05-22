const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/auth')
const upload = require('../middleware/upload')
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
router.get('/admin/stats', authMiddleware, getCourseStats)
router.get('/:id', getCourseById)

// Routes protégées
router.post('/', authMiddleware, createCourse)
router.post('/upload', authMiddleware, upload.single('video'), uploadVideo)
router.post('/enroll/:id', authMiddleware, enrollCourse)
router.post('/progress', authMiddleware, updateProgress)
router.post('/cover/:id', authMiddleware, upload.single('image'), uploadCoverImage)
router.put('/:id', authMiddleware, updateCourse)
router.put('/modules/:id', authMiddleware, updateModule)
router.delete('/enroll/:id', authMiddleware, unenrollCourse)
router.delete('/modules/:id', authMiddleware, deleteModule)
router.delete('/:id', authMiddleware, deleteCourse)

module.exports = router