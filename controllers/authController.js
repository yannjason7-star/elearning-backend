const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const supabase = require('../db')

// Inscription
const register = async (req, res) => {
  try {
    const { nom, email, mot_de_passe } = req.body

    // Vérifier si l'email existe déjà
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (existingUser) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' })
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(mot_de_passe, 10)

    // Créer l'utilisateur dans la base de données
    const { data: newUser, error } = await supabase
      .from('users')
      .insert([{ nom, email, mot_de_passe: hashedPassword }])
      .select()
      .single()

    if (error) throw error

    // Créer le token JWT
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({ token, user: { id: newUser.id, nom: newUser.nom, email: newUser.email, role: newUser.role } })

  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// Connexion
const login = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body

    // Chercher l'utilisateur par email
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (error || !user) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect' })
    }

    // Vérifier le mot de passe
    const isMatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe)

    if (!isMatch) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect' })
    }

    // Créer le token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({ token, user: { id: user.id, nom: user.nom, email: user.email, role: user.role } })

  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

const getUsers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, nom, email, role, created_at')
      .eq('role', 'apprenant')
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

const updateProfile = async (req, res) => {
  try {
    const { nom, email, mot_de_passe, nouveau_mot_de_passe } = req.body
    const user_id = req.user.id

    const updates = { nom, email }

    // Changer le mot de passe si fourni
    if (mot_de_passe && nouveau_mot_de_passe) {
      const { data: user } = await supabase
        .from('users')
        .select('mot_de_passe')
        .eq('id', user_id)
        .single()

      const isMatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe)
      if (!isMatch) {
        return res.status(400).json({ message: 'Mot de passe actuel incorrect' })
      }
      updates.mot_de_passe = await bcrypt.hash(nouveau_mot_de_passe, 10)
    }

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', user_id)
      .select('id, nom, email, role')
      .single()

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params

    // Supprimer la progression
    await supabase.from('progress').delete().eq('user_id', id)

    // Supprimer les inscriptions
    await supabase.from('enrollments').delete().eq('user_id', id)

    // Supprimer l'utilisateur
    const { error } = await supabase.from('users').delete().eq('id', id)

    if (error) throw error
    res.json({ message: 'Apprenant supprimé avec succès' })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

const getAllProgress = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('progress')
      .select('*, modules(*)')
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

module.exports = { register, login, getUsers, updateProfile, deleteUser, getAllProgress }