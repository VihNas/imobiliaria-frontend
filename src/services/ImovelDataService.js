import http from './api'

class ImovelDataService {
    getAll(params) {
        return http.get('/imovel', { params })
    }

    get(id) {
        return http.get(`/imovel/${id}`)
    }

    create(data) {
        return http.post('/imovel', data)
    }

    update(id, data) {
        return http.put(`/imovel/${id}`, data)
    }

    delete(id) {
        return http.delete(`/imovel/${id}`)
    }
}

export default new ImovelDataService()