<template>
  <div>
    <h2 class="text-h6 text-center mb-4">
      <v-icon icon="mdi-file-document-outline" class="mr-2" />
      Contrato
    </h2>

    <!-- formulário -->
    <v-form ref="form" @submit.prevent="salvar">
      <!-- inquilino: lista de clientes (travado na edição) -->
      <v-select
          v-model="inquilinoId"
          :items="clientes"
          item-title="name"
          item-value="id"
          label="Inquilino"
          :rules="regraInquilino"
          :disabled="editando"
      />

      <!-- imóvel: no cadastro só aparecem os disponíveis (travado na edição) -->
      <v-select
          v-model="imovelId"
          :items="imoveisOpcoes"
          item-title="endereco"
          item-value="id"
          label="Imóvel"
          :rules="regraImovel"
          :disabled="editando"
      />

      <v-text-field
          v-model="contrato.dataInicio"
          label="Data de início"
          type="date"
          :rules="regraDataInicio"
      />

      <v-text-field
          v-model="contrato.dataFim"
          label="Data de fim"
          type="date"
          :rules="regraDataFim"
      />

      <v-text-field
          v-model="contrato.valor"
          label="Valor do aluguel"
          type="number"
          prefix="R$"
          :rules="regraValor"
      />

      <!-- botões: Back e Save -->
      <div class="d-flex justify-center flex-wrap mt-4">
        <v-btn color="orange" prepend-icon="mdi-arrow-left" to="/contratos" class="ma-1">
          Voltar
        </v-btn>
        <v-btn type="submit" color="green" class="ma-1">
          {{ editando ? 'Atualizar' : 'Cadastrar' }}
        </v-btn>
      </div>
    </v-form>

    <!-- aviso de sucesso ou erro -->
    <v-snackbar v-model="snackbar" :color="snackbarColor" :timeout="4000">
      {{ mensagem }}
      <template #actions>
        <v-btn variant="text" @click="snackbar = false">Fechar</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import ContratoDataService from '@/services/ContratoDataService'
import ClienteDataService from '@/services/ClienteDataService'
import ImovelDataService from '@/services/ImovelDataService'

export default {
  name: 'ContratoEditView',

  data() {
    return {
      // dados do formulário
      contrato: {
        id: null,
        dataInicio: '',
        dataFim: '',
        valor: '',
        status: 'ATIVO',
      },

      // ids escolhidos nos seletores
      inquilinoId: null,
      imovelId: null,

      // listas pros seletores
      clientes: [],
      imoveis: [],

      // regras de validação
      regraInquilino: [v => !!v || 'Escolha o inquilino'],
      regraImovel: [v => !!v || 'Escolha o imóvel'],
      regraDataInicio: [v => !!v || 'Campo obrigatório'],
      regraValor: [
        v => !!v || 'Campo obrigatório',
        v => Number(v) > 0 || 'O valor deve ser maior que zero',
      ],

      // aviso
      snackbar: false,
      mensagem: '',
      snackbarColor: 'success',
    }
  },

  computed: {
    // se a rota tem :id, está editando; se não tem, é cadastro novo
    editando() {
      return !!this.$route.params.id
    },

    // no cadastro só mostra imóveis disponíveis; na edição mostra todos
    imoveisOpcoes() {
      if (this.editando) return this.imoveis
      return this.imoveis.filter(imovel => imovel.status === 'DISPONIVEL')
    },

    // a data de fim tem que ser depois da data de início (a API também exige)
    regraDataFim() {
      return [
        v => !!v || 'Campo obrigatório',
        v => !this.contrato.dataInicio || v > this.contrato.dataInicio
            || 'A data de fim deve ser depois da data de início',
      ]
    },
  },

  mounted() {
    this.carregarClientes()
    this.carregarImoveis()

    // lê o id da rota e carrega o contrato
    if (this.editando) {
      this.carregarContrato(this.$route.params.id)
    }
  },

  methods: {
    carregarClientes() {
      // pede até 100 de uma vez (a API pagina de 10 em 10 por padrão)
      ClienteDataService.getAll({ page: 0, size: 100 })
          .then(response => {
            this.clientes = response.data.content
          })
          .catch(() => {
            this.mostrarMensagem('Não foi possível carregar os clientes.', 'error')
          })
    },

    carregarImoveis() {
      ImovelDataService.getAll({ page: 0, size: 100 })
          .then(response => {
            this.imoveis = response.data.content
          })
          .catch(() => {
            this.mostrarMensagem('Não foi possível carregar os imóveis.', 'error')
          })
    },

    carregarContrato(id) {
      ContratoDataService.get(id)
          .then(response => {
            const dados = response.data
            this.contrato = {
              id: dados.id,
              dataInicio: dados.dataInicio,
              dataFim: dados.dataFim,
              valor: dados.valor,
              status: dados.status,
            }
            // guarda só os ids pros seletores
            this.inquilinoId = dados.inquilino?.id
            this.imovelId = dados.imovel?.id
          })
          .catch(() => {
            this.mostrarMensagem('Contrato não encontrado!', 'error')
          })
    },

    async salvar() {
      // confere as regras do formulário antes de enviar
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      // a API exige todos os campos, mesmo na edição
      const dados = {
        dataInicio: this.contrato.dataInicio,
        dataFim: this.contrato.dataFim,
        valor: Number(this.contrato.valor),
        status: this.contrato.status,
        inquilino: { id: this.inquilinoId },
        imovel: { id: this.imovelId },
      }

      // editando = PUT (update), cadastro novo = POST (create)
      const requisicao = this.editando
          ? ContratoDataService.update(this.contrato.id, dados)
          : ContratoDataService.create(dados)

      requisicao
          .then(() => {
            this.mostrarMensagem(
                this.editando ? 'Contrato atualizado com sucesso!' : 'Contrato cadastrado com sucesso!',
                'success'
            )
            // volta pra lista depois de um instante
            setTimeout(() => this.$router.push('/contratos'), 1200)
          })
          .catch(error => {
            // captura os dois formatos de erro da API
            const texto = error.response?.data?.message
                || error.response?.data?.detail
                || 'Falha de comunicação com o servidor.'
            this.mostrarMensagem(texto, 'error')
          })
    },

    mostrarMensagem(texto, cor) {
      this.mensagem = texto
      this.snackbarColor = cor
      this.snackbar = true
    },
  },
}
</script>