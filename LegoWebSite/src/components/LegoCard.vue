<script setup>
    import { computed, defineEmits } from 'vue'
// Define the props that the component will receive
    const props =  defineProps({
        lego: {
            type: Object,
            required: true
        },
        userId: Number,
    })



    const emit = defineEmits(['command'])

    // Function to cut at 100 characters
    const notesPreview = computed(() => {
        if (!props.lego.description) return "No description available."
        if (props.lego.description.length > 100) {
        return props.lego.description.substring(0, 100) + "..."
        }
        return props.lego.description
    })

    const isOnStock = computed(() => {
        return props.lego.quantity > 0
    })


    console.log('from LegoCard.vue')
    console.log('lego id:', props.lego.id)
    console.log('user id:', props.userId)
</script>


<template>
    <div class="lego-card">
        <div class="lego-card-header">
            <span class="direction"> {{props.lego.theme}}</span>
            <h2> {{props.lego.name}} </h2>
        </div>
        <div class="lego-card-body">
            <p><strong>Price :</strong> {{props.lego.price?.toFixed(2)}} €</p>
            <p><strong>Number of pieces :</strong> {{props.lego.nbPieces}}</p>
            <p><strong>Description :</strong> {{notesPreview}}</p>
            <p v-if="isOnStock"><strong>In stock :</strong> {{props.lego.quantity}}</p>
            <p v-else style="color: red;"><strong>Out of stock</strong></p>
           <router-link 
    class="button" 
    :to="{ path: `/command/${props.lego.id}`, query: { productId: props.lego.id, userId: props.userId } }" 
    @click="emit('command', props.lego.id)">
    Command now</router-link>
        </div>
    </div>
</template>


<style scoped>
    .lego-card {
        background: white;
        border: 1px solid rgba(5, 84, 174, 0.12);
        border-radius: 22px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        transition: box-shadow 0.25s, transform 0.25s;
        margin: 10px;
    }
    .lego-card-header {
        padding: 1.8rem 2rem 1.5rem;
        font-size: large;
        background-color: white;
    }
    .lego-card-body {
        padding: 1.8rem 2rem;
        flex: 1;
        display: flex;
        flex-direction: column; 
        gap: 1.2rem;
        font-size: large;
        margin: 20px;
    }
    .lego-card-body p {
        font-size: large;
        line-height: 1.75;
    }
    .direction {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #cf1e1e;
        margin-bottom: 0.4rem;
        display: block;
    }


.lego-card:hover {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    transform: translateY(-5px);
}

.button:hover{
    background-color: #0056b3;
    color: white;
}

.button {
    display: inline-flex;
    align-items: center;
    justify-content: center; 
    font-family: inherit;
    font-weight: 600;
    letter-spacing: 0.02em;
    border: 2px solid var(--border);
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(5, 84, 174, 0.25);
    height: auto;     
    min-height: 45px;  
    width: fit-content; 
    margin: 30px; 
    padding: 0.6rem 1.8rem;
    font-size: 16px;
    text-decoration: none; 
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    background-color: #ffffff;
    color:rgb(0, 0, 0);
    border-radius: 999px;
}
</style>