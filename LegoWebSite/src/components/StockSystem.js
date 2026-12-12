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

export async function checkStock(legoId, legoAvailable) {
    const lego = legoAvailable.find(l => l.id === legoId);
    
    if (!lego) return false;

    if (lego.stock > 0) {
        return true;
    }

    try {
        await fetch('http://localhost:3000/api/factory', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ legoId: legoId })
        });
        console.log(`Demande envoyée à l'usine pour le Lego ${legoId}`);
    } catch (error) {
        console.error("Erreur lors de l'envoi à l'usine :", error);
    }

    return false;
}


