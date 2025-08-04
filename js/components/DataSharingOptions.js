function DataSharingOptions({ plants, isOnline, hasActiveSession }) {
    try {
        const handleShareViaWhatsApp = () => {
            const text = plants.map(plant => {
                const date = new Date(plant.timestamp);
                return `Fecha: ${date.toLocaleDateString()}\n` +
                       `Hora: ${date.toLocaleTimeString()}\n` +
                       `Usuario: ${plant.username}\n` +
                       `Ubicación: ${plant.location.latitude}, ${plant.location.longitude}\n` +
                       `Parte: ${plant.plantPart}\n` +
                       `Nombre Científico: ${plant.identification?.scientificName || 'Pendiente'}\n` +
                       `Probabilidad: ${plant.identification ? Math.round(plant.identification.probability * 100) + '%' : 'Pendiente'}\n` +
                       '-------------------';
            }).join('\n');

            const encodedText = encodeURIComponent(text);
            window.open(`https://wa.me/?text=${encodedText}`, '_blank');
        };

        if (!isOnline || hasActiveSession || plants.length === 0) {
            return null;
        }

        return (
            <div className="fixed bottom-4 right-4">
                <button
                    onClick={handleShareViaWhatsApp}
                    className="bg-green-500 text-white rounded-full p-4 shadow-lg hover:bg-green-600"
                >
                    <i className="fab fa-whatsapp text-2xl"></i>
                </button>
            </div>
        );
    } catch (error) {
        console.error('DataSharingOptions component error:', error);
        reportError(error);
        return null;
    }
}
