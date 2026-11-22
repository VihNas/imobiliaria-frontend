import axios from 'axios'

const apiClient = axios.create({
    baseURL: 'http://localhost:8081/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    // espera no máximo 10 segundos pela resposta
    timeout: 10000,
})

// exportando pra usar nos serviços
export default apiClient