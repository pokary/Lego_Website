<script setup>
    import { computed, ref } from 'vue'
    import LegoCard from '../components/LegoCard.vue'
    import ThemeFilter from '../components/ThemeFilter.vue'
    import { legoAvailable } from '@/legoBDD.js'
    

    // To compute the length 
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

    let isOnStock = false; 
    for (const lego of legoAvailable.value) {
        if (lego.quantity > 0) {
            isOnStock = true; 
        }
    }
</script>

<template>
    <div>
    
    <div>
        <h1>Explore the lastest Lego moments</h1>
        <span>Showing {{ filteredLegos.length}} of {{ totalLegos }} legos</span>
    </div>

    <ThemeFilter v-model:currentTheme="currentTheme"/>


    <div v-if="totalLegos === 0 || isOnStock === false">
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