import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:8000',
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

export async function getKpis() {
  const { data } = await client.get('/superviseur/kpis')
  return data
}

export async function getTauxDesaccord() {
  const { data } = await client.get('/superviseur/taux-desaccord')
  return data
}

export async function getActivite() {
  const { data } = await client.get('/superviseur/activite')
  return data
}

export async function getAlertes() {
  const { data } = await client.get('/superviseur/alertes')
  return data
}

export default client
