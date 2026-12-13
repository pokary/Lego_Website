<script setup>
    import { ref, computed, watch, onMounted } from 'vue'
    import { useRoute } from 'vue-router'
const route = useRoute()

const productId = Number(route.query.productId) // ou Number(route.params.id)
const userId = Number(route.query.userId)


console.log('from Command_set.vue')
console.log('productId:', productId)
console.log('userId:', userId)



    const orders = ref([])


</script>

<template>

    <div>lego id : {{ productId }}   user : {{ userId }}    </div>
    <div v-if="userId === -1" class="warning-box">
        <h2>⚠️ You are not logged in !</h2>
        <p>You have to be connected to command a lego set. </p>
  </div>
  <div v-else>
    <form @submit.prevent="submitForm">
        <div class="form-row">
            <label for="id_product">Your address for your command </label>
            <input v-model.number="newLegoId" type="number" id="id_product" name="id_product" min="1" required />
        </div>
        <div class="form-row">
            <label for="nb_product">Quantity requested for your command</label>
            <input v-model.number="newQuantity" type="number" id="nb_product" name="nb_product" min="1" required />
        </div>
                <div>
                    <button type="submit">Submit the request</button>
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