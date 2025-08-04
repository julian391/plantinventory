function InventoryCatalog() {
    try {
        const [plants, setPlants] = React.useState([]);
        const [loading, setLoading] = React.useState(true);
        const [selectedPlant, setSelectedPlant] = React.useState(null);
        const [filterBy, setFilterBy] = React.useState('all');
        const [showAddName, setShowAddName] = React.useState(false);
        const [newCommonName, setNewCommonName] = React.useState('');
        const [saving, setSaving] = React.useState(false);

        React.useEffect(() => {
            loadPlants();
        }, []);

        const loadPlants = async () => {
            try {
                const allPlants = await getPlantRecords();
                const session = getActiveSession();
                
                // Filter by current user if session exists
                const userPlants = session ? 
                    allPlants.filter(p => p.username === session.username) : 
                    allPlants;
                
                setPlants(userPlants);
            } catch (error) {
                console.error('Error loading plants:', error);
            } finally {
                setLoading(false);
            }
        };

        const getFilteredPlants = () => {
            switch (filterBy) {
                case 'identified':
                    return plants.filter(p => p.identification);
                case 'pending':
                    return plants.filter(p => !p.identification);
                default:
                    return plants;
            }
        };

        const getDisplayNames = (identification) => {
            if (identification?.spanishNames && identification.spanishNames.length > 0) {
                return identification.spanishNames.join(', ');
            }
            if (identification?.commonNames && identification.commonNames.length > 0) {
                return identification.commonNames.join(', ');
            }
            return 'No disponible';
        };

        const handleAddCommonName = async () => {
            if (!newCommonName.trim() || !selectedPlant) {
                return;
            }

            setSaving(true);
            try {
                // Update local plant record
                const updatedPlant = {
                    ...selectedPlant,
                    userCommonName: newCommonName.trim()
                };

                await updatePlantRecord(selectedPlant.id, updatedPlant);

                // Save to general database
                const commonNameData = {
                    scientificName: selectedPlant.identification?.scientificName,
                    userCommonName: newCommonName.trim(),
                    username: selectedPlant.username,
                    location: selectedPlant.location,
                    timestamp: new Date().toISOString(),
                    deviceId: getDeviceId(),
                    plantId: selectedPlant.id
                };

                await trickleCreateObject('user-common-names', commonNameData);

                // Update local state
                const updatedPlants = plants.map(p => 
                    p.id === selectedPlant.id ? updatedPlant : p
                );
                setPlants(updatedPlants);
                setSelectedPlant(updatedPlant);
                setNewCommonName('');
                setShowAddName(false);

            } catch (error) {
                console.error('Error saving common name:', error);
                alert('Error al guardar el nombre común');
            } finally {
                setSaving(false);
            }
        };

        const filteredPlants = getFilteredPlants();

        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-green-600 text-white p-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-xl font-bold">📋 Mi Inventario Personal</h1>
                        <button
                            onClick={() => window.close()}
                            className="bg-green-700 px-4 py-2 rounded hover:bg-green-800"
                        >
                            ✕ Cerrar
                        </button>
                    </div>
                </div>

                <div className="container mx-auto px-4 py-6">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex space-x-2">
                            <button
                                onClick={() => setFilterBy('all')}
                                className={`px-4 py-2 rounded ${
                                    filterBy === 'all' ? 'bg-green-600 text-white' : 'bg-white text-gray-700'
                                }`}
                            >
                                Todas ({plants.length})
                            </button>
                            <button
                                onClick={() => setFilterBy('identified')}
                                className={`px-4 py-2 rounded ${
                                    filterBy === 'identified' ? 'bg-green-600 text-white' : 'bg-white text-gray-700'
                                }`}
                            >
                                Identificadas ({plants.filter(p => p.identification).length})
                            </button>
                            <button
                                onClick={() => setFilterBy('pending')}
                                className={`px-4 py-2 rounded ${
                                    filterBy === 'pending' ? 'bg-green-600 text-white' : 'bg-white text-gray-700'
                                }`}
                            >
                                Pendientes ({plants.filter(p => !p.identification).length})
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-8">
                            <p className="text-gray-600">Cargando inventario...</p>
                        </div>
                    ) : filteredPlants.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-gray-600">No hay plantas en esta categoría</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {filteredPlants.map((plant, index) => (
                                <div
                                    key={index}
                                    className="plant-card bg-white rounded-lg shadow-sm overflow-hidden cursor-pointer"
                                    onClick={() => setSelectedPlant(plant)}
                                >
                                    <img
                                        src={plant.photo}
                                        alt={`Planta ${index + 1}`}
                                        className="plant-image w-full h-32"
                                    />
                                    <div className="p-3">
                                        {plant.identification ? (
                                            <div>
                                                <p className="font-medium text-sm text-green-800 mb-1">
                                                    {plant.identification.scientificName}
                                                </p>
                                                <p className="text-xs text-gray-600 mb-1">
                                                    {getDisplayNames(plant.identification)}
                                                </p>
                                                {plant.userCommonName && (
                                                    <p className="text-xs text-blue-600 mb-1">
                                                        📍 {plant.userCommonName}
                                                    </p>
                                                )}
                                                <p className="text-xs text-green-600">
                                                    {Math.round(plant.identification.probability * 100)}% certeza
                                                </p>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="text-sm text-gray-600 mb-1">Sin identificar</p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(plant.timestamp).toLocaleDateString()}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {selectedPlant && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold">Detalles de la Planta</h3>
                                    <button
                                        onClick={() => setSelectedPlant(null)}
                                        className="text-gray-500 hover:text-gray-700"
                                    >
                                        ✕
                                    </button>
                                </div>
                                
                                <img
                                    src={selectedPlant.photo}
                                    alt="Planta seleccionada"
                                    className="w-full h-64 object-cover rounded-lg mb-4"
                                />
                                
                                {selectedPlant.identification ? (
                                    <div className="space-y-2">
                                        <div>
                                            <p className="font-semibold text-green-800">
                                                {selectedPlant.identification.scientificName}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {selectedPlant.identification.scientificNameWithAuthor}
                                            </p>
                                        </div>
                                        
                                        <div>
                                            <p className="font-medium">Nombres comunes:</p>
                                            <p className="text-sm text-gray-600">
                                                {getDisplayNames(selectedPlant.identification)}
                                            </p>
                                        </div>
                                        
                                        <div>
                                            <p className="font-medium">Familia:</p>
                                            <p className="text-sm text-gray-600">
                                                {selectedPlant.identification.family}
                                            </p>
                                        </div>
                                        
                                        <div>
                                            <p className="font-medium">Probabilidad:</p>
                                            <p className="text-sm text-green-600">
                                                {Math.round(selectedPlant.identification.probability * 100)}%
                                            </p>
                                        </div>

                                        {selectedPlant.userCommonName && (
                                            <div>
                                                <p className="font-medium">Nombre común local:</p>
                                                <p className="text-sm text-blue-600">
                                                    {selectedPlant.userCommonName}
                                                </p>
                                            </div>
                                        )}

                                        {!showAddName ? (
                                            <button
                                                onClick={() => setShowAddName(true)}
                                                className="w-full mt-3 bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                                            >
                                                {selectedPlant.userCommonName ? 'Editar nombre común' : '+ Agregar nombre común local'}
                                            </button>
                                        ) : (
                                            <div className="mt-3 space-y-2">
                                                <input
                                                    type="text"
                                                    value={newCommonName}
                                                    onChange={(e) => setNewCommonName(e.target.value)}
                                                    placeholder="Nombre común en su región"
                                                    className="w-full p-2 border rounded text-sm"
                                                    autoFocus
                                                />
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={handleAddCommonName}
                                                        disabled={saving || !newCommonName.trim()}
                                                        className="flex-1 bg-green-600 text-white px-3 py-2 rounded text-sm disabled:bg-gray-400"
                                                    >
                                                        {saving ? 'Guardando...' : 'Guardar'}
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setShowAddName(false);
                                                            setNewCommonName('');
                                                        }}
                                                        className="flex-1 bg-gray-500 text-white px-3 py-2 rounded text-sm"
                                                    >
                                                        Cancelar
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center py-4">
                                        <p className="text-gray-600">Esta planta aún no ha sido identificada</p>
                                    </div>
                                )}
                                
                                <div className="mt-4 pt-4 border-t">
                                    <p className="text-sm text-gray-500">
                                        Registrada: {new Date(selectedPlant.timestamp).toLocaleString()}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Por: {selectedPlant.username}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    } catch (error) {
        console.error('InventoryCatalog component error:', error);
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-red-500">Error al cargar el inventario</p>
            </div>
        );
    }
}