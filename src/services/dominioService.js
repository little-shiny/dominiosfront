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

  async renovar(id, datos) {
    const response = await api.post(`/api/dominios/${id}/renovar`, datos)
    return response.data
  },

  async registrarFacturacion(id, datos) {
    const response = await api.post(`/api/dominios/${id}/facturar`, datos)
    return response.data
  },

  async obtenerFacturaciones(id) {
    const response = await api.get(`/api/dominios/${id}/facturaciones`)
    return response.data
  },

  async crear(dominio) {
    const response = await api.post('/api/dominios', dominio)
    return response.data
  },

  async actualizar(id, dominio) {
    const response = await api.put(`/api/dominios/${id}`, dominio)
    return response.data
  },

  async actualizarEstado(id, datos) {
    await api.patch(`/api/dominios/${id}/estado`, datos)
  },
}

export default dominioService
