const express = require('express')
const cloudinary = require('cloudinary').v2
const authMiddleware = require('../middleware/auth')
const adminMiddleware = require('../middleware/admin')

const router = express.Router()

router.use(authMiddleware, adminMiddleware)

router.post('/signature', (req, res) => {
  const { resourceType } = req.body || {}
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ message: 'Service de téléversement non configuré' })
  }

  const isImage = resourceType === 'image'
  const folder = isImage ? 'elearning-covers' : 'elearning-videos'
  const timestamp = Math.floor(Date.now() / 1000)
  const paramsToSign = { folder, timestamp }

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET
  )

  res.json({
    signature,
    timestamp,
    folder,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    resourceType: isImage ? 'image' : 'video'
  })
})

module.exports = router
