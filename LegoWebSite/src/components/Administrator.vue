<script setup>

import { ref, onMounted } from 'vue'
import { checkStock } from '../components/StockSystem.js'


const deliveries = ref([])
const isLoading = ref(true)
const factory = ref([])

const newLegoId = ref('')
const newQuantity = ref('')
const formMessage = ref('')

async function fetchFactoryRequests() {
    try {
        const response = await fetch('http://localhost:3000/api/factory-requests')
        if (response.ok) {
            factory.value = await response.json()
        }
    } catch (error) {
        console.error("Erreur de chargement de la factory:", error)
    }
}

async function fetchDeliveries() {
    try {
        const response = await fetch('http://localhost:3000/api/orders')
        if (response.ok) {
            deliveries.value = await response.json()
        }
    } catch (error) {
        console.error("Erreur de chargement des commandes:", error)
    }
}

onMounted(async () => {
    await Promise.all([fetchFactoryRequests(), fetchDeliveries()])
    isLoading.value = false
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

async function submitForm() {
    formMessage.value = ''

    if (!newLegoId.value || !newQuantity.value) {
        formMessage.value = 'Veuillez remplir tous les champs.'
        return
    }

    try {
        const response = await fetch('http://localhost:3000/api/factory-requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_set: Number(newLegoId.value),
                quantity: Number(newQuantity.value)
            })
        })

        if (response.ok) {
            await fetchFactoryRequests()
            newLegoId.value = ''
            newQuantity.value = ''
            formMessage.value = 'Demande envoyée à l’usine avec succès !'
        } else {
            formMessage.value = 'Erreur : ID de set introuvable ou invalide.'
        }
    } catch (error) {
        console.error("Erreur lors de l'envoi à l'usine :", error)
        formMessage.value = 'Erreur de connexion au serveur.'
    }
}

async function receiveCommand(IdRequest) {
    try {
        const response = await fetch(`http://localhost:3000/api/factory-requests/${IdRequest}`, {
            method: 'DELETE'
        })

        if (response.ok) {
            // On retire la ligne de l'affichage sans recharger la page
            factory.value = factory.value.filter(req => req.id_request !== IdRequest)
            console.log("Command ok")
        }
    } catch (error) {
        console.error("Erreur :", error)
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
                        <p v-if="checkStock(delivery.id_set)" id="low-stock">The stock for this Lego set is low ! Request for stock system sent.</p>
                    </td>
                    <td v-else-if ="delivery.status == 'Cancelled'">
                        {{ delivery.status }} <button @click="deleteOrder(delivery.id_order)" > Delete </button>
                    </td>
                    <td v-else>
                        {{ delivery.status }}
                    </td>
                </tr>
            </tbody>
        </table> <br>

        <div id="form-container">
            <div id="form-header">
                <h1> Form for extra request to the factory </h1> <br>
                <p> If you need extra stock for you store, in case of an event, please fill this form one month before the date of the event with the quantity and sets required</p> <br>
            </div>

            <form @submit.prevent="submitForm">
                <div class="form-row">
                    <label for="id_product">Id of the request product</label>
                    <input v-model.number="newLegoId" type="number" id="id_product" name="id_product" min="1" required />
                </div>
                <div class="form-row">
                    <label for="nb_product">Quantity requested for this lego</label>
                    <input v-model.number="newQuantity" type="number" id="nb_product" name="nb_product" min="1" required />
                </div>
                <div>
                    <button type="submit">Submit the request</button>
                </div>
                <p v-if="formMessage" style="margin-top: 10px; font-weight: bold;">{{ formMessage }}</p>
            </form>
        </div>

        <h2> Here is the command to the factory already executed :</h2>
        <table>
            <thead>
                <tr>
                    <th>Request ID</th>
                    <th>Lego ID</th>
                    <th>Quantity</th>
                    <th>Set name</th>
                    <th>Status</th>                    
                </tr>
            </thead>
            <tbody>
                <tr v-for="request in factory" :key="request.id_request">
                    <td>{{ request.id_request }}</td>
                    <td>{{ request.id_set }}</td>
                    <td>{{ request.quantity }}</td>
                    <td> {{ request.set_name }}</td>
                    <td v-if="request.status == 'Delivered'"> 
                        {{ request.status }} <button @click="receiveCommand(request.id_request)"> Command received at the store </button>
                    </td>
                    <td v-else>{{ request.status }}</td>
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

    .form-row {
        display: flex;
        flex-direction: column;
        gap: 20px;
        margin-bottom: 20px;
        width: 100%;
    }
    .form-row > * {
        flex: 1;
        min-width: 0; 
    }

    .form-header {
    margin-bottom: 30px;
    }

    #form-container {
        max-width: 800px;
        margin: 0 auto;
        padding: 40px 20px;
        background: #dfdddd;
        border-radius: 20px;
    }
    input {
        padding: 0.7rem 1rem;
        font-family: inherit;
        font-size: 0.95rem;
        color: var(--text-dark);
        background: var(--white);
        border: 1.5px solid var(--border);
        border-radius: 10px;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
        box-sizing: border-box;
        width: 100%; 
    }
</style>