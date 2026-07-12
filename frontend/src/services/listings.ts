import api from './api'

export const listingsService = {
  search: (params: Record<string, any>) =>
    api.get('/listings', { params }).then(r => r.data),

  getBySlug: (slug: string) =>
    api.get(`/listings/${slug}`).then(r => r.data),

  getById: (id: string) =>
  api.get(`/listings/id/${id}`).then(r => r.data),

  getMyListings: () =>
    api.get('/listings/my').then(r => r.data),

  create: (data: any) =>
    api.post('/listings', data).then(r => r.data),

  update: (id: string, data: any) =>
    api.patch(`/listings/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/listings/${id}`).then(r => r.data),

  uploadPhotos: (files: File[]) => {
    const form = new FormData()
    files.forEach(f => form.append('files', f))
    const token = localStorage.getItem('auth_token')
    return fetch('/api/media/upload', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: form
    }).then(r => r.json())
  }
}