import http from './api'

class ClienteDataService {
    //lista os clientes
    getAll(params) {
        return http.get('/cliente', { params })
    }

    //busca um cliente pelo id
    get(id) {
        return http.get(`/cliente/${id}`)
    }

    //cadastra um cliente novo
    create(data) {
        return http.post('/cliente', data)
    }

    //atualiza um cliente
    update(id, data) {
        return http.put(`/cliente/${id}`, data)
    }

    //exclui um cliente
    delete(id) {
        return http.delete(`/cliente/${id}`)
    }
}

//exporta uma instância pronta pra usar nas telas
export default new ClienteDataService()