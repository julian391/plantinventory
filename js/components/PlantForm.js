function PlantForm({ onSubmit }) {
    try {
        const [photo, setPhoto] = React.useState(null);
        const [location, setLocation] = React.useState(null);
        const [loading, setLoading] = React.useState(false);
        const [error, setError] = React.useState(null);
        const [plantPart, setPlantPart] = React.useState('');

        // Use exact PlantNet API organ names
        const plantParts = [
            { value: 'leaf', label: 'Hojas' },
            { value: 'flower', label: 'Flores' },
            { value: 'bark', label: 'Corteza/Tallo' },
            { value: 'fruit', label: 'Fruto' },
            { value: 'habit', label: 'Hábito general' }
        ];

        React.useEffect(() => {
            getLocationData();
        }, []);

        const handlePhotoCapture = async (photoData) => {
            try {
                const processedImage = await compressAndValidateImage(photoData);
                setPhoto(processedImage);
            } catch (err) {
                setError('Error al procesar la imagen: ' + err.message);
                console.error('Error processing captured photo:', err);
            }
        };

        const getLocationData = async () => {
            try {
                const position = await getLocation();
                setLocation(position);
            } catch (err) {
                setError('Error al obtener la ubicación GPS');
                console.error('Error getting location:', err);
            }
        };

        const handleSubmit = async (e) => {
            e.preventDefault();
            if (!photo || !location || !plantPart) {
                setError('Se requiere foto, ubicación y tipo de parte de la planta');
                return;
            }

            setLoading(true);
            try {
                const plantData = {
                    photo,
                    location,
                    plantPart,
                    timestamp: new Date().toISOString(),
                    identification: null
                };
                await onSubmit(plantData);
                setPhoto(null);
                setPlantPart('');
                setError(null);
            } catch (err) {
                setError('Error al guardar el registro: ' + err.message);
                console.error('Error saving plant record:', err);
            } finally {
                setLoading(false);
            }
        };

        return (
            <div data-name="plant-form" className="p-4">
                {!photo ? (
                    <div className="mb-4">
                        <Camera onCapture={handlePhotoCapture} />
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="relative">
                            <img
                                src={photo}
                                alt="Captured plant"
                                className="w-full h-64 object-cover rounded-lg"
                            />
                            <button
                                onClick={() => setPhoto(null)}
                                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Seleccione la parte de la planta
                            </label>
                            <select
                                value={plantPart}
                                onChange={(e) => setPlantPart(e.target.value)}
                                className="w-full p-3 border rounded-md text-lg"
                                required
                            >
                                <option value="">Seleccione una opción</option>
                                {plantParts.map(part => (
                                    <option key={part.value} value={part.value}>
                                        {part.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={loading || !location || !plantPart}
                            className="w-full bg-green-600 text-white px-6 py-4 rounded-lg disabled:bg-gray-400 text-lg font-medium"
                        >
                            {loading ? '💾 Guardando...' : '📝 GUARDAR REGISTRO'}
                        </button>
                    </div>
                )}
                
                {error && (
                    <div className="text-red-500 text-center mt-4 p-3 bg-red-50 rounded-lg">
                        {error}
                    </div>
                )}
                
                {!photo && (
                    <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-4">
                        <p className="text-blue-800 text-sm text-center">
                            📸 Toque el botón de la cámara para capturar una imagen de la planta
                        </p>
                    </div>
                )}
            </div>
        );
    } catch (error) {
        console.error('PlantForm component error:', error);
        reportError(error);
        return null;
    }
}
