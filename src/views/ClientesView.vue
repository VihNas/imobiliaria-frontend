<template>
  <div>
    <h2 class="text-h6 text-center mb-4">
      <v-icon icon="mdi-account-group-outline" class="mr-2" />
      Clientes
    </h2>

    <v-progress-linear v-if="loading" indeterminate color="#6B7560" />
    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
      {{ erro }}
    </v-alert>

    <v-alert
        v-else-if="!loading && clientes.length === 0"
        type="info"
        variant="tonal"
        class="mb-4"
    >
      Nenhum cliente cadastrado.
    </v-alert>

    <v-table v-if="clientes.length > 0" hover>
      <thead>
      <tr>
        <th>Nome</th>
        <th class="d-none d-sm-table-cell">Documento</th>
        <th class="d-none d-sm-table-cell">Tipo</th>
        <th class="d-none d-sm-table-cell">Telefone</th>
        <th class="text-right">Action</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="cliente in clientes" :key="cliente.id">
        <td>{{ cliente.name }}</td>
        <td class="d-none d-sm-table-cell">{{ cliente.documento }}</td>
        <td class="d-none d-sm-table-cell">{{ tipoTexto(cliente.tipoPessoa) }}</td>
        <td class="d-none d-sm-table-cell">{{ cliente.telefone }}</td>
        <td class="text-right">

          <v-btn icon="mdi-pencil" size="small" variant="text" color="purple" />
          <v-btn icon="mdi-delete" size="small" variant="text" color="red" />
        </td>
      </tr>
      </tbody>
    </v-table>

    <v-pagination
        v-if="totalPages > 1"
        v-model="currentPage"
        :length="totalPages"
        class="mt-4"
        @update:model-value="carregarClientes"
    />
  </div>
</template>

<script>
import ClienteDataService from '@/services/ClienteDataService'

export default {
  name: 'ClientesView',

  data() {
    return {
      clientes: [],
      loading: true,
      erro: '',
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
    }
  },

  methods: {
    carregarClientes() {
      this.loading = true
      this.erro = ''

      const params = {
        page: this.currentPage - 1,
        size: this.pageSize,
      }

      ClienteDataService.getAll(params)
          .then(response => {
            this.clientes = response.data.content
            this.totalPages = response.data.totalPages
          })
          .catch(error => {
            console.error('Falha ao carregar clientes:', error)
            this.erro = 'Não foi possível carregar os clientes. Confira se a API está no ar.'
          })
          .finally(() => {
            this.loading = false
          })
    },

    tipoTexto(tipo) {
      if (tipo === 'PESSOA_FISICA') return 'Pessoa Física'
      if (tipo === 'PESSOA_JURIDICA') return 'Pessoa Jurídica'
      return tipo
    },
  },

  mounted() {
    this.carregarClientes()
  },
}
</script>