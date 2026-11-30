<script setup>
    //to prevent the change
    const emit = defineEmits(['update:currentStatus'])

    // Array to do a loop 
    const statuses = ['All Books', 'To Read', 'Reading', 'Finished']

    // Compute the number of each category 
    function getCount(status) {
        if (status === 'All Books') return props.books.length
        return props.books.filter(book => book.status === status).length
    }

    function selectStatus(status) {
        emit('update:currentStatus', status)
    }



</script>

<template>
    <div class="filter-bar">
      <button v-for="status in statuses" :key="status" :class="['filter-btn', { active: currentStatus === status }]" @click="selectStatus(status)">
    {{ status }} <span class="count">{{ getCount(status) }}</span>
      </button>
    </div>
</template>