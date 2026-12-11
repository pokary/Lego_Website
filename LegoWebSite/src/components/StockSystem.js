import { ref, onMounted } from 'vue'

const legoAvailable = ref([])
    const isLoading = ref(true)

    onMounted(async () => {
        try {
            const response = await fetch('http://localhost:3000/api/sets')
            const data = await response.json()
            legoAvailable.value = data // On remplit notre ref
            
        } catch (error) {
            console.error("Erreur de chargement :", error)
        } finally {
            isLoading.value = false
        }

    })



export function checkStock(legoId) {
        for (const lego of legoAvailable.value) {
            if (lego.id === legoId) {
                if (lego.stock <= 0) {
                    return false; // Stock is empty
                } else {
                    return true; // Stock is available
                }
            }
        }
        //crée une ligne dans la bdd de request à la factory 
    }