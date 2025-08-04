function SessionEndDialog({ onIdentifyAll, onClose, isOnline }) {
    try {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg p-6 max-w-md w-full">
                    <h3 className="text-xl font-bold mb-4">Sesión Finalizada</h3>
                    <p className="mb-4">¿Desea identificar las plantas registradas ahora?</p>
                    <div className="space-y-3">
                        {isOnline ? (
                            <button
                                onClick={onIdentifyAll}
                                className="w-full bg-blue-600 text-white px-4 py-2 rounded"
                            >
                                Identificar Plantas
                            </button>
                        ) : (
                            <p className="text-yellow-600">
                                La identificación de plantas estará disponible cuando tenga conexión a internet
                            </p>
                        )}
                        <button
                            onClick={onClose}
                            className="w-full bg-gray-500 text-white px-4 py-2 rounded"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        );
    } catch (error) {
        console.error('SessionEndDialog component error:', error);
        reportError(error);
        return null;
    }
}
