<script setup>
import { ref } from 'vue'
import { insiders } from '../AccountBDD'

const emit = defineEmits(['emitMail'])
const emitedValue = ref('')



const message = ref('Hello !')


const name = ref('')
const successMessage = ref('')
function handleSubmit() {
  console.log('ca marche')

  errorMessage.value = ''

  if (!name.value || !lastName.value || !email.value || !password.value ) {
    errorMessage.value = 'Veuillez remplir tous les champs.'
    return
  }
  emitedValue.value = insiders.value.length + 1

  insiders.value.push({
    id: insiders.value.length + 1,
    name: name.value,
    lastName: lastName.value,
    email: email.value,
    password: password.value,
    insiderPoints: 0
  })

  console.log(insiders.value, 'caca')


  name.value = ''
  lastName.value = ''
  email.value = ''
  password.value = ''



  successMessage.value = 'inscription successful !'

  emit('emitMail', emitedValue.value)
}

const lastName = ref('')
const errorMessage = ref('')
const email = ref('')
const password = ref('')


</script>

<template>
<form @submit.prevent="handleSubmit" class="my-form">

<div v-if="errorMessage" class="alert-error">
{{ errorMessage }}
</div>

  <div class="field">
    <label>Name :</label>
    <input type="text" v-model.trim="name" />
  </div>


  <div class="field">
    <label>Last name :</label>
    <input type="text" v-model.trim="lastName" />
  </div>

  <div class="field">
    <label>Email :</label>
    <input type="email" v-model.trim="email" />
  </div>

    <div class="field">
    <label>Password :</label>
    <input type="password" v-model.trim="password" />
  </div>

<button type="submit">Submit</button>

  <div>
    {{ successMessage }}
  </div>

</form>
</template>

<style scoped>
  .my-form {
    display: table-column;
    justify-content: center;
    gap: 15px; 
    padding: 25px;
    border-radius: 15px; 
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    width: 300px; 
    margin-top: 15px; 
    box-sizing: border-box;
}

.field {
    display: flex;
    flex-direction: column; 
    gap: 5px;
}

.field label {
    font-size: 14px;
    font-weight: bold;
    color: #000000;
}

.field input {
    width: 100%;
    padding: 10px 12px;
    border: 2px solid #ddd;
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.3s ease;
    box-sizing: border-box;
}

.field input:focus {
    border-color: #b30000;
}

  .alert-error{
    color: #fd0404;
  }

</style>