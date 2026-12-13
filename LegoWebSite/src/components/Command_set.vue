<script setup>
    import { ref, computed, watch, onMounted } from 'vue'

    const props = defineProps({
        userid: {
        type: Number,
        required: true
        }
    })


    const orders = ref([])


</script>

<template>
    <div v-if="props.userid === -1" class="warning-box">
        <h2>⚠️ You are not Log in !</h2>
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