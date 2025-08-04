function Footer() {
    try {
        const handleOpenManual = () => {
            // Simple alert with manual instructions instead of complex HTML generation
            alert(
                '📖 MANUAL DE USUARIO\n\n' +
                '🚀 INICIO RÁPIDO:\n' +
                '1. Ingrese su nombre de usuario\n' +
                '2. Permita acceso a cámara y ubicación\n' +
                '3. Capture fotos de plantas\n' +
                '4. Seleccione parte de la planta\n' +
                '5. Guarde el registro\n\n' +
                '📷 CAPTURA DE FOTOS:\n' +
                '• Use buena iluminación natural\n' +
                '• Enfoque una sola planta\n' +
                '• Capture detalles claros\n' +
                '• Evite fotos borrosas\n\n' +
                '🔍 IDENTIFICACIÓN:\n' +
                '• Requiere conexión a internet\n' +
                '• Usa IA de PlantNet\n' +
                '• Automática cuando está en línea\n\n' +
                '💾 ALMACENAMIENTO:\n' +
                '• Se guarda localmente\n' +
                '• Sincroniza automáticamente\n' +
                '• Puede exportar a Excel\n\n' +
                '📧 CONTACTO DESARROLLADOR:\n' +
                'Ing. Julián Libardo Alvarez\n' +
                'Email: jlalvarez@unicauca.edu.co\n' +
                'WhatsApp: +57 313 516 5783\n' +
                'Fundación Soliner'
            );
        };

        return (
            <div data-name="footer" className="bg-gray-50 border-t border-gray-200 p-4 mt-8">
                <div className="text-center space-y-3">
                    <button
                        onClick={handleOpenManual}
                        className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        📖 Manual de Usuario
                    </button>
                    
                    <div className="text-xs text-gray-500">
                        <p>📧 jlalvarez@unicauca.edu.co | 📱 +57 313 516 5783</p>
                    </div>
                </div>
            </div>
        );
    } catch (error) {
        console.error('Footer component error:', error);
        reportError(error);
        return null;
    }
}
