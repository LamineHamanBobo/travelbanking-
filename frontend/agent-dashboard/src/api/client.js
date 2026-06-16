import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export async function loginAgent(email, password) {
  const { data } = await client.post('/auth/login-agent', { email, password })
  return data
}

export async function getVoyages() {
  const { data } = await client.get('/agent/voyages')
  return data
}

export async function apurer(dossierId, txns_finales) {
  const { data } = await client.post(`/agent/dossiers/${dossierId}/apurer`, {
    txns_finales,
  })
  return data
}

export async function anomalie(dossierId, contenu) {
  const { data } = await client.post(`/agent/dossiers/${dossierId}/anomalie`, {
    contenu,
  })
  return data
}

export default client
