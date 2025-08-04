function UserManual() {
    try {
        const manualContent = [
            {
                title: '🚀 Inicio Rápido',
                text: '1. Ingrese su nombre de usuario\n2. Permita acceso a la cámara y ubicación\n3. Capture fotos de plantas\n4. Seleccione la parte de la planta fotografiada\n5. Guarde el registro'
            },
            {
                title: '📷 Captura de Fotos',
                text: 'Para mejores resultados:\n• Use buena iluminación natural\n• Enfoque una sola planta\n• Capture detalles claros de hojas, flores o frutos\n• Evite fotos borrosas o muy oscuras'
            },
            {
                title: '🔍 Identificación',
                text: 'La identificación automática:\n• Requiere conexión a internet\n• Usa inteligencia artificial de PlantNet\n• Proporciona nombre científico y probabilidad\n• Se ejecuta automáticamente cuando está en línea'
            },
            {
                title: '💾 Almacenamiento',
                text: 'Sus datos se guardan:\n• Localmente en su dispositivo\n• En la base de datos general (solo plantas identificadas)\n• De forma automática y segura\n• Puede descargar copias de la base general'
            },
            {
                title: '📊 Exportación',
                text: 'Opciones disponibles:\n• Exportar sus datos a Excel\n• Descargar base de datos general\n• Comprimir imágenes para ahorrar espacio\n• Ver estadísticas de uso'
            }
        ];

        return (
            <div data-name="user-manual" className="min-h-screen bg-gray-100">
                <div className="bg-green-600 text-white p-4">
                    <h1 className="text-xl font-bold text-center">Manual de Usuario</h1>
                </div>

                <div className="container mx-auto px-4 py-4">
                    <div className="bg-white rounded-lg shadow p-4">
                        <h2 className="text-lg font-bold mb-4">📖 Guía de Uso</h2>
                        
                        <div className="space-y-4">
                            {manualContent.map((section, index) => (
                                <div key={index} className="border-l-4 border-green-500 pl-4">
                                    <h3 className="font-semibold text-green-700 mb-2">
                                        {section.title}
                                    </h3>
                                    <p className="text-gray-700 whitespace-pre-line text-sm">
                                        {section.text}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={() => window.close()}
                        className="w-full mt-4 bg-gray-600 text-white px-4 py-3 rounded-lg"
                    >
                        ← Cerrar Manual
                    </button>
                </div>
            </div>
        );
    } catch (error) {
        console.error('UserManual component error:', error);
        reportError(error);
        return null;
    }
}
