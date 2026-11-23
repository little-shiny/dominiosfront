import api from './api'

const dominioService = {

  //Obtener todos los dominios
  async obtenerTodos(){
    const response = await api.get('/api/dominios')
    return response.data
  },

  async obtenerPorId(id){
    const response = await api.get('/api/dominios/${id}')
    return response.data
  },

  async renovar(id){
    const response = await api.get('/api/dominios/${id}/renovar')
    return response.data
  },
}

export default dominioService
