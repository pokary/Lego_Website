<script setup>
    import { ref } from 'vue';
    import { legoAvailable } from '@/legoBDD.js'
    //to prevent the change
    const emit = defineEmits(['update:currentStatus'])
    const currentTheme = ref('All Legos')

    // Array to do a loop 
    const themes = ['Pokemon', 'Star Wars', 'Harry Potter', 'Marvel', 'Disney', 'All Legos']

    // Compute the number of each category 
    function getCount(theme) {
        if (theme === 'All Legos') return legoAvailable.value.length
        return legoAvailable.value.filter(lego => lego.theme === theme).length
    }

    function selectTheme(theme) {
        currentTheme.value = theme
        emit('update:currentStatus', theme)
    }

</script>

<template>
    <div class="filter-bar">
      <button v-for="theme in themes" :key="theme" :class="['filter-btn', { active: currentTheme === theme }]" @click="selectTheme(theme)">
    {{ theme }} <span class="count">{{ getCount(theme) }}</span>
      </button>
    </div>
</template>