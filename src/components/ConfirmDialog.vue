<template>
  <v-dialog
      :model-value="modelValue"
      max-width="400"
      @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title>{{ titulo }}</v-card-title>
      <v-card-text>{{ mensagem }}</v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn variant="text" @click="$emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="red" variant="text" @click="confirmar">{{ textoConfirmar }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'ConfirmDialog',

  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    titulo: {
      type: String,
      default: 'Confirmar'
    },
    mensagem: {
      type: String,
      default: 'Tem certeza?'
    },
    textoConfirmar: {
      type: String,
      default: 'Excluir'
    },
  },

  //eventos que o componente emite
  emits: ['update:modelValue', 'confirmar'],

  methods: {
    confirmar() {
      //avisa o pai que o usuário confirmou e fecha o modal
      this.$emit('confirmar')
      this.$emit('update:modelValue', false)
    },
  },
}
</script>