<template>
  <div>
    <div class="text-center py-8">
      <h1 class="text-h4 text-sm-h3 mb-4">
        Encontre o espaço certo para viver e investir.
      </h1>
      <p class="text-subtitle-1 mb-6">
        Imóveis, contratos e locações em um só lugar.
      </p>
      <v-btn color="#6B7560" size="large" append-icon="mdi-arrow-right" to="/imoveis">
        Explorar imóveis
      </v-btn>
    </div>

    <!--Imóveis em destaque -->
    <h2 class="text-h5 mb-4">Imóveis em destaque</h2>
    <v-progress-linear v-if="loading" indeterminate color="#6B7560" />
    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
      {{ erro }}
    </v-alert>
    <v-alert
        v-else-if="!loading && destaques.length === 0"
        type="info"
        variant="tonal"
        class="mb-4"
    >
      Nenhum imóvel disponível no momento.
    </v-alert>

    <v-row>
      <v-col v-for="imovel in destaques" :key="imovel.id" cols="12" sm="6" md="4">
        <v-card
            variant="outlined"
            prepend-icon="mdi-home-city-outline"
            :title="imovel.tipoImovel"
            :subtitle="imovel.endereco"
            :text="formatarValor(imovel.valor) + ' /mês'"
            to="/imoveis"
        />
      </v-col>
    </v-row>

    <!--o que o sistema faz-->
    <h2 class="text-h5 mt-8 mb-4">Tudo organizado, do início ao fim</h2>

    <v-row>
      <v-col cols="12" md="4">
        <v-card
            variant="outlined"
            prepend-icon="mdi-office-building-outline"
            title="Gestão de imóveis"
            text="Controle imóveis e proprietários com status Disponível, Alugado ou Em manutenção."
            to="/imoveis"
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-card
            variant="outlined"
            prepend-icon="mdi-file-document-outline"
            title="Contratos de locação"
            text="Gerencie os contratos de aluguel, ativos ou encerrados, com controle de vigência."
            to="/contratos"
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-card
            variant="outlined"
            prepend-icon="mdi-currency-usd"
            title="Pagamentos"
            text="Acompanhe as mensalidades, os recebimentos e as multas por atraso."
            to="/pagamentos"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script>
import ImovelDataService from '@/services/ImovelDataService'

export default {
  name: 'HomeView',

  data() {
    return {
      destaques: [],
      loading: true,
      erro: '',
    }
  },

  methods: {
    carregarDestaques() {
     ImovelDataService.getAll({ page: 0, size: 100 })
          .then(response => {
            this.destaques = response.data.content
                .filter(imovel => imovel.status === 'DISPONIVEL')
                .slice(0, 3)
          })
          .catch(error => {
            console.error('Falha ao carregar imóveis:', error)
            this.erro = 'Não foi possível carregar os imóveis. Confira se a API está no ar.'
          })
          .finally(()=> {
            this.loading = false
          })
    },

    formatarValor(valor) {
      return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      })
    },
  },
  mounted() {
    this.carregarDestaques()
  },
}
</script>