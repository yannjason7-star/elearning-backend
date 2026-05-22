const multer = require('multer')

// Stocker le fichier temporairement en mémoire
const storage = multer.memoryStorage()

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 } // 500 MB maximum
})

module.exports = upload