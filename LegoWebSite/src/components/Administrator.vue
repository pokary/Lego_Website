<script setup>

    import { ref, onMounted } from 'vue'
    import { checkStock } from '../components/StockSystem.js'

    const deliveries = ref([
        { id: 1, customerId: 101, legoId: 1, quantity: 2, status: 'Shipped' },
        { id: 1, customerId: 101, legoId: 4, quantity: 1, status: 'Shipped' },
        { id: 2, customerId: 102, legoId: 2, quantity: 1, status: 'Ready for Shipment' },
        { id: 3, customerId: 103, legoId: 3, quantity: 3, status: 'Delivered' }
    ])

    /*
     onMounted(async () => {
        try {
            const response = await fetch('http://localhost:3000/api/commands')
            const data = await response.json()
            deliveries.value = data // On remplit notre ref
            
        } catch (error) {
            console.error("Erreur de chargement :", error)
        } finally {
            isLoading.value = false
        }

    })         */ 

    function shipped(legoId) {
        deliveries.value = deliveries.value.map(delivery => {
            if (delivery.legoId === legoId && delivery.status === 'Ready for Shipment') {
                return { ...delivery, status: 'Shipped' }
            }
            return delivery
        })
        console.log('Order marked as shipped');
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
                <tr v-for="delivery in deliveries" :key="delivery.id">
                    <td>{{ delivery.id }}</td>
                    <td>{{ delivery.customerId }}</td>
                    <td>{{ delivery.legoId }}</td>
                    <td>{{ delivery.quantity }}</td>
                    <td v-if="delivery.status != 'Ready for Shipment'">
                        {{ delivery.status }}
                    </td>
                    <td v-else>
                        {{ delivery.status }}
                        <button @click="shipped(delivery.legoId)" > Shipment </button> 
                        <p v-if="!checkStock(delivery.legoId)" id="low-stock">The stock for this Lego set is low ! Request for stock system sent.</p>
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