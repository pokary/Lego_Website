<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const productId = Number(route.query.productId || route.params.id)
const userId = route.query.userId !== undefined ? Number(route.query.userId) : -1

const quantity = ref(1)
const lego = ref(null)
const earnedPoints = ref(0)
const adress = ref('')
const formMessage = ref('')
// Fetch the Lego set details when the component is mounted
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
// Function to handle the form submission
async function handleSubmit() {
  if (!lego.value) return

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
      lego.value.quantity -= quantity.value
      earnedPoints.value = data.earnedPoints

      formMessage.value = `Order created successfully! You earned ${data.earnedPoints} Insiders points. You can go check your orders in the "My Orders" section.`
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
  <div class="command-container">
    <!-- Détails du set Lego récupéré -->
    <div v-if="lego" class="set-card">
      <div class="set-header">
        <h2>{{ lego.name }}</h2>
        <span class="theme-badge">{{ lego.theme }}</span>
      </div>
      <div class="set-details">
        <p><strong>Unit price :</strong> {{ lego.price.toFixed(2) }} €</p>
        <p><strong>In stock :</strong> {{ lego.quantity }} available</p>
      </div>
    </div>

    <!-- Alerte si non connecté -->
    <div v-if="userId === -1" class="warning-box">
      <h2>⚠️ You are not logged in !</h2>
      <p>You have to be connected to command a lego set.</p>
    </div>

    <!-- Formulaire de commande -->
    <div v-else class="form-card">
      <form @submit.prevent="handleSubmit">
        <div class="form-row">
          <label for="adress_input">Your delivery address</label>
          <input
            v-model="adress"
            type="text"
            id="adress_input"
            name="adress_input"
            placeholder="Ex: 12 rue de la Paix, Paris"
            required
          />
        </div>

        <div class="form-row">
          <label for="quantity_input">Quantity requested</label>
          <input
            v-model.number="quantity"
            type="number"
            id="quantity_input"
            name="quantity_input"
            min="1"
            :max="lego?.quantity || 1"
            :disabled="lego?.quantity === 0"
            required
          />
        </div>

        <div class="total-box">
          <span>Total :</span>
          <strong>{{ price.toFixed(2) }} €</strong>
        </div>

        <div class="button-wrapper">
          <button
            v-if="!formMessage.startsWith('Order created successfully')"
            type="submit"
            class="checkout-btn"
            :disabled="!lego || lego.quantity === 0"
          >
            {{ lego?.quantity === 0 ? 'Out of stock' : 'Checkout' }}
          </button>
        </div>

        <p
          v-if="formMessage"
          :class="['form-message', formMessage.startsWith('Order created') ? 'success' : 'error']"
        >
          {{ formMessage }}
        </p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.command-container {
  max-width: 600px;
  margin: 30px auto;
  padding: 0 15px;
  font-family: Arial, sans-serif;
}

.set-card,
.form-card {
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.set-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #f5f5f5;
  padding-bottom: 12px;
  margin-bottom: 12px;
}

.set-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #222;
}

.theme-badge {
  background-color: #ffcf00;
  color: #111;
  font-weight: bold;
  font-size: 0.85rem;
  padding: 5px 12px;
  border-radius: 20px;
}

.set-details {
  display: flex;
  justify-content: space-between;
  color: #555;
  font-size: 1rem;
}

.set-details p {
  margin: 0;
}

.warning-box {
  background-color: #ffe5e5;
  border: 2px solid #b30000;
  color: #b30000;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
}

.form-row {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}

.form-row label {
  font-weight: bold;
  margin-bottom: 6px;
  color: #333;
}

.form-row input {
  padding: 10px 12px;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-size: 1rem;
}

.form-row input:focus {
  outline: none;
  border-color: #006cb7;
}

.total-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #f8f9fa;
  padding: 14px 16px;
  border-radius: 8px;
  font-size: 1.2rem;
  margin: 20px 0;
  color: #111;
}

.button-wrapper {
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: 10px;
}

.checkout-btn {
  display: block;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  margin: 0 auto;
  background-color: #006cb7;
  color: white;
  border: none;
  padding: 12px 20px;
  font-size: 1.1rem;
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.checkout-btn:hover:not(:disabled) {
  background-color: #00528c;
}

.checkout-btn:disabled {
  background-color: #9bbcd4;
  cursor: not-allowed;
}

.form-message {
  margin-top: 15px;
  padding: 12px;
  border-radius: 8px;
  font-weight: bold;
  text-align: center;
}

.form-message.success {
  background-color: #e6f7ed;
  color: #1e7e34;
  border: 1px solid #b7eb8f;
}

.form-message.error {
  background-color: #ffe5e5;
  color: #b30000;
  border: 1px solid #ffa39e;
}
</style>