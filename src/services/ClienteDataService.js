import http from './api'

class ClienteDataService {
    //lista os clientes
    getAll(params) {
        return http.get('/clientes', { params })
    }

    //busca um cliente pelo id
    get(id) {
        return http.get(`/clientes/${id}`)
    }

    //cadastra um cliente novo
    create(data) {
        return http.post('/clientes', data)
    }

    //atualiza um cliente
    update(id, data) {
        return http.put(`/clientes/${id}`, data)
    }

    //exclui um cliente
    delete(id) {
        return http.delete(`/clientes/${id}`)
    }
}

//exporta uma instância pronta pra usar nas telas
export default new ClienteDataService()