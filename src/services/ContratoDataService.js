import http from './api'

class ContratoDataService {
    getAll(params) {
        return http.get('/contrato', { params })
    }

    get(id) {
        return http.get(`/contrato/${id}`)
    }

    create(data) {
        return http.post('/contratos', data)
    }

    update(id, data) {
        return http.put(`/contrato/${id}`, data)
    }

    delete(id) {
        return http.delete(`/contrato/${id}`)
    }

    encerrar(id) {
        return http.put(`/contrato/${id}/encerrar`)
    }
}

export default new ContratoDataService()