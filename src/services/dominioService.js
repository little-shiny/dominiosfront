import api from './api'

const dominioService = {

  //Obtener todos los dominios
  async obtenerTodos() {
    const response = await api.get('/api/dominios')
    return response.data
  },

  async obtenerPorId(id) {
    const response = await api.get(`/api/dominios/${id}`)
    return response.data
  },

  async renovar(id) {
    const response = await api.post(`/api/dominios/${id}/renovar`)
    return response.data
  },

  async crear(dominio) {
    const response = await api.post('/api/dominios', dominio)
    return response.data
  },

  async actualizar(id, dominio) {
    const response = await api.put(`/api/dominios/${id}`, dominio)
    return response.data
  }
}

export default dominioService
