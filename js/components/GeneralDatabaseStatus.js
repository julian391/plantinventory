function GeneralDatabaseStatus({ plants, isOnline }) {
    try {
        const [dbStats, setDbStats] = React.useState(null);
        const [uploadStats, setUploadStats] = React.useState(null);
        const [pendingSync, setPendingSync] = React.useState(0);
        const [downloading, setDownloading] = React.useState(false);
        const [message, setMessage] = React.useState('');

        React.useEffect(() => {
            if (isOnline) {
                loadStats();
            }
            updatePendingSync();
        }, [isOnline, plants]);

        const updatePendingSync = () => {
            const identifiedPlants = plants.filter(p => p.identification);
            setPendingSync(identifiedPlants.length);
        };

        const loadStats = async () => {
            try {
                const [generalStats, uploadData] = await Promise.all([
                    getGeneralDatabaseStats(),
                    getUploadStats()
                ]);
                
                setDbStats(generalStats);
                setUploadStats(uploadData);
                
                // Show warning if there are API errors
                if (generalStats.error || uploadData.error) {
                    setMessage('⚠️ Algunas estadísticas no están disponibles temporalmente');
                }
            } catch (error) {
                console.error('Error loading stats:', error);
                setMessage('❌ Error al cargar estadísticas - usando datos locales');
                // Set default values when API fails
                setDbStats({
                    totalRecords: 0,
                    estimatedSizeMB: '0.00',
                    storageUsagePercent: 0,
                    freeStorageLimit: 100,
                    error: true
                });
                setUploadStats({
                    totalUploads: 0,
                    uniqueDevices: 0,
                    error: true
                });
            }
        };

        const handleDownloadGeneral = async () => {
            setDownloading(true);
            setMessage('');
            
            try {
                setMessage('📥 Descargando base de datos general...');
                await downloadGeneralDatabase();
                setMessage('✅ Base de datos descargada exitosamente');
                await loadStats();
            } catch (error) {
                console.error('Download error:', error);
                setMessage('❌ ' + error.message);
            } finally {
                setDownloading(false);
            }
        };

        if (!isOnline) {
            return (
                <div data-name="general-db-offline" className="bg-gray-100 rounded-lg p-4 mb-4">
                    <p className="text-gray-600 text-center">
                        🌐 Estadísticas disponibles cuando esté en línea
                    </p>
                    {pendingSync > 0 && (
                        <p className="text-center text-sm text-blue-600 mt-2">
                            📤 {pendingSync} registros listos para sincronizar
                        </p>
                    )}
                </div>
            );
        }

        if (!dbStats) {
            return (
                <div data-name="general-db-loading" className="bg-white rounded-lg shadow p-4 mb-4">
                    <p className="text-center">📊 Cargando estadísticas...</p>
                </div>
            );
        }

        return (
            <div data-name="general-db-status" className="bg-white rounded-lg shadow p-4 mb-4">
                <h3 className="text-lg font-medium mb-3">🌐 Base de Datos General</h3>
                
                <div className="space-y-2 text-sm">
                    <p>📊 Registros totales: {dbStats.totalRecords}</p>
                    <p>💾 Almacenamiento usado: {dbStats.estimatedSizeMB} MB de {dbStats.freeStorageLimit} MB</p>
                    <p>📈 Uso: {dbStats.storageUsagePercent}%</p>
                    {uploadStats && !uploadStats.error && (
                        <p>👥 Usuarios participantes: {uploadStats.uniqueDevices}</p>
                    )}
                    {(dbStats.error || uploadStats?.error) && (
                        <p className="text-yellow-600 text-xs">⚠️ Datos limitados - API temporalmente no disponible</p>
                    )}
                </div>

                <div className="w-full bg-gray-200 rounded-full h-3 mt-3 mb-4">
                    <div 
                        className={`h-3 rounded-full transition-all duration-500 ${
                            dbStats.storageUsagePercent >= 80 ? 'bg-red-500' : 
                            dbStats.storageUsagePercent >= 60 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(dbStats.storageUsagePercent, 100)}%` }}
                    ></div>
                </div>

                <div className="space-y-2">
                    <button
                        onClick={handleDownloadGeneral}
                        disabled={downloading}
                        className="w-full bg-green-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
                    >
                        {downloading ? '📥 Descargando...' : '📥 Descargar Base General'}
                    </button>
                    
                    <button
                        onClick={loadStats}
                        className="w-full bg-gray-500 text-white px-4 py-2 rounded text-sm"
                    >
                        🔄 Actualizar Estadísticas
                    </button>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-3">
                    <p className="text-blue-800 text-sm">
                        🔄 Los datos se sincronizan automáticamente cuando las plantas son identificadas
                    </p>
                    {pendingSync > 0 && (
                        <p className="text-blue-600 text-xs mt-1">
                            📤 {pendingSync} plantas identificadas listas para sincronizar
                        </p>
                    )}
                </div>

                {message && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm">{message}</p>
                    </div>
                )}
            </div>
        );
    } catch (error) {
        console.error('GeneralDatabaseStatus component error:', error);
        reportError(error);
        return null;
    }
}
