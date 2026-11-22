import http from './api'

class ContratoDataService {
    getAll(params) {
        return http.get('/contratos', { params })
    }

    get(id) {
        return http.get(`/contratos/${id}`)
    }

    create(data) {
        return http.post('/contratos', data)
    }

    update(id, data) {
        return http.put(`/contratos/${id}`, data)
    }

    delete(id) {
        return http.delete(`/contratos/${id}`)
    }
}

export default new ContratoDataService()