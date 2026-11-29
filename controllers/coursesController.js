const supabase = require('../db')
const cloudinary = require('cloudinary').v2

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})
// Créer un cours
const createCourse = async (req, res) => {
  try {
    const { titre, description, categorie } = req.body
    const formateur_id = req.user.id

    const { data, error } = await supabase
      .from('courses')
      .insert([{ titre, description, categorie, formateur_id }])
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Récupérer tous les cours
const getCourses = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select('*, modules(*)')
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Récupérer un cours par son ID
const getCourseById = async (req, res) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from('courses')
      .select('*, modules(*)')
      .eq('id', id)
      .single()

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Uploader une vidéo et créer un module
const uploadVideo = async (req, res) => {
  try {
    const { titre, cours_id, ordre, video_url } = req.body
    if (!titre || !cours_id || !video_url || !video_url.startsWith('https://res.cloudinary.com/')) {
      return res.status(400).json({ message: 'Données de vidéo invalides' })
    }

    const { data, error } = await supabase
      .from('modules')
      .insert([{ titre, cours_id, video_url, ordre: Number.parseInt(ordre, 10) }])
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

// Supprimer un cours
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id)
    if (error) throw error
    res.json({ message: 'Cours supprimé' })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Supprimer une leçon
const deleteModule = async (req, res) => {
  try {
    const { id } = req.params
    const { data: module, error: fetchError } = await supabase
      .from('modules')
      .select('video_url')
      .eq('id', id)
      .single()

    if (fetchError) throw fetchError

    if (module.video_url && module.video_url.startsWith('https://res.cloudinary.com/')) {
      try {
        const uploadPath = module.video_url.split('/upload/')[1]
        const publicId = uploadPath
          .replace(/^v\\d+\\//, '')
          .replace(/\\.[^/.]+$/, '')
        await cloudinary.uploader.destroy(publicId, { resource_type: 'video' })
      } catch (cloudinaryError) {
        console.error('Cloudinary cleanup failed:', cloudinaryError.message)
      }
    }

    const { error } = await supabase.from('modules').delete().eq('id', id)
    if (error) throw error
    res.json({ message: 'Leçon supprimée avec succès' })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

// S'inscrire à un cours
const enrollCourse = async (req, res) => {
  try {
    const { id } = req.params
    const user_id = req.user.id

    // Vérifier si déjà inscrit
    const { data: existing } = await supabase
      .from('enrollments')
      .select('*')
      .eq('user_id', user_id)
      .eq('cours_id', id)
      .single()

    if (existing) {
      return res.status(400).json({ message: 'Vous êtes déjà inscrit à ce cours' })
    }

    const { data, error } = await supabase
      .from('enrollments')
      .insert([{ user_id, cours_id: id }])
      .select()
      .single()

    if (error) throw error
    res.status(201).json({ message: 'Inscription réussie', data })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Récupérer les cours d'un apprenant
const getEnrollments = async (req, res) => {
  try {
    const user_id = req.user.id

    const { data, error } = await supabase
      .from('enrollments')
      .select('*, courses(*)')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Mettre à jour la progression d'une leçon
const updateProgress = async (req, res) => {
  try {
    const { module_id, watched_seconds, completed } = req.body
    const user_id = req.user.id
    const today = new Date().toISOString().split('T')[0]

    // Chercher une entrée pour aujourd'hui
    const { data: todayEntry } = await supabase
      .from('progress')
      .select('*')
      .eq('user_id', user_id)
      .eq('module_id', module_id)
      .eq('session_date', today)
      .single()

    // Chercher si la leçon a déjà été complétée un jour précédent
    const { data: completedEntry } = await supabase
      .from('progress')
      .select('*')
      .eq('user_id', user_id)
      .eq('module_id', module_id)
      .eq('completed', true)
      .single()

    const isAlreadyCompleted = !!completedEntry
    const newCompleted = isAlreadyCompleted ? true : completed

    if (todayEntry) {
      // Mettre à jour l'entrée d'aujourd'hui
      // daily_seconds = max entre ce qu'on avait et le nouveau watched_seconds
      const newDailySeconds = Math.max(todayEntry.daily_seconds || 0, watched_seconds)

      const { data, error } = await supabase
        .from('progress')
        .update({
          daily_seconds: newDailySeconds,
          watched_seconds: watched_seconds,
          completed: newCompleted
        })
        .eq('id', todayEntry.id)
        .select()
        .single()

      if (error) throw error
      return res.json(data)
    }

    // Créer une nouvelle entrée pour aujourd'hui
    const { data, error } = await supabase
      .from('progress')
      .insert([{
        user_id,
        module_id,
        watched_seconds,
        daily_seconds: watched_seconds,
        completed: newCompleted,
        session_date: today
      }])
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Récupérer la progression d'un apprenant
const getProgress = async (req, res) => {
  try {
    const user_id = req.user.id

    const { data, error } = await supabase
      .from('progress')
      .select('*, modules(*)')
      .eq('user_id', user_id)

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Récupérer le nombre d'apprenants par cours
const getCourseStats = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('enrollments')
      .select('cours_id')

    if (error) throw error

    const stats = data.reduce((acc, enrollment) => {
      acc[enrollment.cours_id] = (acc[enrollment.cours_id] || 0) + 1
      return acc
    }, {})

    res.json(stats)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

const updateCourse = async (req, res) => {
  try {
    const { id } = req.params
    const { titre, description, categorie } = req.body

    const { data, error } = await supabase
      .from('courses')
      .update({ titre, description, categorie })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

const updateModule = async (req, res) => {
  try {
    const { id } = req.params
    const { titre } = req.body

    const { data, error } = await supabase
      .from('modules')
      .update({ titre })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

const unenrollCourse = async (req, res) => {
  try {
    const { id } = req.params
    const user_id = req.user.id

    const { error } = await supabase
      .from('enrollments')
      .delete()
      .eq('user_id', user_id)
      .eq('cours_id', id)

    if (error) throw error
    res.json({ message: 'Désinscription réussie' })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

const uploadCoverImage = async (req, res) => {
  try {
    const { id } = req.params
    const { image_url } = req.body
    if (!image_url || !image_url.startsWith('https://res.cloudinary.com/')) {
      return res.status(400).json({ message: 'URL d’image invalide' })
    }

    const { data, error } = await supabase
      .from('courses')
      .update({ image_url })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' })
  }
}
module.exports = { createCourse, getCourses, getCourseById, uploadVideo, deleteCourse, deleteModule, enrollCourse, getEnrollments, updateProgress, getProgress, getCourseStats, updateCourse, updateModule, unenrollCourse, uploadCoverImage }