import axios from 'axios'

const apiClient = axios.create({
    baseURL: process.env.VUE_APP_API_URL || 'http://localhost:8080/v1',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    // espera no máximo 10 segundos pela resposta
    timeout: 10000,
})

// exportando pra usar nos serviços
export default apiClient