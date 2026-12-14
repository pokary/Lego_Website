<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps(['userid'])
const a = computed(() => props.userid * 2)



const orders = ref([])
const isLoading = ref(false)
// Function to fetch orders for a specific user
async function fetchOrders(id) {
  if (!id || id === -1) {
    orders.value = []
    return
  }

  isLoading.value = true
  try {
    const response = await fetch(`http://localhost:3000/api/orders/user/${id}`)
    if (response.ok) {
      orders.value = await response.json()
    } else {
      console.error('Erreur serveur :', response.status)
    }
  } catch (err) {
    console.error('Erreur lors de la récupération des commandes :', err)
  } finally {
    isLoading.value = false
  }
}

// Watch for changes in the userid prop and fetch orders accordingly
watch(() => props.userid, (newId) => {
  fetchOrders(newId)
}, { immediate: true })

// Function to cancel an order
async function cancel(orderId) {
  try {
    const response = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Cancelled' })
    })

    if (response.ok) {
      orders.value = orders.value.map(order =>
        order.id_order === orderId ? { ...order, status: 'Cancelled' } : order
      )
    } else {
      console.error('Erreur lors de l’annulation :', response.status)
    }
  } catch (err) {
    console.error('Erreur lors de l’annulation :', err)
  }
}
</script>

<template>
    <main v-if="props.userid !== -1">


        <table>
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Lego ID</th>
                    <th>set</th>
                    <th>Quantity</th>
                    <th>Adress</th>
                    <th>Status</th>
                    <th>Total Price</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="order in orders" :key="order.id_order">
                    <td>{{ order.id_order }}</td>
                    <td>{{ order.id_set }}</td>
                    <td>{{ order.set_name }}</td>
                    <td>{{ order.quantity }}</td>
                    <td>{{ order.adress }}</td>
                    <td>{{ order.status }}</td>
                    <td>{{ (order.set_price * order.quantity).toFixed(2) }}
                        <button @click="cancel(order.id_order)" v-if="order.status === 'Pending'">Cancel</button>
                    </td>
                </tr>
            </tbody>
        </table>


    </main>
</template>


<style coped>
    tr {
        border: 1px solid #0e0e0e;
    }

    th, td {
        padding: 8px;
        text-align: left;
        border: 1px solid #0e0e0e;
    }

    table {
        width: 100%;
        border-collapse: collapse;
    }
</style>