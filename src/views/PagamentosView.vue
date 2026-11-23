<template>
  <div>
    <h2 class="text-h6 text-center mb-4">
      <v-icon icon="mdi-currency-usd" class="mr-2" />
      Pagamentos
    </h2>

    <div class="text-right mb-4">
      <v-btn color="#6B7560" prepend-icon="mdi-plus" to="/pagamentos/novo">
        Novo pagamento
      </v-btn>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="#6B7560" />
    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
      {{ erro }}
    </v-alert>

    <v-alert
        v-else-if="!loading && pagamentos.length === 0"
        type="info"
        variant="tonal"
        class="mb-4"
    >
      Nenhum pagamento cadastrado.
    </v-alert>

    <v-table v-if="pagamentos.length > 0" hover>
      <thead>
      <tr>
        <th>Contrato</th>
        <th>Vencimento</th>
        <th class="d-none d-sm-table-cell">Valor</th>
        <th class="d-none d-sm-table-cell">Multa</th>
        <th>Status</th>
        <th class="text-right">Action</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="pagamento in pagamentos" :key="pagamento.id">
        <td>{{ descricaoContrato(pagamento) }}</td>
        <td>{{ formatarData(pagamento.dataVencimento) }}</td>
        <td class="d-none d-sm-table-cell">{{ formatarValor(pagamento.valor) }}</td>
        <td class="d-none d-sm-table-cell">{{ formatarValor(pagamento.multa) }}</td>
        <td>
          <v-chip size="small" :color="corStatus(pagamento.status)">
            {{ statusTexto(pagamento.status) }}
          </v-chip>
        </td>
        <td class="text-right">
          <v-btn
              icon="mdi-pencil"
              size="small"
              variant="text"
              color="purple"
              :disabled="!podeAlterar(pagamento)"
              :to="'/pagamentos/' + pagamento.id"
          />
          <v-btn
              v-if="pagamento.status !== 'PAGO'"
              icon="mdi-cash-check"
              size="small"
              variant="text"
              color="green"
              title="Registrar pagamento"
              :disabled="!podeAlterar(pagamento)"
              @click="pedirRegistro(pagamento)"
          />
          <v-btn
              icon="mdi-delete"
              size="small"
              variant="text"
              color="red"
              :disabled="pagamento.status === 'PAGO'"
              @click="pedirExclusao(pagamento)"
          />
        </td>
      </tr>
      </tbody>
    </v-table>

    <v-pagination
        v-if="totalPages > 1"
        v-model="currentPage"
        :length="totalPages"
        class="mt-4"
        @update:model-value="carregarPagamentos"
    />

    <ConfirmDialog
        v-model="exibirRegistrar"
        titulo="Registrar pagamento"
        :mensagem="mensagemRegistrar"
        texto-confirmar="Registrar"
        @confirmar="registrarPagamento"
    />

    <ConfirmDialog
        v-model="exibirExcluir"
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
import ConfirmDialog from '@/components/ConfirmDialog.vue'

export default {
  name: 'PagamentosView',
  components: { ConfirmDialog },

  data() {
    return {
      pagamentos: [],
      loading: true,
      erro: '',
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      exibirRegistrar: false,
      exibirExcluir: false,
      pagamentoSelecionado: null,
      snackbar: false,
      mensagem: '',
      snackbarColor: 'success',
    }
  },

  computed: {
    mensagemRegistrar() {
      if (!this.pagamentoSelecionado) return ''
      return 'Registrar o pagamento de '
          + this.formatarValor(this.pagamentoSelecionado.valor)
          + ' com vencimento em '
          + this.formatarData(this.pagamentoSelecionado.dataVencimento)
          + '? Se estiver atrasado, a multa de 2% é calculada automaticamente.'
    },
  },

  methods: {
    carregarPagamentos() {
      this.loading = true
      this.erro = ''

      const params = {
        // a API começa em 0, o v-pagination em 1
        page: this.currentPage - 1,
        size: this.pageSize,
      }

      PagamentoDataService.getAll(params)
          .then(response => {
            this.pagamentos = response.data.content
            this.totalPages = response.data.totalPages
          })
          .catch(error => {
            console.error('Falha ao carregar pagamentos:', error)
            this.erro = 'Não foi possível carregar os pagamentos. Confira se a API está no ar.'
          })
          .finally(() => {
            this.loading = false
          })
    },

    pedirRegistro(pagamento) {
      this.pagamentoSelecionado = pagamento
      this.exibirRegistrar = true
    },

    registrarPagamento() {
      PagamentoDataService.registrar(this.pagamentoSelecionado.id)
          .then(response=> {
            const multa = Number(response.data.multa)
            if (multa > 0) {
              this.mostrarMensagem('Pagamento registrado com multa de ' + this.formatarValor(multa) + '.', 'success')
            } else {
              this.mostrarMensagem('Pagamento registrado com sucesso!', 'success')
            }
            this.carregarPagamentos()
          })
          .catch(error => {
            this.mostrarErro(error, 'Não foi possível registrar o pagamento.')
          })
    },

    pedirExclusao(pagamento) {
      this.pagamentoSelecionado = pagamento
      this.exibirExcluir = true
    },

    excluirPagamento() {
      PagamentoDataService.delete(this.pagamentoSelecionado.id)
          .then(() => {
            this.mostrarMensagem('Pagamento excluído com sucesso!', 'success')
            if (this.pagamentos.length === 1 && this.currentPage > 1) {
              this.currentPage--
            }
            this.carregarPagamentos()
          })
          .catch(error => {
            this.mostrarErro(error, 'Não foi possível excluir o pagamento.')
          })
    },

    podeAlterar(pagamento) {
      const contratoEncerrado = pagamento.contrato && pagamento.contrato.status === 'ENCERRADO'
      return pagamento.status !== 'PAGO' && !contratoEncerrado
    },

    mostrarErro(error, padrao) {
      const texto= error.response?.data?.message
          || error.response?.data?.detail
          || padrao
      this.mostrarMensagem(texto, 'error')
    },

    mostrarMensagem(texto, cor) {
      this.mensagem = texto
      this.snackbarColor = cor
      this.snackbar = true
    },

    descricaoContrato(pagamento) {
      const contrato = pagamento.contrato
      if (!contrato) return '-'
      const endereco = contrato.imovel ? contrato.imovel.endereco : ''
      return 'Contrato ' + contrato.id + (endereco ? ' - ' + endereco : '')
    },

    formatarData(data) {
      if (!data) return '-'
      const partes = data.split('-')
      return partes[2] + '/' + partes[1] + '/' + partes[0]
    },

    formatarValor(valor) {
      return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      })
    },

    // deixa o status mais bonito na tabela
    statusTexto(status) {
      if (status === 'PENDENTE') return 'Pendente'
      if (status === 'PAGO') return 'Pago'
      if (status === 'VENCIDO') return 'Vencido'
      return status
    },

    // cor da etiqueta de cada status
    corStatus(status) {
      if (status === 'PENDENTE') return 'orange'
      if (status === 'PAGO') return 'green'
      if (status === 'VENCIDO') return 'red'
      return 'grey'
    },
  },

  mounted() {
    this.carregarPagamentos()
  },
}
</script>