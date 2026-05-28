const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

let adminToken: string | null = null

export function setAdminToken(t: string) {
  adminToken = t
  if (typeof window !== 'undefined') localStorage.setItem('twinity_admin_token', t)
}

export function getAdminToken(): string | null {
  if (adminToken) return adminToken
  if (typeof window !== 'undefined') return localStorage.getItem('twinity_admin_token')
  return null
}

export function clearAdminToken() {
  adminToken = null
  if (typeof window !== 'undefined') localStorage.removeItem('twinity_admin_token')
}

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getAdminToken()
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
  })
  if (res.status === 401 && getAdminToken()) {
    clearAdminToken()
    if (typeof window !== 'undefined')
    throw new Error('Session expired')
  }
  if (res.status === 429) throw new Error('Too many attempts. Please wait a moment and try again.')
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

export const adminApi = {
  login:           (body: object) => req('/admin/login', { method: 'POST', body: JSON.stringify(body) }),
  forgotPassword:  (body: object) => req('/admin/forgot-password', { method: 'POST', body: JSON.stringify(body) }),
  resetPassword:   (token: string, body: object) => req(`/admin/reset-password/${token}`, { method: 'POST', body: JSON.stringify(body) }),
  dashboard:      () => req('/admin/dashboard'),
  users:          (params = '') => req(`/admin/users?${params}`),
  updateUser:     (id: string, body: object) => req(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),

  celebrities:    (params = '') => req(`/admin/celebrities?${params}`),
  createCeleb:    (body: object) => req('/celebrities', { method: 'POST', body: JSON.stringify(body) }),
  updateCeleb:    (id: string, body: object) => req(`/celebrities/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleCeleb:    (id: string) => req(`/celebrities/${id}/toggle`, { method: 'PATCH' }),
  cloneVoice:     (id: string, formData: FormData) => {
    const token = getAdminToken()
    return fetch(`${BASE}/celebrities/${id}/clone-voice`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(async res => {
      if (res.status === 401) { clearAdminToken(); throw new Error('Session expired') }
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Request failed')
      return data
    })
  },
  deleteCeleb:    (id: string) => req(`/celebrities/${id}`, { method: 'DELETE' }),

  jobs:           (params = '') => req(`/jobs/admin?${params}`),
  updateJobStatus:(id: string, body: object) => req(`/jobs/admin/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),
  approveJob:     (id: string) => req(`/jobs/admin/${id}/approve`, { method: 'POST' }),
  rejectJob:      (id: string, note: string) => req(`/jobs/admin/${id}/reject`, { method: 'POST', body: JSON.stringify({ note }) }),
  enableDownload: (id: string) => req(`/jobs/admin/${id}/enable-download`, { method: 'PATCH' }),

  leads:          (params = '') => req(`/leads/admin?${params}`),
  leadStats:      () => req('/leads/admin/stats'),
  getLead:        (id: string) => req(`/leads/admin/${id}`),
  updateLead:     (id: string, body: object) => req(`/leads/admin/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),

  me:             () => req('/admin/me'),

  getSettings:    () => req('/admin/settings'),
  saveSettings:   (body: object) => req('/admin/settings', { method: 'PUT', body: JSON.stringify(body) }),
  uploadWatermarkImage: (formData: FormData) => {
    const token = getAdminToken()
    return fetch(`${BASE}/admin/settings/watermark-image`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(async res => {
      if (res.status === 401) { clearAdminToken(); throw new Error('Session expired') }
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Request failed')
      return data
    })
  },
  deleteWatermarkImage: () => req('/admin/settings/watermark-image', { method: 'DELETE' }),

  getBlockedWords:   () => req('/admin/settings/blocked-words'),
  addBlockedWord:    (words: string[]) => req('/admin/settings/blocked-words', { method: 'POST', body: JSON.stringify({ words }) }),
  removeBlockedWord: (word: string) => req(`/admin/settings/blocked-words/${encodeURIComponent(word)}`, { method: 'DELETE' }),

  roles:          () => req('/admin/roles'),
  createRole:     (body: object) => req('/admin/roles', { method: 'POST', body: JSON.stringify(body) }),
  updateRole:     (id: string, body: object) => req(`/admin/roles/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteRole:     (id: string) => req(`/admin/roles/${id}`, { method: 'DELETE' }),

  team:           () => req('/admin/team'),
  createMember:   (body: object) => req('/admin/team', { method: 'POST', body: JSON.stringify(body) }),
  updateMember:   (id: string, body: object) => req(`/admin/team/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteMember:   (id: string) => req(`/admin/team/${id}`, { method: 'DELETE' }),

  templates:      (params = '') => req(`/templates/admin?${params}`),
  createTemplate: (body: object) => req('/templates', { method: 'POST', body: JSON.stringify(body) }),
  updateTemplate: (id: string, body: object) => req(`/templates/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleTemplate: (id: string) => req(`/templates/${id}/toggle`, { method: 'PATCH' }),
  deleteTemplate: (id: string) => req(`/templates/${id}`, { method: 'DELETE' }),

  productTypes:       () => req('/product-types/admin'),
  createProductType:  (body: object) => req('/product-types', { method: 'POST', body: JSON.stringify(body) }),
  updateProductType:  (id: string, body: object) => req(`/product-types/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleProductType:  (id: string) => req(`/product-types/${id}/toggle`, { method: 'PATCH' }),
  deleteProductType:  (id: string) => req(`/product-types/${id}`, { method: 'DELETE' }),
}
