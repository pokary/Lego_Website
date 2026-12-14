export async function checkStock(legoId, legos) {
    if (!legos || !Array.isArray(legos)) return false;

    const lego = legos.find(l => l.id === legoId);
    
    if (!lego) return false;

    
    if (lego.quantity > 0) { //  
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