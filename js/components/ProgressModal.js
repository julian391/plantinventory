function ProgressModal({ progress, currentPlant, totalPlants, onClose }) {
    try {
        const [currentStep, setCurrentStep] = React.useState('Preparando...');

        React.useEffect(() => {
            if (progress > 0 && progress < 25) {
                setCurrentStep('Procesando imagen...');
            } else if (progress >= 25 && progress < 50) {
                setCurrentStep('Enviando a PlantNet API...');
            } else if (progress >= 50 && progress < 75) {
                setCurrentStep('Analizando características...');
            } else if (progress >= 75 && progress < 100) {
                setCurrentStep('Guardando identificación...');
            } else if (progress >= 100) {
                setCurrentStep('¡Proceso completado!');
            }
        }, [progress]);

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-lg p-6 max-w-md w-full">
                    <div className="text-center">
                        <h3 className="text-xl font-bold mb-4">Identificando Plantas</h3>
                        
                        <div className="mb-4">
                            <div className="text-4xl mb-2">🔍</div>
                            <p className="text-lg">
                                Planta {currentPlant} de {totalPlants}
                            </p>
                        </div>

                        <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
                            <div 
                                className="bg-green-600 h-4 rounded-full transition-all duration-500"
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>

                        <p className="text-sm text-gray-600 mb-4">
                            {Math.round(progress)}% completado
                        </p>

                        <div className="bg-gray-50 p-3 rounded mb-4">
                            <p className="text-sm font-medium">{currentStep}</p>
                        </div>

                        {progress >= 100 && (
                            <button
                                onClick={onClose}
                                className="mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                            >
                                Cerrar
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    } catch (error) {
        console.error('ProgressModal component error:', error);
        reportError(error);
        return null;
    }
}
