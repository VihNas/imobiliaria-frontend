import http from './api'

class PagamentoDataService {
    getAll(params) {
        return http.get('/pagamento', { params })
    }

    get(id) {
        return http.get(`/pagamento/${id}`)
    }

    create(data) {
        return http.post('/pagamento', data)
    }

    update(id, data) {
        return http.put(`/pagamento/${id}`, data)
    }

    delete(id) {
        return http.delete(`/pagamento/${id}`)
    }

    registrar(id) {
        return http.put(`/pagamento/${id}/registrar`)
    }
}

export default new PagamentoDataService()