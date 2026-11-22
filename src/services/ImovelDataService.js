import http from './api'

class ImovelDataService {
    getAll(params) {
        return http.get('/imoveis', { params })
    }

    get(id) {
        return http.get(`/imoveis/${id}`)
    }

    create(data) {
        return http.post('/imoveis', data)
    }

    update(id, data) {
        return http.put(`/imoveis/${id}`, data)
    }

    delete(id) {
        return http.delete(`/imoveis/${id}`)
    }
}

export default new ImovelDataService()