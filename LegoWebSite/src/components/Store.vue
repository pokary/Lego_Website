<script setup>
    import { computed, ref } from 'vue'
    import BookCard from '../components/LegoCard.vue'
    import ThemeFilter from '../components/ThemeFilter.vue'
    import { legoAvailable } from '@/legoBDD.js'

    // To compute the length 
    const totalLegos = computed(() => props.books.length)

    // "All Books" category
    const currentStatus = ref('All Legos')

    // Compute books to show with the current status
    const filteredLegos = computed(() => {
    if (currentStatus.value === 'All Legos') {
      return props.books
    }
    return props.books.filter(lego => book.status === currentStatus.value)
    })
</script>

<template>
  <div>
    
    <div>
      <h1>Lego : an open world</h1>
      <span>Showing {{ filteredLegos.length}} of {{ totalLegos }} legos</span>
    </div>

     <ThemeFilter 
      :books="books" 
      :currentStatus="currentStatus"
      @update:currentStatus="(val) => currentStatus = val"
    />
    <div v-if="filteredLegos.length === 0">
        <p> No legos with this theme</p>
    </div>

    <div v-if="legos.length === 0">
      <h2>Your shelf is empty.</h2>
      <p>Add your first book to begin your reading journey.</p>
      <router-link to="/add" class="button">Add Book</router-link>
    </div>

    <div v-else class="lego-grid">
      <LegoCard 
        v-for="book in filteredBooks" 
        :key="book.id" 
        :book="book" 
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