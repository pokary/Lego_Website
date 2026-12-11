<script setup>

import { ref, onMounted } from 'vue'
import { checkStock } from '../components/StockSystem.js'



const deliveries = ref([])
const isLoading = ref(true)


    onMounted(async () => {
        try {
            const response = await fetch('http://localhost:3000/api/orders')
            const data = await response.json()
            deliveries.value = data 
            
        } catch (error) {
            console.error("Erreur de chargement :", error)
        } finally {
            isLoading.value = false
        }

    })

async function shipped(orderId) {
        try {
            const response = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'Shipped' })
            })

            if (response.ok) {
                deliveries.value = deliveries.value.map(delivery => {
                    if (delivery.id_order === orderId) {
                        return { ...delivery, status: 'Shipped' }
                    }
                    return delivery
                })
                console.log('Order marked as shipped')
            }
        } catch (error) {
            console.error('Erreur lors de la mise à jour :', error)
        }
    }


    async function deleteOrder(orderId) {
    try {
        const response = await fetch(`http://localhost:3000/api/orders/${orderId}`, {
            method: 'DELETE'
        })

        if (response.ok) {
            deliveries.value = deliveries.value.filter(delivery => delivery.id_order !== orderId)
            console.log('Order deleted')
        }
    } catch (error) {
        console.error('Erreur lors de la suppression :', error)
    }
}





</script>
<template>
    <main>
        <h1> Welcome to the Administration page </h1>
        <h2>Here is your deliveries :</h2>

        <table>
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Customer ID</th>
                    <th>Lego ID</th>
                    <th>Quantity</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="delivery in deliveries" :key="delivery.id_order">
                    <td>{{ delivery.id_order }}</td>
                    <td>{{ delivery.id_user }}</td>
                    <td>{{ delivery.id_set }}</td>
                    <td>{{ delivery.quantity }}</td>
                    <td v-if="delivery.status == 'Ready for Shipment'">
                        {{ delivery.status }}
                        <button @click="shipped(delivery.id_order)" > Shipment </button> 
                        <p v-if="!checkStock(delivery.id_set)" id="low-stock">The stock for this Lego set is low ! Request for stock system sent.</p>
                    </td>
                    <td v-else-if ="delivery.status == 'Cancelled'">
                        {{ delivery.status }} <button @click="deleteOrder(delivery.id_order)" > Delete </button>
                    </td>
                    <td v-else>
                        {{ delivery.status }}
                    </td>
                </tr>
            </tbody>
        </table>
    </main>
</template>

<style scoped>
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

    #low-stock {
        color: red;
        font-weight: bold;
    }
</style>