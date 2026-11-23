<template>
  <div>
    <h2 class="text-h6 text-center mb-4">
      <v-icon icon="mdi-file-document-outline" class="mr-2" />
      Contratos
    </h2>

    <div class="text-right mb-4">
      <v-btn color="#6B7560" prepend-icon="mdi-plus" to="/contratos/novo">
        Novo contrato
      </v-btn>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="#6B7560" />
    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
      {{ erro }}
    </v-alert>

    <v-alert
        v-else-if="!loading && contratos.length === 0"
        type="info"
        variant="tonal"
        class="mb-4"
    >
      Nenhum contrato cadastrado.
    </v-alert>

    <v-table v-if="contratos.length > 0" hover>
      <thead>
      <tr>
        <th>Imóvel</th>
        <th class="d-none d-sm-table-cell">Inquilino</th>
        <th class="d-none d-sm-table-cell">Início</th>
        <th class="d-none d-sm-table-cell">Fim</th>
        <th class="d-none d-sm-table-cell">Valor</th>
        <th>Status</th>
        <th class="text-right">Action</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="contrato in contratos" :key="contrato.id">
        <td>{{ contrato.imovel ? contrato.imovel.endereco : '-' }}</td>
        <td class="d-none d-sm-table-cell">{{ contrato.inquilino ? contrato.inquilino.name : '-' }}</td>
        <td class="d-none d-sm-table-cell">{{ formatarData(contrato.dataInicio) }}</td>
        <td class="d-none d-sm-table-cell">{{ formatarData(contrato.dataFim) }}</td>
        <td class="d-none d-sm-table-cell">{{ formatarValor(contrato.valor) }}</td>
        <td>
          <v-chip size="small" :color="contrato.status === 'ATIVO' ? 'green' : 'grey'">
            {{ contrato.status === 'ATIVO' ? 'Ativo' : 'Encerrado' }}
          </v-chip>
        </td>
        <td class="text-right">

          <v-btn
              icon="mdi-pencil"
              size="small"
              variant="text"
              color="purple"
              :disabled="contrato.status !== 'ATIVO'"
              :to="'/contratos/' + contrato.id"
          />
          <v-btn
              v-if="contrato.status === 'ATIVO'"
              icon="mdi-file-document-remove-outline"
              size="small"
              variant="text"
              color="orange"
              title="Encerrar contrato"
              @click="pedirEncerramento(contrato)"
          />
          <v-btn
              icon="mdi-delete"
              size="small"
              variant="text"
              color="red"
              :disabled="contrato.status === 'ATIVO'"
              @click="pedirExclusao(contrato)"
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
        @update:model-value="carregarContratos"
    />

    <ConfirmDialog
        v-model="exibirEncerrar"
        titulo="Encerrar contrato"
        :mensagem="'Deseja encerrar o contrato do imóvel ' + (contratoSelecionado && contratoSelecionado.imovel ? contratoSelecionado.imovel.endereco : '') + '? O imóvel voltará a ficar disponível.'"
        texto-confirmar="Encerrar"
        @confirmar="encerrarContrato"
    />

    <ConfirmDialog
        v-model="exibirExcluir"
        titulo="Excluir contrato"
        mensagem="Deseja excluir este contrato?"
        @confirmar="excluirContrato"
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
import ContratoDataService from '@/services/ContratoDataService'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

export default {
  name: 'ContratosView',
  components: { ConfirmDialog },

  data() {
    return {
      contratos: [],
      loading: true,
      erro: '',
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      //dois modais(um pra encerrar e outro pra excluir)
      exibirEncerrar: false,
      exibirExcluir: false,
      contratoSelecionado: null,
      snackbar: false,
      mensagem: '',
      snackbarColor: 'success',
    }
  },

  methods: {
    carregarContratos() {
      this.loading = true
      this.erro = ''

      const params = {
        page: this.currentPage- 1,
        size: this.pageSize,
      }

      ContratoDataService.getAll(params)
          .then(response => {
            this.contratos = response.data.content
            this.totalPages = response.data.totalPages
          })
          .catch(error => {
            console.error('Falha ao carregar contratos:', error)
            this.erro = 'Não foi possível carregar os contratos. Confira se a API está no ar.'
          })
          .finally(() => {
            this.loading = false
          })
    },

    pedirEncerramento(contrato) {
      this.contratoSelecionado= contrato
      this.exibirEncerrar = true
    },

    encerrarContrato() {
      ContratoDataService.encerrar(this.contratoSelecionado.id)
          .then(() => {
            this.mostrarMensagem('Contrato encerrado com sucesso!', 'success')
            this.carregarContratos()
          })
          .catch(error => {
            this.mostrarErro(error, 'Não foi possível encerrar o contrato.')
          })
    },

    pedirExclusao(contrato) {
      this.contratoSelecionado = contrato
      this.exibirExcluir = true
    },

    excluirContrato() {
      ContratoDataService.delete(this.contratoSelecionado.id)
          .then(() => {
            this.mostrarMensagem('Contrato excluído com sucesso!', 'success')
            if (this.contratos.length === 1 && this.currentPage > 1) {
              this.currentPage--
            }
            this.carregarContratos()
          })
          .catch(error => {
            this.mostrarErro(error, 'Não foi possível excluir o contrato.')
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

    //troca 2026-12-01 por 01/12/2026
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
  },

  mounted() {
    this.carregarContratos()
  },
}
</script>