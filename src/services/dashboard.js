export async function obtenerDashboard() {
  const respuesta = await fetch('/api/dashboard')

  if (!respuesta.ok) {
    throw new Error(`La API respondió con el estado ${respuesta.status}`)
  }

  return respuesta.json()
}