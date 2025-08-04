function DatabaseInfo({ plants, isOnline, onIdentifyAll, identificationProgress, currentPlantCount, hasActiveSession }) {
    try {
        const [dbSize, setDbSize] = React.useState(null);
        const [identifying, setIdentifying] = React.useState(false);
        const [error, setError] = React.useState(null);
        const [showProgress, setShowProgress] = React.useState(false);

        React.useEffect(() => {
            updateDatabaseInfo();
        }, [plants]);

        React.useEffect(() => {
            const isIdentifying = identificationProgress > 0 && identificationProgress < 100;
            setIdentifying(isIdentifying);
            setShowProgress(isIdentifying);
        }, [identificationProgress]);

        const updateDatabaseInfo = async () => {
            try {
                const size = await getDatabaseSize();
                setDbSize(size);
            } catch (err) {
                console.error('Error getting database size:', err);
            }
        };

        const handleIdentifyAll = async () => {
            if (!isOnline) {
                setError('Se requiere conexión a internet para identificar plantas');
                return;
            }

            setError(null);
            setShowProgress(true);
            try {
                await onIdentifyAll();
                await updateDatabaseInfo();
            } catch (err) {
                setError('Error al identificar plantas: ' + err.message);
            } finally {
                setShowProgress(false);
            }
        };

        const unidentifiedCount = plants.filter(p => !p.identification).length;
        const totalCount = plants.length;
        const canIdentify = totalCount > 0 && unidentifiedCount > 0 && isOnline;

        return (
            <div data-name="database-info" className="bg-white shadow rounded-lg p-4 mb-4">
                <h3 className="text-lg font-medium mb-3">Información de la Base de Datos</h3>
                <div className="space-y-2">
                    <p>Tamaño actual: {dbSize ? `${dbSize} MB` : 'Calculando...'}</p>
                    <p>Total de registros: {totalCount}</p>
                    <p>Plantas sin identificar: {unidentifiedCount}</p>
                    
                    {canIdentify && (
                        <button
                            onClick={handleIdentifyAll}
                            disabled={identifying}
                            style={{
                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '18px',
                                padding: '16px 24px',
                                borderRadius: '12px',
                                border: '2px solid #34d399',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                transform: identifying ? 'none' : 'scale(1)',
                                transition: 'all 0.2s',
                                width: '100%',
                                cursor: identifying ? 'not-allowed' : 'pointer',
                                opacity: identifying ? 0.7 : 1
                            }}
                        >
                            {identifying ? '🔍 Identificando plantas...' : '🌿 IDENTIFICAR TODAS LAS PLANTAS'}
                        </button>
                    )}

                    {!isOnline && unidentifiedCount > 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                            <p className="text-yellow-800 text-sm">
                                📶 Conecte a internet para identificar {unidentifiedCount} plantas guardadas
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="text-red-500 text-sm mt-2">{error}</div>
                    )}
                </div>

                {showProgress && (
                    <ProgressModal 
                        progress={identificationProgress}
                        currentPlant={currentPlantCount}
                        totalPlants={unidentifiedCount}
                        onClose={() => setShowProgress(false)}
                    />
                )}
            </div>
        );
    } catch (error) {
        console.error('DatabaseInfo component error:', error);
        reportError(error);
        return null;
    }
}
