import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Submit a guest message to the AI processing pipeline.
 * @param {Object} payload - The webhook payload
 * @returns {Promise<Object>} Processed response from the API
 */
export async function processGuestMessage(payload) {
  const response = await api.post('/api/v1/webhook/message', payload)
  return response.data
}

/**
 * Fetch sample test payloads for quick demo testing.
 * @returns {Promise<Object>}
 */
export async function getTestPayloads() {
  const response = await api.get('/api/v1/webhook/test-payloads')
  return response.data
}

/**
 * Check API health.
 * @returns {Promise<Object>}
 */
export async function checkHealth() {
  const response = await api.get('/health')
  return response.data
}

export default api
