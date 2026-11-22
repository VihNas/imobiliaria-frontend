<template>
  <div>
    <h2 class="text-h6 text-center mb-4">
      <v-icon icon="mdi-office-building-outline" class="mr-2" />
      Imóvel
    </h2>

    <!-- formulário-->
    <v-form ref="form" @submit.prevent="salvar">
      <v-text-field
          v-model="imovel.endereco"
          label="Endereço"
          :rules="regraEndereco"
      />

      <v-text-field
          v-model="imovel.tipoImovel"
          label="Tipo do imóvel (ex: Casa, Apartamento)"
          :rules="regraTipo"
      />

      <v-text-field
          v-model="imovel.valor"
          label="Valor do aluguel"
          type="number"
          prefix="R$"
          :rules="regraValor"
      />

      <v-select
          v-model="imovel.status"
          :items="statusOpcoes"
          label="Status"
          :disabled="imovel.status === 'ALUGADO'"
          :hint="imovel.status === 'ALUGADO' ? 'O status é alterado pelos contratos' : ''"
          persistent-hint
      />

      <v-select
          v-model="proprietarioId"
          :items="clientes"
          item-title="name"
          item-value="id"
          label="Proprietário"
          :rules="regraProprietario"
      />

      <!-- botões-->
      <div class="d-flex justify-center flex-wrap mt-4">
        <v-btn color="orange" prepend-icon="mdi-arrow-left" to="/imoveis" class="ma-1">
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
        titulo="Excluir imóvel"
        :mensagem="'Deseja excluir o imóvel ' + imovel.endereco + '?'"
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
import ClienteDataService from '@/services/ClienteDataService'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

export default {
  name: 'ImovelEditView',
  components: { ConfirmDialog },

  data() {
    return {
      // dados do formulário
      imovel: {
        id: null,
        endereco: '',
        tipoImovel: '',
        valor: '',
        status: 'DISPONIVEL',
      },

      proprietarioId: null,
      clientes: [],

      regraEndereco: [
        v => !!v || 'Campo obrigatório',
        v => (v && v.length <= 100) || 'Máximo de 100 caracteres',
      ],
      regraTipo: [
        v => !!v || 'Campo obrigatório',
        v => (v && v.length <= 50) || 'Máximo de 50 caracteres',
      ],
      regraValor: [
        v => !!v || 'Campo obrigatório',
        v => Number(v) > 0 || 'O valor deve ser maior que zero',
      ],
      regraProprietario: [
        v => !!v || 'Escolha o proprietário',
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

    statusOpcoes() {
      const opcoes = [
        { title: 'Disponível', value: 'DISPONIVEL' },
        { title: 'Em manutenção', value: 'EM_MANUTENCAO' },
      ]
      //o ALUGADO só aparece se o imóvel já estiver alugado
      if (this.imovel.status === 'ALUGADO') {
        opcoes.push({ title: 'Alugado', value: 'ALUGADO' })
      }
      return opcoes
    },
  },

  mounted() {
    this.carregarClientes()
    //le o id da rota e carrega o imóvel
    if (this.editando) {
      this.carregarImovel(this.$route.params.id)
    }
  },

  methods: {
    carregarClientes() {
      //pede até 100 clientes de uma vez (a api pagina de 10 em 10 por padrão)
      ClienteDataService.getAll({ page: 0, size: 100 })
          .then(response => {
            this.clientes = response.data.content
          })
          .catch(() => {
            this.mostrarMensagem('Não foi possível carregar os clientes.', 'error')
          })
    },

    carregarImovel(id) {
      ImovelDataService.get(id)
          .then(response => {
            this.imovel = response.data
            //guarda apenas o id do proprietario pro seletor
            this.proprietarioId = response.data.proprietario?.id
          })
          .catch(() => {
            this.mostrarMensagem('Imóvel não encontrado!', 'error')
          })
    },

    async salvar() {
      //confere as regras do formulário antes de enviar
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      //manda só os campos que a API espera
      const dados = {
        endereco: this.imovel.endereco,
        tipoImovel: this.imovel.tipoImovel,
        valor: Number(this.imovel.valor),
        status: this.imovel.status,
        proprietario: { id: this.proprietarioId },
      }

      const requisicao = this.editando
          ? ImovelDataService.update(this.imovel.id, dados)
          : ImovelDataService.create(dados)

      requisicao
          .then(() => {
            this.mostrarMensagem(
                this.editando ? 'Imóvel atualizado com sucesso!' : 'Imóvel cadastrado com sucesso!',
                'success'
            )
            setTimeout(() => this.$router.push('/imoveis'), 1200)
          })
          .catch(error => {
            this.mostrarErro(error, 'Falha de comunicação com o servidor.')
          })
    },

    excluirImovel() {
      ImovelDataService.delete(this.imovel.id)
          .then(() => {
            this.mostrarMensagem('Imóvel excluído com sucesso!', 'success')
            setTimeout(() => this.$router.push('/imoveis'), 1200)
          })
          .catch(error => {
            this.mostrarErro(error, 'Não foi possível excluir o imóvel.')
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