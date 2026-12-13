<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'



const route = useRoute()

const productId = Number(route.query.productId) // ou Number(route.params.id)
const userId = Number(route.query.userId)


console.log('from Command_set.vue')
console.log('productId:', productId)
console.log('userId:', userId)



const quantity = ref(1)

const lego = ref(null)


const orders = ref([])



onMounted(async () => {
  try {
    const response = await fetch(`http://localhost:3000/api/sets/${productId}`)
    if (response.ok) {
      lego.value = await response.json()
    } else {
      console.error('Set introuvable')
    }
  } catch (error) {
    console.error('Erreur lors de la récupération du set :', error)
  }
})

const price = computed(() => quantity.value * (lego.value?.price || 0))
const adress = ref('')


const formMessage = ref('')

async function handleSubmit() {
  
  if (lego.value.quantity < quantity.value) {
    formMessage.value = 'Not enough stock available.'
    return
  }

  try {
    const response = await fetch('http://localhost:3000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id_set: productId,
        id_user: userId,
        quantity: quantity.value,
        adress: adress.value
      })
    })

    const data = await response.json()

    if (response.ok) {

        const newQuantity = lego.value.quantity - quantity.value

      await fetch(`http://localhost:3000/api/sets/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity })
      })

      lego.value.quantity = newQuantity

      formMessage.value = 'Order created successfully! You can go check your orders in the "My Orders" section.'
      adress.value = ''
      quantity.value = 1



    } else {
      formMessage.value = `${data.error}`
    }
  } catch (error) {
    console.error('Error:', error)
    formMessage.value = 'Server error'
  }
}



</script>

<template>

    <div>lego id : {{ productId }}   user : {{ userId }}    </div>
    <div v-if="userId === -1" class="warning-box">
        <h2>⚠️ You are not logged in !</h2>
        <p>You have to be connected to command a lego set. </p>
  </div>
  <div v-else>
    <form @submit.prevent="handleSubmit">
        <div class="form-row">
            <label for="adress_input">Your address for your command </label>
            <input v-model="adress" type="text" id="adress_input" name="adress_input" required />
        </div>
        <div class="form-row">
            <label for="quantity_input">Quantity requested for your command</label>
            <input v-model="quantity" type="number" id="quantity_input" name="quantity_input" min="1" required />
        </div>
                <div>
                    <button v-if="!formMessage.startsWith('Order created successfully')" type="submit">Submit the request</button>
                </div>
                <p v-if="formMessage" style="margin-top: 10px; font-weight: bold;">{{ formMessage }}</p>
        </form>
  </div>

</template>

<style scoped>
    .warning-box {
        background-color: #ffe5e5;
        border: 2px solid #b30000;
        color: #b30000;
        padding: 20px;
        border-radius: 10px;
        text-align: center;
        margin: 20px auto;
        max-width: 600px;
    }
</style>