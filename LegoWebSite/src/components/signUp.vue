<script setup>
import { ref } from 'vue'
import { insiders } from '../AccountBDD'
const message = ref('')

const emit = defineEmits(['emitID'])
const emitedValue = ref('')


async function handleSubmit() {

  message.value = ''

  if (!email.value || !password.value) {
    message.value = 'Veuillez remplir tous les champs.'
    return
  }

  // Search for the client 
try {
    const response = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.value,
        password: password.value
      })
    })

    const data = await response.json()

if (!response.ok) {
  message.value = data.error || 'Email ou mot de passe incorrect.'
  return
}

emit('emitID', data.id)

} catch (err) {
  message.value = 'Impossible de contacter le serveur.'
}











}


const email = ref('')
const password = ref('')
</script>

<template>
  <form @submit.prevent="handleSubmit" class="my-form">

    <div class="field">
      <label>Email :</label>
      <input type="email" v-model.trim="email" />
    </div>

    <div class="field">
      <label>Password :</label>
      <input type="password" v-model.trim="password" />
    </div>

    <button type="submit">Submit</button>

    <div v-if="message" class="alert-error">
      {{ message }}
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