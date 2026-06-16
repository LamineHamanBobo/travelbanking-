import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginAgent } from '../api/client.js'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('superviseur@ecobank.cm')
  const [password, setPassword] = useState('password123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await loginAgent(email, password)
      const token = data?.access_token || data?.token || data?.accessToken
      if (!token) throw new Error('Token introuvable dans la réponse')
      localStorage.setItem('token', token)
      if (data?.nom || data?.name || data?.agent?.nom) {
        localStorage.setItem('supervisorName', data?.nom || data?.name || data?.agent?.nom)
      }
      navigate('/')
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          'Échec de la connexion. Vérifiez vos identifiants.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ecobg px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-lg bg-navy flex items-center justify-center text-white font-bold">
              TB
            </div>
            <span className="text-xl font-bold text-navy">TravelBanking</span>
          </div>
          <p className="text-sm text-gray-500">Dashboard superviseur — Lecture seule</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-turquoise"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-turquoise"
              required
            />
          </div>
          {error && (
            <div className="text-sm text-ecored bg-ecoredbg rounded-lg px-3 py-2">{error}</div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-navy text-white font-semibold py-2.5 rounded-lg hover:bg-[#00245299] transition disabled:opacity-60"
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  )
}
