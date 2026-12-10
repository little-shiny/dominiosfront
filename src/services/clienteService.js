import api from './api'

const clienteService = {

    async obtenerTodos() {
        const response = await api.get('/api/clientes/list')
        return response.data
    },

    async obtenerPorId(id) {
        const response = await api.get(`/api/clientes/${id}`)
        return response.data
    }
}

export default clienteService