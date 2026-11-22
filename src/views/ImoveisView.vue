<template>
  <div>
    <h2 class="text-h6 text-center mb-4">
      <v-icon icon="mdi-office-building-outline" class="mr-2" />
      Imóveis
    </h2>

    <div class="text-right mb-4">
      <v-btn color="#6B7560" prepend-icon="mdi-plus" to="/imoveis/novo">
        Novo imóvel
      </v-btn>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="#6B7560" />
    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
      {{ erro }}
    </v-alert>

    <v-alert
        v-else-if="!loading && imoveis.length === 0"
        type="info"
        variant="tonal"
        class="mb-4"
    >
      Nenhum imóvel cadastrado.
    </v-alert>

    <v-table v-if="imoveis.length > 0" hover>
      <thead>
      <tr>
        <th>Endereço</th>
        <th class="d-none d-sm-table-cell">Tipo</th>
        <th class="d-none d-sm-table-cell">Valor</th>
        <th>Status</th>
        <th class="d-none d-sm-table-cell">Proprietário</th>
        <th class="text-right">Action</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="imovel in imoveis" :key="imovel.id">
        <td>{{ imovel.endereco }}</td>
        <td class="d-none d-sm-table-cell">{{ imovel.tipoImovel }}</td>
        <td class="d-none d-sm-table-cell">{{ formatarValor(imovel.valor) }}</td>
        <td>

          <v-chip size="small" :color="corStatus(imovel.status)">
            {{ statusTexto(imovel.status) }}
          </v-chip>
        </td>
        <td class="d-none d-sm-table-cell">{{ nomeProprietario(imovel) }}</td>
        <td class="text-right">

          <v-btn
              icon="mdi-pencil"
              size="small"
              variant="text"
              color="purple"
              :to="'/imoveis/' +imovel.id"
          />
          <v-btn
              icon="mdi-delete"
              size="small"
              variant="text"
              color="red"
              @click="pedirExclusao(imovel)"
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
        @update:model-value="carregarImoveis"
    />

    <ConfirmDialog
        v-model="exibirConfirmar"
        titulo="Excluir imóvel"
        :mensagem="'Deseja excluir o imóvel ' + (imovelSelecionado ? imovelSelecionado.endereco : '') + '?'"
        @confirmar="excluirImovel"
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
import ImovelDataService from '@/services/ImovelDataService'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

export default {
  name: 'ImoveisView',
  components: { ConfirmDialog },

  data() {
    return {
      imoveis: [],
      loading: true,
      erro: '',
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      exibirConfirmar: false,
      imovelSelecionado: null,
      snackbar: false,
      mensagem: '',
      snackbarColor: 'success',
    }
  },

  methods: {
    carregarImoveis() {
      this.loading = true
      this.erro = ''

      const params = {
        //a API começa em 0, o v-pagination em 1
        page: this.currentPage - 1,
        size: this.pageSize,
      }

      ImovelDataService.getAll(params)
          .then(response => {
            this.imoveis = response.data.content
            this.totalPages = response.data.totalPages
          })
          .catch(error => {
            console.error('Falha ao carregar imóveis:', error)
            this.erro = 'Não foi possível carregar os imóveis. Confira se a API está no ar.'
          })
          .finally(() => {
            this.loading = false
          })
    },

    pedirExclusao(imovel) {
      this.imovelSelecionado = imovel
      this.exibirConfirmar = true
    },

    excluirImovel() {
      ImovelDataService.delete(this.imovelSelecionado.id)
          .then(() => {
            this.mostrarMensagem('Imóvel excluído com sucesso!', 'success')
            //se apagou o ultimo da página, volta uma página
            if (this.imoveis.length === 1 && this.currentPage > 1) {
              this.currentPage--
            }
            this.carregarImoveis()
          })
          .catch(error => {
            //captura os 2 formatos de erro da API
            const texto = error.response?.data?.message
                || error.response?.data?.detail
                || 'Não foi possível excluir o imóvel.'
            this.mostrarMensagem(texto, 'error')
          })
    },

    mostrarMensagem(texto, cor) {
      this.mensagem = texto
      this.snackbarColor = cor
      this.snackbar = true
    },

    //mostra o valor em reais
    formatarValor(valor) {
      return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      })
    },

    nomeProprietario(imovel) {
      return imovel.proprietario ? imovel.proprietario.name : '-'
    },

    statusTexto(status) {
      if (status === 'DISPONIVEL') return 'Disponível'
      if (status === 'ALUGADO') return 'Alugado'
      if (status === 'EM_MANUTENCAO') return 'Em manutenção'
      return status
    },

    corStatus(status) {
      if (status === 'DISPONIVEL') return 'green'
      if (status === 'ALUGADO') return 'blue'
      if (status === 'EM_MANUTENCAO') return 'orange'
      return 'grey'
    },
  },

  mounted() {
    this.carregarImoveis()
  },
}
</script>