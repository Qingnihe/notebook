import { http } from './httpClient'

// 注意：axios 的 baseURL 已配置为 '/api'，这里不要再重复 '/api'
const base = '/notes'

export const notesService = {
  list() {
    return http.get(base)
  },
  get(id) {
    return http.get(`${base}/${id}`)
  },
  create(payload) {
    return http.post(base, payload)
  },
  update(id, payload) {
    return http.put(`${base}/${id}`, payload)
  },
  remove(id) {
    return http.delete(`${base}/${id}`)
  }
}

export default notesService


