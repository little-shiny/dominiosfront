import api from './api'

const dashboardService = {
  async obtenerDashboard() {
    const response = await api.get('/api/dashboard')
    return response.data
  }
}

export default dashboardService
