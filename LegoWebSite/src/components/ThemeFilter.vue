<script setup>
import {ref } from 'vue'
    import { legoAvailable } from '@/legoBDD.js'
    const currentTheme = ref('All Legos')

    const legos = defineProps({
        currentTheme: {
        type: String,
        required: true
        }
    })

    //to prevent the change
    const emit = defineEmits(['update:currentTheme'])

    // Array to do a loop 
    const themes = ['Pokemon', 'Star Wars', 'Harry Potter', 'Marvel', 'Disney', 'Lords of the ring', 'All Legos']

    // Compute the number of each category 
    function getCount(theme) {
        if (theme === 'All Legos') return legoAvailable.value.length
        return legoAvailable.value.filter(lego => lego.theme === theme).length
    }

    function selectTheme(theme) {
        currentTheme.value = theme
        emit('update:currentTheme', theme)
    }

</script>

<template>
    <div class="filter-bar">
      <button v-for="theme in themes" :key="theme" :class="['filter-btn', { active: legos.currentTheme === theme }]" @click="selectTheme(theme)">
    {{ theme }} <span class="count">{{ getCount(theme) }}</span>
      </button>
    </div>
</template>