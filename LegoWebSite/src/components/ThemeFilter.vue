<script setup>

const props = defineProps({
    currentTheme: {
        type: String,
        required: true
    }, 

    legos: {
        type: Array,
        required: true
    }
})

const emit = defineEmits(['update:currentTheme'])

const themes = ['Pokemon', 'Star Wars', 'Harry Potter', 'Technic', 'Botanical Collection', 'Lords of the ring', 'Ideas', 'Friends', 'Duplo', 'Ninjago', 'pieces', 'All Legos']

// Function to get the count of legos for a specific theme
function getCount(theme) {
    if (theme === 'All Legos') return props.legos.length
    return props.legos.filter(lego => lego.theme === theme).length
}
// Function to handle theme selection
function selectTheme(event) {
    const theme = event.target.value
    emit('update:currentTheme', theme)
}
</script>

<template>
    <div class="filter-bar">
        
        <select 
            class="theme-select" 
            :value="currentTheme" 
            @change="selectTheme"
        >
            <option 
                v-for="theme in themes" 
                :key="theme" 
                :value="theme"
            >
                {{ theme }} ({{ getCount(theme) }})
            </option>
        </select>
    </div>
</template>

<style scoped>
.filter-bar {
    margin: 20px 0;
    display: flex;
    justify-content: flex-end;
}

.theme-select {
    padding: 10px 20px;
    font-size: 16px;
    font-family: inherit;
    font-weight: 600;
    color: #333;
    background-color: white;
    border: 2px solid #b30000;
    border-radius: 25px;
    cursor: pointer;
    outline: none;
    transition: border-color 0.3s ease;
    background-repeat: no-repeat;
    background-position: right 15px center;
    background-size: 1em;
    
}

.theme-select:focus {
    border-color: #8a0000;
}

.theme-select option {
    font-weight: normal;
    color: #333;
    background: white;
}
</style>