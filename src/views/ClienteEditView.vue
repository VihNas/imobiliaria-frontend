<template>
  <div>
    <h2 class="text-h6 text-center mb-4">
      <v-icon icon="mdi-account-outline" class="mr-2" />
      Cliente
    </h2>

    <!-- formulário-->
    <v-form ref="form" @submit.prevent="salvar">
      <v-text-field
          v-model="cliente.name"
          label="Nome"
          :rules="regraNome"
      />

      <v-text-field
          v-model="cliente.documento"
          label="Documento (CPF ou CNPJ)"
          :rules="regraDocumento"
      />

      <v-select
          v-model="cliente.tipoPessoa"
          :items="tiposPessoa"
          label="Tipo de pessoa"
      />

      <v-text-field
          v-model="cliente.endereco"
          label="Endereço"
          :rules="regraEndereco"
      />

      <v-text-field
          v-model="cliente.telefone"
          label="Telefone (com DDD)"
          :rules="regraTelefone"
      />

      <!-- botões: Back, Save e Delete-->
      <div class="d-flex justify-center flex-wrap mt-4">
        <v-btn color="orange" prepend-icon="mdi-arrow-left" to="/clientes" class="ma-1">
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

    <!-- modal de confirmação de exclusão -->
    <ConfirmDialog
        v-model="exibirConfirmar"
        titulo="Excluir cliente"
        :mensagem="'Deseja excluir o cliente ' + cliente.name + '?'"
        @confirmar="excluirCliente"
    />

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
import ClienteDataService from '@/services/ClienteDataService'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

export default {
  name: 'ClienteEditView',
  components: { ConfirmDialog },

  data() {
    return {
      //dados do formulário
      cliente: {
        id: null,
        name: '',
        documento: '',
        tipoPessoa: 'PESSOA_FISICA',
        endereco: '',
        telefone: '',
      },

      //opções do seletor
      tiposPessoa: [
        { title: 'Pessoa Física', value: 'PESSOA_FISICA' },
        { title: 'Pessoa Jurídica', value: 'PESSOA_JURIDICA' },
      ],

      // regras de validação, com os mesmos limites da API
      regraNome: [
        v => !!v || 'Campo obrigatório',
        v => (v && v.length <= 100) || 'Máximo de 100 caracteres',
      ],
      regraDocumento: [
        v => !!v || 'Campo obrigatório',
        v => (v && v.length <= 18) || 'Máximo de 18 caracteres',
      ],
      regraEndereco: [
        v => !!v || 'Campo obrigatório',
        v => (v && v.length <= 100) || 'Máximo de 100 caracteres',
      ],
      regraTelefone: [
        v => !!v || 'Campo obrigatório',
        v => (v && v.length <= 15) || 'Máximo de 15 caracteres',
        v => (v && v.replace(/\D/g, '').length >= 10) || 'Informe o DDD e o número (mínimo 10 dígitos)',
      ],

      //modal de exclusão e aviso
      exibirConfirmar: false,
      snackbar: false,
      mensagem: '',
      snackbarColor: 'success',
    }
  },

  computed: {
    //se a rota tem :id, está editando, se não tem, é cadastro novo
    editando() {
      return !!this.$route.params.id
    },
  },

  mounted() {
    //lê o id da rota e carrega o cliente
    if (this.editando) {
      this.carregarCliente(this.$route.params.id)
    }
  },

  methods: {
    carregarCliente(id) {
      ClienteDataService.get(id)
          .then(response => {
            this.cliente = response.data
          })
          .catch(() => {
            this.mostrarMensagem('Cliente não encontrado!', 'error')
          })
    },

    async salvar() {
      //confere as regras do formulário antes de enviar
      const { valid } = await this.$refs.form.validate()
      if (!valid) return

      const dados = {
        name: this.cliente.name,
        documento: this.cliente.documento,
        tipoPessoa: this.cliente.tipoPessoa,
        endereco: this.cliente.endereco,
        telefone: this.cliente.telefone,
      }

      const requisicao = this.editando
          ? ClienteDataService.update(this.cliente.id, dados)
          : ClienteDataService.create(dados)

      requisicao
          .then(() => {
            this.mostrarMensagem(
                this.editando ? 'Cliente atualizado com sucesso!' : 'Cliente cadastrado com sucesso!',
                'success'
            )
            //volta pra lista depois de um instante
            setTimeout(() => this.$router.push('/clientes'), 1200)
          })
          .catch(error => {
            this.mostrarErro(error, 'Falha de comunicação com o servidor.')
          })
    },

    excluirCliente() {
      ClienteDataService.delete(this.cliente.id)
          .then(() => {
            this.mostrarMensagem('Cliente excluído com sucesso!', 'success')
            setTimeout(() => this.$router.push('/clientes'), 1200)
          })
          .catch(error => {
            this.mostrarErro(error, 'Não foi possível excluir o cliente.')
          })
    },

    //captura os dois formatos de erro da api
    mostrarErro(error, padrao) {
      const texto = error.response?.data?.message
          || error.response?.data?.detail
          || padrao
      this.mostrarMensagem(texto, 'error')
    },

    mostrarMensagem(texto, cor) {
      this.mensagem = texto
      this.snackbarColor = cor
      this.snackbar= true
    },
  },
}
</script>