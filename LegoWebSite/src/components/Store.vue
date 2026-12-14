<script setup>
    import { computed, ref, onMounted } from 'vue'
    import LegoCard from '../components/LegoCard.vue'
    import ThemeFilter from '../components/ThemeFilter.vue'
    
    const props = defineProps({
        userId: {
            type: Number,
            required: true
        }
    })

    const emit = defineEmits(['commandClick'])
    // To compute the length 
    const legoAvailable = ref([])
    const isLoading = ref(true)
//  Fetch the available Lego sets when the component is mounted
    onMounted(async () => {
        try {
            const response = await fetch('http://localhost:3000/api/sets')
            const data = await response.json()
            legoAvailable.value = data 
            
        } catch (error) {
            console.error("Erreur de chargement :", error)
        } finally {
            isLoading.value = false
        }

    })


    const totalLegos = computed(() => legoAvailable.value.length)
    
    // "All Legos" category
    const currentTheme = ref('All Legos')

    // Compute legos to show with the current status
    const filteredLegos = computed(() => {
    if (currentTheme.value === 'All Legos') {
      return legoAvailable.value
    }
    return legoAvailable.value.filter(lego => lego.theme === currentTheme.value)
    })



    console.log('from Store.vue')
    console.log('user id:', props.userId)

</script>

<template>
    <div>
    
    <div>
        <h1>Explore the lastest Lego moments</h1>
        <span>Showing {{ filteredLegos.length}} of {{ totalLegos }} legos</span>
    </div>

    <ThemeFilter v-model:currentTheme="currentTheme" :legos="filteredLegos"/>

    <div v-if="totalLegos === 0">
        <h2>Sorry, we run out of legos!</h2>
        <h2>Come back later!</h2>
    </div>

    <div v-else-if="filteredLegos.length === 0">
        <h2> No legos with this theme</h2>
    </div>

    <div v-else class="lego-grid">
      <LegoCard 
        v-for="legoAvailable in filteredLegos" 
        :key="legoAvailable.id" 
        :lego="legoAvailable" 
        :userId="props.userId"
        @command="emit('commandClick', $event)"
      />
    </div>

  </div>
</template>


<style scoped>
    .lego-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: 1.5rem;
}
</style>