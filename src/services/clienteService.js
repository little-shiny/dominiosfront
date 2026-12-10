import api from './api'

const clienteService = {

    async obtenerTodos() {
        const response = await api.get('/api/clientes/list')
        return response.data
    },

    async obtenerPorId(id) {
        const response = await api.get(`/api/clientes/${id}`)
        return response.data
    },

    async crear(cliente){
        const response = await api.post('/clientes', cliente)
        return response.data
    },

    async actualizar(id, cliente){
        const response = await api.put('/clientes/${id}', cliente)
        return response.data
    },
}

export default clienteService