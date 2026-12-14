export async function checkStock(legoId, legos) {       // function of the Stock System 
    if (!legos || !Array.isArray(legos)) return false;

    //search if the lego exists
    const lego = legos.find(l => l.id === legoId);
    
    if (!lego) return false;

    
    if (lego.quantity > 0) { //  
        return true;
    }
    // request to the factory
    try {
        await fetch('http://localhost:3000/api/factory', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ legoId: legoId })
        });
    } catch (error) {
        console.error("Erreur lors de l'envoi à l'usine :", error);
    }

    return false;
}