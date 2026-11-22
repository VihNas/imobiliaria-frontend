import http from './api'

class PagamentoDataService {
    getAll(params) {
        return http.get('/pagamentos', { params })
    }

    get(id) {
        return http.get(`/pagamentos/${id}`)
    }

    create(data) {
        return http.post('/pagamentos', data)
    }

    update(id, data) {
        return http.put(`/pagamentos/${id}`, data)
    }

    delete(id) {
        return http.delete(`/pagamentos/${id}`)
    }
}

export default new PagamentoDataService()