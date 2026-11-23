<template>
  <div>
    <h2 class="text-h6 text-center mb-4">
      <v-icon icon="mdi-currency-usd" class="mr-2" />
      Pagamento
    </h2>
    <v-form ref="form" @submit.prevent="salvar">
      <v-select
          v-model="contratoId"
          :items="contratosOpcoes"
          item-title="titulo"
          item-value="id"
          label="Contrato"
          :rules="regraContrato"
          :disabled="editando"
      />

      <v-text-field
          v-model="pagamento.dataVencimento"
          label="Data de vencimento"
          type="date"
          :rules="regraVencimento"
      />

      <v-text-field
          v-model="pagamento.valor"
          label="Valor"
          type="number"
          prefix="R$"
          :rules="regraValor"
      />

      <div class="d-flex justify-center flex-wrap mt-4">
        <v-btn color="orange" prepend-icon="mdi-arrow-left" to="/pagamentos" class="ma-1">
          Voltar
        </v-btn>
        <v-btn type="submit" color="green" class="ma-1">
          {{ editando ? 'Atualizar' : 'Cadastrar' }}
        </v-btn>

        <v-btn
            v-if="editando"
            color="red"
            prepend-icon="mdi-delete"
            class="ma-1"
            @click="exibirConfirmar = true"
        >
          Excluir
        </v-btn>
      </div>
    </v-form>

    <ConfirmDialog
        v-model="exibirConfirmar"
        titulo="Excluir pagamento"
        mensagem="Deseja excluir este pagamento?"
        @confirmar="excluirPagamento"
    />

    <v-snackbar v-model="snackbar" :color="snackbarColor" :timeout="4000">
      {{ mensagem }}
      <template #actions>
        <v-btn variant="text" @click="snackbar = false">Fechar</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import PagamentoDataService from '@/services/PagamentoDataService'
import ContratoDataService from '@/services/ContratoDataService'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

export default {
  name: 'PagamentoEditView',
  components: { ConfirmDialog },

  data() {
    return {
      pagamento: {
        id: null,
        dataVencimento: '',
        dataPagamento: null,
        valor: '',
        multa: 0,
        status: 'PENDENTE',
      },

      contratoId: null,
      contratos: [],
      regraContrato: [v => !!v || 'Escolha o contrato'],
      regraVencimento: [v => !!v || 'Campo obrigatório'],
      regraValor: [
        v => !!v || 'Campo obrigatório',
        v => Number(v) > 0 || 'O valor deve ser maior que zero',
      ],

      exibirConfirmar: false,
      snackbar: false,
      mensagem: '',
      snackbarColor: 'success',
    }
  },

  computed: {
    editando() {
      return !!this.$route.params.id
    },
    contratosOpcoes() {
      const lista = this.editando
          ? this.contratos
          : this.contratos.filter(contrato => contrato.status=== 'ATIVO')

      return lista.map(contrato => ({
        id: contrato.id,
        titulo: 'Contrato ' + contrato.id
            + (contrato.imovel ? ' - ' + contrato.imovel.endereco : '')
            + (contrato.inquilino ? ' (' + contrato.inquilino.name + ')' : ''),
      }))
    },
  },

  mounted() {
    this.carregarContratos()
    if (this.editando) {
      this.carregarPagamento(this.$route.params.id)
    }
  },

  methods: {
    carregarContratos() {
      ContratoDataService.getAll({ page: 0, size: 100 })
          .then(response => {
            this.contratos = response.data.content
          })
          .catch(() => {
            this.mostrarMensagem('Não foi possível carregar os contratos.', 'error')
          })
    },

    carregarPagamento(id) {
      PagamentoDataService.get(id)
          .then(response => {
            const dados = response.data
            this.pagamento = {
              id: dados.id,
              dataVencimento: dados.dataVencimento,
              dataPagamento: dados.dataPagamento,
              valor: dados.valor,
              multa: dados.multa,
              status: dados.status,
            }
            this.contratoId = dados.contrato?.id
          })
          .catch(() => {
            this.mostrarMensagem('Pagamento não encontrado!', 'error')
          })
    },

    async salvar() {
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      const dados = {
        dataVencimento: this.pagamento.dataVencimento,
        dataPagamento: this.pagamento.dataPagamento || null,
        valor: Number(this.pagamento.valor),
        multa: Number(this.pagamento.multa),
        status: this.pagamento.status,
        contrato: { id: this.contratoId },
      }

      const requisicao = this.editando
          ? PagamentoDataService.update(this.pagamento.id, dados)
          : PagamentoDataService.create(dados)

      requisicao
          .then(() => {
            this.mostrarMensagem(
                this.editando ? 'Pagamento atualizado com sucesso!' : 'Pagamento cadastrado com sucesso!',
                'success'
            )
            setTimeout(() => this.$router.push('/pagamentos'), 1200)
          })
          .catch(error => {
            this.mostrarErro(error, 'Falha de comunicação com o servidor.')
          })
    },

    excluirPagamento() {
      PagamentoDataService.delete(this.pagamento.id)
          .then(() => {
            this.mostrarMensagem('Pagamento excluído com sucesso!', 'success')
            setTimeout(() => this.$router.push('/pagamentos'), 1200)
          })
          .catch(error => {
            this.mostrarErro(error, 'Não foi possível excluir o pagamento.')
          })
    },

    mostrarErro(error, padrao) {
      const texto = error.response?.data?.message
          || error.response?.data?.detail
          || padrao
      this.mostrarMensagem(texto, 'error')
    },

    mostrarMensagem(texto, cor) {
      this.mensagem = texto
      this.snackbarColor = cor
      this.snackbar = true
    },
  },
}
</script>