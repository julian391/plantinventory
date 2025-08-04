function PlantList({ plants }) {
    try {
        if (!plants || plants.length === 0) {
            return (
                <div data-name="empty-list" className="text-center p-4 text-gray-500">
                    No hay registros de plantas
                </div>
            );
        }

        // Show only the last 10 records (most recent first)
        const recentPlants = plants.slice(-10).reverse();

        const getPartIcon = (part) => {
            const iconMap = {
                'leaf': 'fa-leaf',
                'hoja': 'fa-leaf',
                'hojas': 'fa-leaf',
                'flower': 'fa-seedling',
                'flor': 'fa-seedling',
                'flores': 'fa-seedling',
                'bark': 'fa-tree',
                'corteza': 'fa-tree',
                'tallo': 'fa-tree',
                'fruit': 'fa-apple-whole',
                'fruto': 'fa-apple-whole',
                'frutos': 'fa-apple-whole',
                'habit': 'fa-seedling',
                'habito': 'fa-seedling',
                'hábito': 'fa-seedling'
            };
            return iconMap[part] || 'fa-seedling';
        };

        const getPartLabel = (part) => {
            const labels = {
                'leaf': 'Hojas',
                'hoja': 'Hojas',
                'hojas': 'Hojas',
                'flower': 'Flores',
                'flor': 'Flores',
                'flores': 'Flores',
                'bark': 'Corteza/Tallo',
                'corteza': 'Corteza/Tallo',
                'tallo': 'Corteza/Tallo',
                'fruit': 'Fruto',
                'fruto': 'Fruto',
                'frutos': 'Fruto',
                'habit': 'Hábito general',
                'habito': 'Hábito general',
                'hábito': 'Hábito general'
            };
            return labels[part] || part;
        };

        const getDisplayNames = (identification) => {
            // Prioritize Spanish names if available
            if (identification.spanishNames && identification.spanishNames.length > 0) {
                return identification.spanishNames.join(', ');
            }
            // Fallback to common names
            if (identification.commonNames && identification.commonNames.length > 0) {
                return identification.commonNames.join(', ');
            }
            return 'No disponible';
        };

        return (
            <div data-name="plant-list" className="p-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">Últimos Registros</h3>
                    <span className="text-sm text-gray-500">
                        Mostrando {recentPlants.length} de {plants.length}
                    </span>
                </div>
                <div className="space-y-3">
                    {recentPlants.map((plant, index) => (
                        <div
                            key={index}
                            className="border rounded-lg p-3 shadow-sm bg-white flex gap-3"
                        >
                            <img
                                src={plant.photo}
                                alt={`Plant ${index + 1}`}
                                className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                            />
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                    <i className={`fas ${getPartIcon(plant.plantPart)} text-green-600`}></i>
                                    <span className="text-sm font-medium">{getPartLabel(plant.plantPart)}</span>
                                </div>
                                
                                {plant.identification ? (
                                    <div className="bg-green-50 p-2 rounded text-sm">
                                        <p className="font-bold text-green-800">{plant.identification.scientificName}</p>
                                        <p className="text-green-600">{getDisplayNames(plant.identification)}</p>
                                        <p className="text-xs text-green-500">
                                            {Math.round(plant.identification.probability * 100)}% probabilidad
                                        </p>
                                    </div>
                                ) : (
                                    <div className="bg-gray-50 p-2 rounded text-sm">
                                        <p className="text-gray-600 flex items-center">
                                            <span className="mr-1">⏳</span>
                                            Pendiente de identificación
                                        </p>
                                    </div>
                                )}
                                
                                <div className="text-xs text-gray-500">
                                    <p>{new Date(plant.timestamp).toLocaleDateString()}</p>
                                    <p>{plant.username || 'Usuario'}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                {plants.length > 10 && (
                    <div className="text-center mt-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-600">
                            📋 Hay {plants.length - 10} registros más. 
                            Usa la opción de exportar para ver todos los datos.
                        </p>
                    </div>
                )}
                
                <div className="text-center mt-4">
                    <button
                        onClick={() => window.open('inventory.html', '_blank')}
                        className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-medium"
                    >
                        📋 Ver Inventario Completo
                    </button>
                </div>
            </div>
        );
    } catch (error) {
        console.error('PlantList component error:', error);
        reportError(error);
        return null;
    }
}
